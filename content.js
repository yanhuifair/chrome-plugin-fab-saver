/* ============================================================================
 * Fab Megascans 批量入库 · 内容脚本
 * ----------------------------------------------------------------------------
 * 只与 https://www.fab.com 通信，使用你已登录的会话 Cookie，不读取账号密码。
 * 内部接口（网页自身在用，未公开，随时可能变更）：
 *   GET  /i/listings/search?is_free=1[&sellers=<id>]&count=24&sort_by=..&cursor=..
 *        （is_free=1 已含限时免费：任一档位当前有效价为 0 即为免费）
 *   GET  /i/users/me/listings-states?listing_ids=<最多 24 个>
 *   GET  /i/listings/<uid>                                  -> licenses[].offerId + 价格档位
 *        免费判定兼容 price / priceTier.price / discountedPrice=0 / 折扣 100%（限时免费）
 *   POST /i/listings/<uid>/add-to-library (form offer_id)    -> 204 成功
 * ========================================================================== */
(() => {
  "use strict";
  if (window.__fabMegLoaded) return;
  window.__fabMegLoaded = true;

  const H = "https://www.fab.com";
  const SELLER_ID = "o-cbf5bbfdb340d6a839b5520cb31328"; // Quixel Megascans
  const STORE_KEY = "fabMegState:v1";
  const SHOW_PANEL_KEY = "fabMegShowPanel"; // 是否在网页中显示浮窗面板（默认 true）
  const KEEPALIVE_KEY = "fabMegKeepAlive";  // 是否启用后台保活音频（默认 true）
  const TARGET = { megascans: 23000, allfree: 47000 };
  const I18N = window.__fabI18n;
  const tr = (k, ...a) => I18N.t(k, ...a);

  const DEFAULTS = {
    wanted: false,      // 是否处于"应运行"状态（用于刷新后自动续跑）
    scope: "megascans", // megascans | allfree
    rate: 85,           // 每分钟入库条数（Fab 服务端限制约 100）
    maxAddsPerRun: 0,   // 0 = 不限
    // 游标按 scope 隔离：{ megascans:{newest,oldest}, allfree:{newest,oldest} }
    cursors: {},
    doneByScope: {},    // { megascans: bool, allfree: bool }
    // owned = 本次范围内已处理（成功入库 + 已拥有跳过）；addedTotal = 本次成功入库数（进度条分子）
    stats: { owned: 0, failed: 0, scanned: 0, skipped: 0, limitedTime: 0, addedTotal: 0 },
    libraryBase: 0,     // 账号库总拥有数（/i/library/search 统计的基数）
    libraryBaseAt: 0,   // libraryBase 统计时间
    ownedDelta: 0,      // 统计基数之后本次新入库数，展示时加到 libraryBase 上
    failedItems: [],    // 失败资源 [{uid, offerId, title, scope}]，供"重试失败"用
    session: { added: 0, startedAt: 0 },
    lastError: "",
    done: false,
    updatedAt: 0,
  };

  let S = JSON.parse(JSON.stringify(DEFAULTS));
  let running = false;
  let retryRunning = false; // 正在执行"重试失败"流程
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
  // 当前 scope 的游标表与完成态（兼容旧版扁平结构）
  const scopeCursors = () => (S.cursors[S.scope] || (S.cursors[S.scope] = {}));
  const isScopeDone = () => !!(S.doneByScope && S.doneByScope[S.scope]);
  const REQ_TIMEOUT_MS = 30000; // 单请求超时：网络/页面挂起时避免一直停在"读取登录状态"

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
          if (v && typeof v === "object") {
            S = Object.assign({}, DEFAULTS, v, {
              stats: Object.assign({}, DEFAULTS.stats, v.stats || {}),
              session: Object.assign({}, DEFAULTS.session, v.session || {}),
              cursors: Object.assign({}, v.cursors || {}),
              doneByScope: Object.assign({}, v.doneByScope || {}),
              failedItems: Array.isArray(v.failedItems) ? v.failedItems : [],
            });
            // 迁移旧版扁平游标 {newest,oldest} -> 归入当前默认 scope
            const c = S.cursors;
            if (c && (c.newest !== undefined || c.oldest !== undefined)) {
              const legacy = { newest: c.newest || null, oldest: c.oldest || null };
              delete c.newest; delete c.oldest;
              if (!c.megascans) c.megascans = legacy;
            }
            // 迁移旧版 done 字段
            if (v.done && !S.doneByScope.megascans) S.doneByScope.megascans = true;
            // 迁移旧版 stats.added：并入 owned（成功入库即已拥有），移除旧字段
            if (v.stats && typeof v.stats.added === "number") {
              S.stats.owned = (S.stats.owned || 0) + v.stats.added;
              delete S.stats.added;
            }
          }
          resolve();
        });
      } catch (e) { resolve(); }
    });
  }

  /* ------------------------------ 后台保活 ------------------------------
   * Chrome 对后台标签页的 setTimeout 会降速（1s/次，5 分钟后 1min/次），
   * 用 sleep() 控速的入库循环因此被拖慢。播放音频的标签页会被判定为
   * "正在播放"，从而豁免定时器降速。这里用一段人耳几乎不可闻的循环音频
   * 占位（振幅 2/32768 ≈ -84dB），只在入库运行期间播放。 */
  const KEEPALIVE_SRC = "data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YZABAAAAAAAAAQABAAEAAQABAAEAAAAAAAAA////////////////AAAAAAAAAQABAAEAAQABAAEAAAAAAAAA////////////////AAAAAAAAAQABAAEAAQABAAEAAAAAAAAA/////////v////////8AAAAAAAABAAEAAQABAAEAAQAAAAAAAAD///////////////8AAAAAAAABAAEAAQABAAEAAQAAAAAAAAD///////////////8AAAAAAAABAAEAAQABAAEAAQAAAAAAAAD///////////////8AAAAAAAABAAEAAQABAAEAAQAAAAAAAAD///////////////8AAAAAAAABAAEAAQABAAEAAQAAAAAAAAD///////////////8AAAAAAAABAAEAAQACAAEAAQABAAAAAAAAAP///////////////wAAAAAAAAEAAQABAAEAAQABAAAAAAAAAP///////////////wAAAAAAAAEAAQABAAEAAQABAAAAAAAAAP///////////////wAA";
  let keepAliveEl = null;
  let keepAliveWanted = false;
  let keepAliveEnabled = true; // 由设置控制；关闭时不播放音频、不注册 kick 定时器

  function ensureKeepAliveEl() {
    if (keepAliveEl) return keepAliveEl;
    try {
      keepAliveEl = new Audio(KEEPALIVE_SRC);
      keepAliveEl.loop = true;
      keepAliveEl.preload = "auto";
      // 源音频本身约 -84dB，已人耳不可闻；volume 保持 1，确保 Chrome 判定为 audible
      keepAliveEl.volume = 1;
    } catch (e) { keepAliveEl = null; }
    return keepAliveEl;
  }
  function keepAlivePlay() {
    if (!keepAliveWanted) return;
    const el = ensureKeepAliveEl();
    if (el) { const p = el.play(); if (p && p.catch) p.catch(() => {}); }
  }
  let keepAliveKick = null;
  function startKeepAlive() {
    if (!keepAliveEnabled) return;
    keepAliveWanted = true;
    keepAlivePlay();
    if (!keepAliveKick) {
      // 定时确认音频仍在播放（被系统暂停时重播）； audible 标签的定时器不会被降速
      keepAliveKick = setInterval(() => {
        if (!keepAliveWanted) return;
        const el = ensureKeepAliveEl();
        if (el && (el.paused || el.ended)) keepAlivePlay();
      }, 5000);
    }
  }
  function stopKeepAlive() {
    keepAliveWanted = false;
    if (keepAliveKick) { clearInterval(keepAliveKick); keepAliveKick = null; }
    try { if (keepAliveEl) keepAliveEl.pause(); } catch (e) {}
  }
  // 读取设置：运行中按开关即时启停
  function applyKeepAliveSetting(enabled) {
    keepAliveEnabled = !!enabled;
    if (!keepAliveEnabled) stopKeepAlive();
    else if (running) startKeepAlive();
  }
  try {
    chrome.storage.local.get([KEEPALIVE_KEY], (o) => { keepAliveEnabled = o[KEEPALIVE_KEY] !== false; });
  } catch (e) {}
  // 切后台/回前台都尝试重播（浏览器可能暂停后台音频）
  document.addEventListener("visibilitychange", keepAlivePlay);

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
      const ctl = new AbortController();
      const tid = setTimeout(() => ctl.abort(), REQ_TIMEOUT_MS);
      try {
        const r = await fetch(H + "/i/csrf", { credentials: "include", signal: ctl.signal });
        const t = await r.text();
        try {
          const j = JSON.parse(t);
          csrfCache = j.token || j.csrfToken || j.csrf_token || "";
        } catch (e) { csrfCache = t.trim().slice(0, 200); }
      } finally { clearTimeout(tid); }
    } catch (e) { /* ignore */ }
    return csrfCache;
  }

  /* ------------------------------ 请求 ------------------------------ */
  async function req(url, opts) {
    const headers = Object.assign({ accept: "application/json, text/plain, */*" }, (opts && opts.csrf) ? { "x-csrftoken": await getCsrf() } : {}, (opts && opts.headers) || {});
    const ctl = new AbortController();
    const tid = setTimeout(() => ctl.abort(), REQ_TIMEOUT_MS);
    let r;
    try {
      r = await fetch(url, {
        method: (opts && opts.method) || "GET",
        credentials: "include",
        headers,
        body: opts && opts.body,
        signal: ctl.signal,
      });
    } finally { clearTimeout(tid); }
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

  /* ------------------------------ 库总数（Owned 展示用） ------------------------------
   * Fab 没有返回"我拥有多少"的单一字段，只能翻 /i/library/search 统计。
   * 后台低频执行（TTL 10 分钟）：优先读响应的 total 字段，否则翻页累加。
   * 失败时保留旧值，绝不阻断入库主流程。 */
  const LIB_TTL_MS = 10 * 60 * 1000;
  let libRefreshing = false;
  async function refreshLibraryTotal(force) {
    if (libRefreshing) return;
    if (!force && S.libraryBaseAt && (now() - S.libraryBaseAt) < LIB_TTL_MS) return;
    libRefreshing = true;
    const myToken = token;
    try {
      let cursor = null;
      let total = null;
      let pages = 0;
      for (;;) {
        if (myToken !== token) return; // 被新一轮运行/重置打断
        let url = H + "/i/library/search?count=24&currency=USD";
        if (cursor) url += "&cursor=" + encodeURIComponent(cursor);
        const r = await req(url);
        if (!r.ok) return;
        const d = await r.json();
        const results = (d && d.results) || [];
        // 有的版本首页直接给总数。但 Fab 的 count 字段含义不固定：
        // 可能是库总数，也可能只是本页条数回显（如 24）。只有明显大于本页
        // 条数时才可信，否则继续翻页累加，避免 Saved 显示成一个很小的值。
        if (total === null) {
          const cand = d && (d.total != null ? d.total : (d.resultsCount != null ? d.resultsCount : d.count));
          if (typeof cand === "number" && cand > results.length) total = cand;
        }
        if (total !== null) break;
        total = (total || 0) + results.length;
        const next = d && d.cursors && d.cursors.next;
        if (!next || next === cursor) break;
        cursor = next;
        if (++pages > 2000) break; // 上限保护，避免死循环
        await sleep(200);
      }
      // 只接受 >0 的有效结果。接口偶发返回空结果会让 total=0，若据此覆盖会把
      // Saved 清零（加载新版本/多标签页注入时尤其容易触发）。0 一律视为统计
      // 失败，保留已有 libraryBase / ownedDelta，绝不写回。
      if (total > 0 && myToken === token) {
        S.libraryBase = total;
        S.libraryBaseAt = now();
        S.ownedDelta = 0; // 新基数已含此前入库，增量归零
        save();
        paint();
      }
    } catch (e) {
      console.warn("[FabMeg] library total 统计失败", e && e.message || e);
    } finally { libRefreshing = false; }
  }
  const libraryOwned = () => (S.libraryBase || 0) + (S.ownedDelta || 0);

  /* ---------- 直接从 /library 页读取库总数（用户肉眼看到的那个数字） ----------
   * Fab 库页侧栏会显示"已拥有资产数"，但 /i/library/search 的计数字段无契约
   * （可能是总数，也可能只是本页条数）。扩展本身也注入 /library 页，直接抓
   * 页面显示的数字最可靠：抓到即写入 libraryBase，Saved 就与页面完全一致。
   * 抓不到则返回 0，保留接口统计逻辑，安全降级。 */
  function readLibraryCountFromPage() {
    let path = "";
    try { path = location.pathname.replace(/\/+$/, ""); } catch (e) { return 0; }
    if (path !== "/library") return 0;
    const clean = (s) => (s || "").replace(/\u00a0/g, " ").trim();
    let found = 0;
    const all = document.querySelectorAll("body *");
    // 1) 叶子节点的可见文本，形如 "1,234 items" / "1,234 assets"
    for (const el of all) {
      if (el.children.length) continue;
      const m = clean(el.textContent).match(/^([\d][\d,]*)\s*(items?|assets?|products?|results?)$/i);
      if (m) {
        const n = parseInt(m[1].replace(/,/g, ""), 10);
        if (isFinite(n) && n > found) found = n;
      }
    }
    // 2) 容器带语义属性（aria-label/title 含 library/items/assets）时读其纯数字文本
    if (!found) {
      for (const el of all) {
        const label = clean(el.getAttribute("aria-label")) + " " + clean(el.getAttribute("title"));
        if (!/library|items?|assets?|products?/i.test(label)) continue;
        const txt = clean(el.textContent);
        const mNum = txt.match(/^([\d][\d,]*)$/) || label.match(/([\d][\d,]*)/);
        if (!mNum) continue;
        const n = parseInt(mNum[1].replace(/,/g, ""), 10);
        if (isFinite(n) && n > found) found = n;
      }
    }
    if (found > 0 && found !== S.libraryBase) {
      S.libraryBase = found;
      S.libraryBaseAt = now();
      S.ownedDelta = 0; // 页面数字已含全部（含此前入库），增量归零
      save();
      paint();
    }
    return found;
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

  const isZero = (p) => p === 0 || p === "0" || p === 0.0;
  // 从详情里挑出"当前有效价为 0"的许可证。
  // Fab 内部接口无契约：永久免费可能是 price=0 或 priceTier.price=0；
  // 限时免费(Limited-Time Free)则是原价非 0、但 discountedPrice=0 或折扣 100%。
  // 返回 { offerId, limited }，limited 表示这是限时免费（用于统计）。
  function freeOfferFromDetail(d) {
    const ls = (d && d.licenses) || [];
    const free = [];
    for (const l of ls) {
      if (!l || !l.offerId) continue;
      const pt = l.priceTier || {};
      const price = l.price != null ? l.price : pt.price;
      const effectiveZero =
        isZero(price) ||
        isZero(pt.discountedPrice) ||
        pt.discountPercentage === 100 ||
        pt.effectiveDiscountPercentage === 100;
      if (!effectiveZero) continue;
      // 若原价(或划线价)非 0 而当前有效价为 0 → 限时免费
      const wasPaid = !isZero(price) || !isZero(pt.lowestPriorPrice) && pt.lowestPriorPrice != null;
      const limited = !!wasPaid && (isZero(pt.discountedPrice) || pt.discountPercentage === 100 || pt.effectiveDiscountPercentage === 100);
      free.push({ offerId: l.offerId, slug: l.slug, limited, name: l.name });
    }
    if (!free.length) return null;
    // 永久免费优先，其次 professional 档
    const perm = free.find((x) => !x.limited && /professional/i.test(x.slug || "")) ||
                 free.find((x) => !x.limited) ||
                 free.find((x) => /professional/i.test(x.slug || ""));
    return perm || free[0];
  }

  async function offerOf(uid, hint) {
    let netFail = false;
    try {
      const r = await req(H + "/i/listings/" + uid);
      if (r.ok) {
        const picked = freeOfferFromDetail(await r.json());
        if (picked) return picked;
        return hint ? { offerId: hint, limited: false } : null; // 详情无免费档时不领
      } else if (r.status >= 500 || r.status === 429) netFail = true;
    } catch (e) {
      if (e.code === "UNAUTHORIZED") throw e;
      netFail = true; // RATE_LIMITED / 网络错误 / 超时
    }
    // 网络/服务端问题导致的失败重试，避免把免费资源误判为跳过
    if (netFail) {
      for (let i = 0; i < MAX_RETRIES; i++) {
        await sleep(500 * (i + 1) + Math.random() * 300);
        try {
          const r = await req(H + "/i/listings/" + uid);
          if (r.ok) {
            const picked = freeOfferFromDetail(await r.json());
            if (picked) return picked;
            if (hint) return { offerId: hint, limited: false };
            return null;
          }
        } catch (e) {
          if (e.code === "UNAUTHORIZED") throw e;
        }
      }
    }
    return hint ? { offerId: hint, limited: false } : null;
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

  /* ------------------------------ 失败记录 ------------------------------ */
  function recordFailedItem(uid, offerId, title) {
    if (!uid || !offerId) return;
    S.failedItems = S.failedItems || [];
    if (S.failedItems.some((x) => x.uid === uid)) return; // 去重
    S.failedItems.push({ uid, offerId, title: title || "", scope: S.scope });
  }
  function clearFailedItem(uid) {
    if (!S.failedItems || !S.failedItems.length) return;
    const i = S.failedItems.findIndex((x) => x.uid === uid);
    if (i >= 0) S.failedItems.splice(i, 1);
  }

  /* ------------------------------ 失败重试 ------------------------------ */
  const MAX_RETRIES = 3;       // 单个资源额外重试次数（共最多 4 次尝试）
  const RETRY_BASE_MS = 1200;  // 退避基数，按 2 的幂递增 + 抖动

  // 值得重试的状态：网络异常/超时(0)、请求超时(408)、限速(429)、服务端错误(5xx)
  // 400/409/422=已拥有、2xx=成功，都不重试
  function retryable(status) {
    return status === 0 || status === 408 || status === 429 ||
           (status >= 500 && status <= 599);
  }

  // 可被"暂停/重置"打断的等待
  async function sleepAbortable(ms, myToken) {
    let left = ms;
    while (left > 0) {
      if (stopFlag || myToken !== token) return false;
      const step = Math.min(200, left);
      await sleep(step);
      left -= step;
    }
    return !stopFlag && myToken === token;
  }

  async function addToLibraryRetry(uid, offerId, myToken) {
    let status = 0;
    for (let attempt = 0; ; attempt++) {
      try {
        status = await addToLibrary(uid, offerId);
      } catch (e) {
        if (e.code === "UNAUTHORIZED") throw e; // 会话失效交上层处理
        status = 0;                              // RATE_LIMITED / 网络错误 / 超时
      }
      if (status === "stopped") return "stopped";
      if (!retryable(status)) break;             // 成功或已拥有，无需重试
      if (attempt >= MAX_RETRIES) {              // 重试次数用尽
        setStatus(tr("stRetryFailed", MAX_RETRIES));
        break;
      }
      setStatus(tr("stRetry", attempt + 1, MAX_RETRIES));
      const wait = Math.round(RETRY_BASE_MS * Math.pow(2, attempt) + Math.random() * 400);
      if (!(await sleepAbortable(wait, myToken))) return "stopped";
    }
    if (!retryable(status)) setStatus(""); // 成功/已拥有，撤掉临时提示
    return status;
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
    addTimes = []; // 新一轮从零算速，避免上轮时间戳污染速率/ETA
    if (S.doneByScope) S.doneByScope[S.scope] = false;
    S.done = false;
    S.lastError = "";
    S.wanted = true;
    keepWanted = true;
    sellerFallback = false;
    save();
    startKeepAlive(); // 运行期间播放静音音频，避免后台标签定时器被降速
    refreshLibraryTotal(false); // 借本次运行刷新库总数（TTL 内自动跳过）

    paint();
    setStatus(tr("stReading"));
    await getCsrf();
    setStatus(""); // 登录信息读取完成，撤掉临时提示，进入正常扫描

    const passes = [
      { key: "newest", sort: "-createdAt" },
      { key: "oldest", sort: "createdAt" },
    ];

    try {
      for (const pass of passes) {
        if (stopFlag || myToken !== token) break;
        let cursor = scopeCursors()[pass.key] || null;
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
            const hint = sp && isZero(sp.price) ? sp.offerId : null;
            let offer = null;
            try { offer = await offerOf(item.uid, hint); }
            catch (e) {
              if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
            }
            if (!offer || !offer.offerId) {
              S.stats.skipped++;              // 没有免费档位：绝不向付费 offer 发请求
              paint();
              continue;
            }
            if (offer.limited) S.stats.limitedTime = (S.stats.limitedTime || 0) + 1;

            let status;
            try {
              status = await addToLibraryRetry(item.uid, offer.offerId, myToken);
            } catch (e) {
              if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
              status = 0;
            }
            if (status === "stopped") break;

            if (status === 204 || status === 200 || status === 201) {
              S.stats.owned++;              // 本次范围已处理（成功+已拥有）
              S.stats.addedTotal = (S.stats.addedTotal || 0) + 1; // 本次成功入库数（进度条分子）
              S.ownedDelta = (S.ownedDelta || 0) + 1; // 账号库新增一个
              S.session.added++;
              addTimes.push(now());
              clearFailedItem(item.uid);
            } else if (status === 400 || status === 409 || status === 422) {
              S.stats.owned++;              // 已拥有，服务端拒绝重复入库
              clearFailedItem(item.uid);
            } else {
              S.stats.failed++;             // 失败：记录以便手动重试
              recordFailedItem(item.uid, offer.offerId, item.title);
              console.warn("[FabMeg] 失败", status, item.uid, item.title || "");
            }
            save();
            paint();
          }

          const next = data.cursors && data.cursors.next;
          if (!next || next === cursor) break;      // 游标终止 / 死循环保护
          cursor = next;
          scopeCursors()[pass.key] = next;
          save();
          if (++pages > 2500) break;
          await sleep(600 + Math.random() * 500);
        }
        save();
      }
      const skipNote = S.stats.skipped ? tr("skippedPaid", fmt(S.stats.skipped)) : "";
      const limNote = S.stats.limitedTime ? tr("limitedFree", fmt(S.stats.limitedTime)) : "";
      const noteParts = [skipNote, limNote].filter(Boolean);
      const note = noteParts.length ? " \u00b7 " + noteParts.join(" \u00b7 ") : "";
      if (stopFlag) setStatus(tr("stStopped") + note);
      else if (!S.lastError) {
        S.done = true;
        if (S.doneByScope) S.doneByScope[S.scope] = true;
        S.wanted = false;
        setStatus(note);   // 状态行已显示"全部完成"，这里补统计注记
      }
    } catch (e) {
      console.error("[FabMeg] 异常", e);
      S.lastError = String(e && e.message || e);
      setStatus(tr("stError", S.lastError));
    } finally {
      if (myToken === token) {
        running = false;
        stopKeepAlive();
        S.wanted = keepWanted && !isScopeDone();
        save();
        paint();
      }
    }
  }

  function onUnauthorized() {
    stopFlag = true;
    running = false;
    retryRunning = false;
    stopKeepAlive();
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
    retryRunning = false;
    stopKeepAlive();
    keepWanted = false;
    S.wanted = false;
    save();
    setStatus(tr("stStopping"));
    paint();
  }

  function reset() {
    stopFlag = true;
    running = false;
    retryRunning = false;
    stopKeepAlive();
    token++;
    keepWanted = false;
    addTimes = [];
    // 保留用户设置（范围/限速），只重置进度数据。scope 属于设置，不应被 reset 改回默认。
    const keepScope = S.scope;
    const keepRate = S.rate;
    const keepMax = S.maxAddsPerRun;
    S = JSON.parse(JSON.stringify(DEFAULTS));
    S.scope = keepScope;
    S.rate = keepRate;
    S.maxAddsPerRun = keepMax;
    S.wanted = false;
    try { chrome.storage.local.set({ [STORE_KEY]: S }); } catch (e) {}
    setStatus(tr("stReset"));
    paint();
  }

  // 手动重试所有失败资源（独立于扫描流程，可随时触发）
  async function retryFailed() {
    if (running || retryRunning) return;
    const items = (S.failedItems || []).slice();
    if (!items.length) return;
    const myToken = ++token;
    running = true;
    retryRunning = true;
    stopFlag = false;
    S.lastError = "";
    startKeepAlive();
    let ok = 0, fail = 0;
    setStatus(tr("stRetryFailedRun", items.length));
    paint();
    try {
      for (const it of items) {
        if (stopFlag || myToken !== token) break;
        let status;
        try {
          status = await addToLibraryRetry(it.uid, it.offerId, myToken);
        } catch (e) {
          if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
          status = 0;
        }
        if (status === "stopped") break;
        if (status === 204 || status === 200 || status === 201 || status === 400 || status === 409 || status === 422) {
          // 成功或已拥有：算作已拥有，移出失败列表
          S.stats.owned++;
          S.stats.failed = Math.max(0, S.stats.failed - 1);
          if (status === 204 || status === 200 || status === 201) {
            S.stats.addedTotal = (S.stats.addedTotal || 0) + 1; // 重试成功计入进度
            S.ownedDelta = (S.ownedDelta || 0) + 1;
            S.session.added++;
            addTimes.push(now());
          }
          clearFailedItem(it.uid);
          ok++;
        } else {
          fail++; // 仍失败，保留在列表里
        }
        save();
        paint();
      }
    } finally {
      if (myToken === token) {
        running = false;
        retryRunning = false;
        stopKeepAlive();
        S.wanted = false;
        if (!S.lastError) setStatus(tr("stRetryFailedDone", ok, fail));
        save();
        paint();
      }
    }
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
    onRetry: () => retryFailed(),
    onHide: () => setShowPanel(false),
  });

  /* ------------------------------ 面板显示开关 ------------------------------ */
  function setShowPanel(show) {
    ui.setVisible(show);
    try { chrome.storage.local.set({ [SHOW_PANEL_KEY]: !!show }); } catch (e) {}
  }
  function readShowPanel(cb) {
    try {
      chrome.storage.local.get([SHOW_PANEL_KEY], (o) => cb(o[SHOW_PANEL_KEY] !== false));
    } catch (e) { cb(true); }
  }
  readShowPanel((show) => ui.setVisible(show));
  // popup 里切换开关时实时生效
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      if (changes[SHOW_PANEL_KEY]) {
        ui.setVisible(changes[SHOW_PANEL_KEY].newValue !== false);
      }
      if (changes[KEEPALIVE_KEY]) {
        applyKeepAliveSetting(changes[KEEPALIVE_KEY].newValue !== false);
      }
    });
  } catch (e) {}

  function currentSpeed() {
    // 用最近若干次入库的真实间隔推算速率（条/分），而非固定 60 秒滑动窗口。
    // 窗口法在冷启动头 60 秒只攒到几个点，会显示虚低的速率（如 3 条/分）；
    // 间隔法从第 2 个入库点即可给出准确值，且匀速限速下稳定在设定速率附近。
    if (addTimes.length > 60) addTimes = addTimes.slice(-60); // 有界，避免长期运行内存增长
    if (addTimes.length < 2) return 0;                       // 单点无法算间隔
    const tail = addTimes.slice(-30);
    const span = tail[tail.length - 1] - tail[0];
    if (span <= 0) return 0;
    return Math.max(1, Math.round(((tail.length - 1) * 60000) / span));
  }

  function paint() {
    if (I18N.sync()) {
      try { chrome.storage.local.set({ fabMegLocale: I18N.locale }); } catch (e) { /* ignore */ }
    }
    ui.render({
      running,
      done: isScopeDone(),
      error: !!S.lastError,
      owned: S.stats.addedTotal || 0,  // 展示：本次扫描成功入库数
      progress: S.stats.addedTotal || 0, // 进度条分子：本次成功入库数
      failed: S.stats.failed,
      failedPending: (S.failedItems || []).length,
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
      else if (msg.type === "fabmeg:retry-failed") {
        const n = (S.failedItems || []).length;
        retryFailed();
        send({ ok: true, queued: n });
      }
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
    // 自愈：旧版本曾把 libraryBase 误清零并写入 libraryBaseAt，导致 TTL 内
    // 不再重统、Saved 一直停在 0。检测到"基数为 0 但统计时间戳存在"时清掉
    // 时间戳，允许立即重新统计。
    if ((S.libraryBase || 0) <= 0 && (S.ownedDelta || 0) <= 0 && S.libraryBaseAt) {
      S.libraryBaseAt = 0;
      save();
    }
    // Saved = 账号库总拥有数：优先在 /library 页读页面显示的数字（最可靠），
    // 否则退回后台接口统计。库页计数常为异步渲染，故轮询若干次。
    if (location.pathname.replace(/\/+$/, "") === "/library") {
      let tries = 0;
      const grab = () => {
        if (readLibraryCountFromPage()) return;
        if (++tries < 20) setTimeout(grab, 500);
        else refreshLibraryTotal(false); // 库页抓取失败：回退到接口统计
      };
      setTimeout(grab, 500);
    } else {
      refreshLibraryTotal(false); // 非库页：后台统计账号库总拥有数
    }
    if (S.lastError) ui.setStatus(S.lastError);
    // 刷新页面后自动续跑（仅当上次处于"应运行"状态）
    if (S.wanted && !isScopeDone()) {
      ui.setStatus(tr("stAutoResume"));
      setTimeout(() => { if (!running) run(); }, 2000);
    }
  });

  window.__fabMeg = {
    get state() { return S; },
    get running() { return running; },
    start: onStart, stop, reset, retryFailed,
    readLibraryCountFromPage, // 诊断用：在 /library 页返回抓到的库总数
  };
})();
