/* ============================================================================
 * Fab Megascans 批量入库 · 内容脚本
 * ----------------------------------------------------------------------------
 * 只与 https://www.fab.com 通信，使用你已登录的会话 Cookie，不读取账号密码。
 * 内部接口（网页自身在用，未公开，随时可能变更）：
 *   GET  /i/listings/search?is_free=1[&sellers=<id>]&count=24&sort_by=..&cursor=..
 *   GET  /i/users/me/listings-states?listing_ids=<最多 24 个>
 *   GET  /i/listings/<uid>                                  -> licenses[].offerId
 *   POST /i/listings/<uid>/add-to-library (form offer_id)    -> 204 成功
 * ========================================================================== */
(() => {
  "use strict";
  if (window.__fabMegLoaded) return;
  window.__fabMegLoaded = true;

  const H = "https://www.fab.com";
  const SELLER_ID = "o-cbf5bbfdb340d6a839b5520cb31328"; // Quixel Megascans
  const STORE_KEY = "fabMegState:v1";
  const TARGET = { megascans: 23000, allfree: 47000 };
  const I18N = window.__fabI18n;
  const tr = (k, ...a) => I18N.t(k, ...a);

  const DEFAULTS = {
    wanted: false,      // 是否处于"应运行"状态（用于刷新后自动续跑）
    scope: "megascans", // megascans | allfree
    rate: 85,           // 每分钟入库条数（Fab 服务端限制约 100）
    maxAddsPerRun: 0,   // 0 = 不限
    cursors: {},        // { newest: cursor, oldest: cursor }
    stats: { added: 0, owned: 0, failed: 0, scanned: 0, skipped: 0 },
    session: { added: 0, startedAt: 0 },
    lastError: "",
    done: false,
    updatedAt: 0,
  };

  let S = JSON.parse(JSON.stringify(DEFAULTS));
  let running = false;
  let stopFlag = false;
  let gateUntil = 0;
  let pauseUntil = 0;
  let rateNow = DEFAULTS.rate;
  let limitHits = 0;
  let addTimes = [];
  let token = 0;
  let keepWanted = false;   // 是否可以"刷新后自动续跑"
  let sellerFallback = false;

  const now = () => Date.now();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (n) => (n || 0).toLocaleString("en-US");

  /* ------------------------------ 持久化 ------------------------------ */
  let saveTimer = null;
  function save() {
    S.updatedAt = now();
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      try {
        const o = {};
        o[STORE_KEY] = S;
        chrome.storage.local.set(o);
      } catch (e) { /* ignore */ }
    }, 400);
  }
  function load() {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get([STORE_KEY], (r) => {
          const v = r && r[STORE_KEY];
          if (v && typeof v === "object") S = Object.assign({}, DEFAULTS, v, {
            stats: Object.assign({}, DEFAULTS.stats, v.stats || {}),
            session: Object.assign({}, DEFAULTS.session, v.session || {}),
            cursors: Object.assign({}, v.cursors || {}),
          });
          resolve();
        });
      } catch (e) { resolve(); }
    });
  }

  /* ------------------------------ CSRF ------------------------------ */
  let csrfCache = "";
  async function getCsrf() {
    if (csrfCache) return csrfCache;
    try {
      const c = await chrome.cookies.get({ url: H + "/", name: "fab_csrftoken" });
      if (c && c.value) { csrfCache = c.value; return csrfCache; }
    } catch (e) { /* 无 cookies 权限时忽略 */ }
    const m = document.cookie.match(/(^|;\s*)fab_csrftoken\s*=\s*([^;]+)/);
    if (m) { csrfCache = decodeURIComponent(m[2]); return csrfCache; }
    try {
      const r = await fetch(H + "/i/csrf", { credentials: "include" });
      const t = await r.text();
      try {
        const j = JSON.parse(t);
        csrfCache = j.token || j.csrfToken || j.csrf_token || "";
      } catch (e) { csrfCache = t.trim().slice(0, 200); }
    } catch (e) { /* ignore */ }
    return csrfCache;
  }

  /* ------------------------------ 请求 ------------------------------ */
  async function req(url, opts) {
    const headers = Object.assign({ accept: "application/json, text/plain, */*" }, (opts && opts.csrf) ? { "x-csrftoken": await getCsrf() } : {}, (opts && opts.headers) || {});
    const r = await fetch(url, {
      method: (opts && opts.method) || "GET",
      credentials: "include",
      headers,
      body: opts && opts.body,
    });
    if (r.status === 429 || r.status === 403) {
      await handleRateLimit(r);
      const e = new Error("RATE_LIMITED");
      e.code = "RATE_LIMITED";
      throw e;
    }
    if (r.status === 401) {
      const e = new Error("UNAUTHORIZED");
      e.code = "UNAUTHORIZED";
      throw e;
    }
    return r;
  }

  async function handleRateLimit(res) {
    limitHits++;
    let waitMs = Math.min(600000, 30000 * Math.pow(1.7, limitHits - 1));
    const ra = res.headers.get("retry-after");
    if (ra) {
      const s = parseInt(ra, 10);
      if (!isNaN(s) && s > 0) waitMs = s * 1000;
    }
    rateNow = Math.max(40, Math.round(rateNow * 0.8));
    pauseUntil = now() + waitMs;
    setStatus(tr("stRateLimited", res.status, Math.round(waitMs / 1000), rateNow));
    paint();
    console.warn("[FabMeg] 限速", res.status, "等待", waitMs, "ms");
    let left = waitMs;
    while (left > 0 && !stopFlag) {
      const step = Math.min(1000, left);
      await sleep(step);
      left -= step;
      paint();
    }
  }

  /* ------------------------------ 搜索/详情 ------------------------------ */
  async function search(sort, cursor) {
    let url = H + "/i/listings/search?is_free=1&count=24&sort_by=" + encodeURIComponent(sort) + "&currency=USD";
    if (S.scope === "megascans") {
      url += sellerFallback ? "&seller=" + encodeURIComponent("Quixel Megascans") : "&sellers=" + SELLER_ID;
    }
    if (cursor) url += "&cursor=" + encodeURIComponent(cursor);
    const r = await req(url);
    if (!r.ok) throw new Error("search " + r.status);
    return r.json();
  }

  async function ownedSet(ids) {
    const set = new Set();
    for (let i = 0; i < ids.length; i += 24) {
      const chunk = ids.slice(i, i + 24);
      const url = H + "/i/users/me/listings-states?listing_ids=" + chunk.map(encodeURIComponent).join(",");
      try {
        const r = await req(url);
        if (!r.ok) continue;
        const d = await r.json();
        (Array.isArray(d) ? d : []).forEach((x) => { if (x && x.acquired) set.add(x.uid); });
      } catch (e) { if (e.code === "UNAUTHORIZED") throw e; }
    }
    return set;
  }

  async function offerOf(uid, hint) {
    try {
      const r = await req(H + "/i/listings/" + uid);
      if (r.ok) {
        const d = await r.json();
        const ls = (d && d.licenses) || [];
        const free = ls.filter((l) => l.price === 0 || l.price === "0");  // 只认明确为 0 的价格，付费档一律跳过
        if (!free.length) return hint || null;   // 没有免费档位就不领（避免对付费项发请求）
        const pro = free.find((l) => l.slug === "professional");
        if (pro && pro.offerId) return pro.offerId;
        if (free[0] && free[0].offerId) return free[0].offerId;
      }
    } catch (e) { if (e.code === "UNAUTHORIZED") throw e; }
    return hint || null;
  }

  async function pace() {
    for (;;) {
      if (stopFlag) return false;
      const w = Math.max(0, gateUntil - now(), pauseUntil - now());
      if (w <= 0) break;
      await sleep(Math.min(w, 500));
    }
    gateUntil = now() + Math.round(60000 / Math.max(1, rateNow));
    return true;
  }

  async function addToLibrary(uid, offerId) {
    if (!(await pace())) return "stopped";
    const fd = new FormData();
    fd.append("offer_id", offerId);
    const r = await req(H + "/i/listings/" + uid + "/add-to-library", {
      method: "POST", body: fd, csrf: true,
    });
    return r.status;
  }

  /* ------------------------------ 主流程 ------------------------------ */
  async function run() {
    if (running) return;
    const myToken = ++token;
    running = true;
    stopFlag = false;
    rateNow = S.rate;
    limitHits = 0;
    S.session = { added: 0, startedAt: now() };
    S.done = false;
    S.lastError = "";
    S.wanted = true;
    keepWanted = true;
    sellerFallback = false;
    save();

    paint();
    setStatus(tr("stReading"));
    await getCsrf();

    const passes = [
      { key: "newest", sort: "-createdAt" },
      { key: "oldest", sort: "createdAt" },
    ];

    try {
      for (const pass of passes) {
        if (stopFlag || myToken !== token) break;
        let cursor = S.cursors[pass.key] || null;
        let pages = 0;

        for (;;) {
          if (stopFlag || myToken !== token) break;
          if (S.maxAddsPerRun && S.session.added >= S.maxAddsPerRun) {
            setStatus(tr("stMax", fmt(S.maxAddsPerRun)));
            stopFlag = true;
            break;
          }

          let data;
          try {
            data = await search(pass.sort, cursor);
          } catch (e) {
            if (e.code === "RATE_LIMITED") continue;
            if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
            S.lastError = tr("stSearchFail", e.message);
            setStatus(S.lastError);
            save(); paint();
            break;
          }

          const results = (data && data.results) || [];
          if (!results.length) {
            // 卖家 ID 过滤可能因改版失效，首次空结果时降级用卖家名重试一次
            if (S.scope === "megascans" && !sellerFallback && !cursor) {
              sellerFallback = true;
              setStatus(tr("stSellerFallback"));
              continue;
            }
            break;
          }
          S.stats.scanned += results.length;

          const ids = results.map((x) => x.uid).filter(Boolean);
          let owned = new Set();
          try { owned = await ownedSet(ids); }
          catch (e) {
            if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
          }

          for (const item of results) {
            if (stopFlag || myToken !== token) break;
            if (!item.uid) continue;
            if (owned.has(item.uid)) { S.stats.owned++; paint(); continue; }
            if (S.maxAddsPerRun && S.session.added >= S.maxAddsPerRun) break;

            const sp = item.startingPrice;
            const hint = sp && (sp.price === 0 || sp.price === "0") ? sp.offerId : null;
            let offerId = null;
            try { offerId = await offerOf(item.uid, hint); }
            catch (e) {
              if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
            }
            if (!offerId) {
              S.stats.skipped++;              // 没有免费档位：绝不向付费 offer 发请求
              paint();
              continue;
            }

            let status;
            try {
              status = await addToLibrary(item.uid, offerId);
            } catch (e) {
              if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
              status = 0;
            }
            if (status === "stopped") break;

            if (status === 204 || status === 200 || status === 201) {
              S.stats.added++;
              S.session.added++;
              addTimes.push(now());
            } else if (status === 400 || status === 409 || status === 422) {
              S.stats.owned++;              // 已拥有，服务端拒绝重复入库
            } else if (status === 500) {
              S.stats.failed++;             // 个别 listing 服务端稳定报错，跳过
              console.warn("[FabMeg] 500", item.uid, item.title || "");
            } else {
              S.stats.failed++;
              console.warn("[FabMeg] 失败", status, item.uid, item.title || "");
            }
            save();
            paint();
          }

          const next = data.cursors && data.cursors.next;
          if (!next || next === cursor) break;      // 游标终止 / 死循环保护
          cursor = next;
          S.cursors[pass.key] = next;
          save();
          if (++pages > 2500) break;
          await sleep(600 + Math.random() * 500);
        }
        save();
      }
      const skipNote = S.stats.skipped ? tr("skippedPaid", fmt(S.stats.skipped)) : "";
      if (stopFlag) setStatus(tr("stStopped") + (skipNote ? " \u00b7 " + skipNote : ""));
      else if (!S.lastError) {
        S.done = true;
        S.wanted = false;
        setStatus(skipNote);   // 状态行已显示"全部完成"，这里只补非免费跳过数
      }
    } catch (e) {
      console.error("[FabMeg] 异常", e);
      S.lastError = String(e && e.message || e);
      setStatus(tr("stError", S.lastError));
    } finally {
      if (myToken === token) {
        running = false;
        S.wanted = keepWanted && !S.done;
        save();
        paint();
      }
    }
  }

  function onUnauthorized() {
    stopFlag = true;
    running = false;
    keepWanted = false;
    S.wanted = false;
    S.lastError = tr("stUnauthorized");
    save();
    setStatus(S.lastError);
    paint();
  }

  function stop() {
    stopFlag = true;
    token++;
    running = false;
    keepWanted = false;
    S.wanted = false;
    save();
    setStatus(tr("stStopping"));
    paint();
  }

  function reset() {
    stopFlag = true;
    running = false;
    token++;
    keepWanted = false;
    addTimes = [];
    S = JSON.parse(JSON.stringify(DEFAULTS));
    S.wanted = false;
    try { chrome.storage.local.set({ [STORE_KEY]: S }); } catch (e) {}
    setStatus(tr("stReset"));
    paint();
  }

  function onStart() {
    if (running) return;
    const v = ui.values();
    if (v.scope) S.scope = v.scope;
    S.rate = Math.min(100, Math.max(20, v.rate || 85));
    save();
    run();
  }

  /* ------------------------------ 面板 UI ------------------------------ */
  const ui = window.__fabMegPanel.mount({
    onStart: () => onStart(),
    onStop: () => stop(),
    onReset: () => reset(),
    onScope: (v) => { S.scope = v; save(); paint(); },
    onRate: (v) => { S.rate = v; save(); paint(); },
  });

  function currentSpeed() {
    const cut = now() - 60000;
    addTimes = addTimes.filter((t) => t > cut);
    return addTimes.length;
  }

  function paint() {
    if (I18N.sync()) {
      try { chrome.storage.local.set({ fabMegLocale: I18N.locale }); } catch (e) { /* ignore */ }
    }
    ui.render({
      running,
      done: S.done,
      error: !!S.lastError,
      added: S.stats.added,
      owned: S.stats.owned,
      failed: S.stats.failed,
      scanned: S.stats.scanned,
      target: TARGET[S.scope] || 23000,
      speed: currentSpeed(),
      scope: S.scope,
      rate: S.rate,
      rateNow,
    });
  }

  function setStatus(text) { ui.setStatus(text); }

  /* ------------------------------ 消息 ------------------------------ */
  try {
    chrome.runtime.onMessage.addListener((msg, _s, send) => {
      if (!msg || !msg.type) return;
      if (msg.type === "fabmeg:start") {
        if (msg.scope) S.scope = msg.scope;
        if (msg.rate) S.rate = Math.min(100, Math.max(20, parseInt(msg.rate, 10) || 85));
        onStart();
        send({ ok: true });
      }
      else if (msg.type === "fabmeg:stop") { stop(); send({ ok: true }); }
      else if (msg.type === "fabmeg:reset") { reset(); send({ ok: true }); }
      else if (msg.type === "fabmeg:status") {
        send({
          ok: true, running, state: S, rateNow,
          speed: currentSpeed(),
          status: ui.statusText(),
        });
      }
      return true;
    });
  } catch (e) { /* ignore */ }

  /* ------------------------------ 启动 ------------------------------ */
  load().then(() => {
    try { chrome.storage.local.set({ fabMegLocale: I18N.locale }); } catch (e) { /* ignore */ }
    paint();
    if (S.lastError) ui.setStatus(S.lastError);
    // 刷新页面后自动续跑（仅当上次处于"应运行"状态）
    if (S.wanted && !S.done) {
      ui.setStatus(tr("stAutoResume"));
      setTimeout(() => { if (!running) run(); }, 2000);
    }
  });

  window.__fabMeg = {
    get state() { return S; },
    get running() { return running; },
    start: onStart, stop, reset,
  };
})();
