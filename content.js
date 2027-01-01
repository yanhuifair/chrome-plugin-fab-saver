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
  const SETTINGS_KEY = "fabMegSettings:v1"; // 范围/速率设置独立持久化，避免进度状态覆盖
  const HISTORY_KEY = "fabMegHistory:v1"; // 已处理资源记录（独立 key，避免弹窗每 900ms 轮询读取大对象）
  const SKIP_TTL_MS = 24 * 60 * 60 * 1000;  // 非免费跳过记录 24h 后可重新检查（之后可能变为限时免费）
  const SKIP_RETAIN_MS = 30 * 24 * 60 * 60 * 1000; // 过期跳过记录保留 30 天，供每日检查按序复查
  const HIST_FLUSH_MS = 12000;             // 历史记录落盘节流
  const SHOW_PANEL_KEY = "fabMegShowPanel"; // 是否在网页中显示浮窗面板（默认 true）
  const KEEPALIVE_KEY = "fabMegKeepAlive";  // 是否启用后台保活音频（默认 true）
  const DAILY_KEY = "fabMegDailyCheck";    // 是否启用每日自动检查（默认开）
  const DAILY_SKIP_LIMIT = 200;            // 每日复查的非免费条目上限（按跳过时间从旧到新）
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
    passDone: {},       // { scope: { newest: bool, oldest: bool } } 头部已追平 / 尾部回填完成
    // owned = 本次范围内已处理（成功入库 + 已拥有跳过）；addedTotal = 本次成功入库数（进度条分子）
    stats: { owned: 0, failed: 0, scanned: 0, skipped: 0, limitedTime: 0, addedTotal: 0 },
    // scan = 本次扫描的展示计数；与 stats 的累计进度分开，已入库项不会计入 added
    scan: { scope: "megascans", scanned: 0, added: 0 },
    failedItems: [],    // 失败资源 [{uid, offerId, title, scope}]，供"重试失败"用
    session: { added: 0, startedAt: 0 },
    lastError: "",
    done: false,
    updatedAt: 0,
  };

  let S = JSON.parse(JSON.stringify(DEFAULTS));
  let running = false;
  let retryRunning = false; // 正在执行"重试失败"流程
  let dailyBusy = false;    // 正在执行每日检查（含扫描 + 复查过期跳过项）
  let stopFlag = false;
  let gateUntil = 0;
  let pauseUntil = 0;
  let rateNow = DEFAULTS.rate;
  let limitHits = 0;
  let addTimes = [];
  let token = 0;
  let keepWanted = false;   // 是否可以"刷新后自动续跑"
  let sellerFallback = false;

  // 本地已处理记录（内存检索，磁盘由 fabMegHistory:v1 独立持久化）
  const histAdded = new Set();   // 已成功入库
  const histOwned = new Set();   // 检查时服务端已拥有
  const histSkipped = new Map(); // uid -> 跳过时间戳（无免费档，TTL 后可复查）
  const failedSet = new Set();   // 失败待重试（与 S.failedItems 同步，扫描时视为已处理）

  const now = () => Date.now();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (n) => I18N.num(n);
  // 当前 scope 的游标表与完成态（兼容旧版扁平结构）
  const scopeCursors = () => (S.cursors[S.scope] || (S.cursors[S.scope] = {}));
  const isScopeDone = () => !!(S.doneByScope && S.doneByScope[S.scope]);
  const REQ_TIMEOUT_MS = 30000; // 单请求超时：网络/页面挂起时避免一直停在"读取登录状态"

  function normalizeRate(value) {
    const n = parseInt(value, 10);
    return Math.min(100, Math.max(20, Number.isFinite(n) ? n : DEFAULTS.rate));
  }
  function normalizeScope(value) {
    return value === "allfree" ? "allfree" : "megascans";
  }
  function persistSettings() {
    try {
      chrome.storage.local.set({ [SETTINGS_KEY]: { scope: S.scope, rate: S.rate } }, () => {
        if (chrome.runtime.lastError) console.warn("[FabMeg] 设置持久化失败", chrome.runtime.lastError.message);
      });
    } catch (e) { /* ignore */ }
  }
  function isResumingScan() {
    return !isScopeDone() && (
      (S.stats.scanned || 0) > 0 ||
      (S.stats.addedTotal || 0) > 0 ||
      (S.stats.owned || 0) > 0
    );
  }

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
        chrome.storage.local.set(o, () => {
          if (chrome.runtime.lastError) console.warn("[FabMeg] 状态持久化失败", chrome.runtime.lastError.message);
        });
      } catch (e) { /* ignore */ }
    }, 400);
  }
  function load() {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get([STORE_KEY, SETTINGS_KEY], (r) => {
          const v = r && r[STORE_KEY];
          const settings = r && r[SETTINGS_KEY];
          if (v && typeof v === "object") {
            const legacyScan = {
              scope: normalizeScope(v.scope || "megascans"),
              scanned: Number(v.stats && v.stats.scanned) || 0,
              added: Number(v.session && v.session.added) || 0,
            };
            S = Object.assign({}, DEFAULTS, v, {
              stats: Object.assign({}, DEFAULTS.stats, v.stats || {}),
              session: Object.assign({}, DEFAULTS.session, v.session || {}),
              scan: Object.assign(legacyScan, v.scan || {}),
              cursors: Object.assign({}, v.cursors || {}),
              doneByScope: Object.assign({}, v.doneByScope || {}),
              passDone: Object.assign({}, v.passDone || {}),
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
            // 迁移旧版统计（已移除）
            if (v.stats && typeof v.stats.added === "number") {
              S.stats.owned = (S.stats.owned || 0) + v.stats.added;
              delete S.stats.added;
            }
            // 迁移旧版无 passDone：已完成的范围视为双向扫完并清掉旧游标
            // （旧游标停在列表尾部，新版每次从头部做增量检查）
            if (!v.passDone || typeof v.passDone !== "object") {
              for (const sc of ["megascans", "allfree"]) {
                if (S.doneByScope[sc]) {
                  S.passDone[sc] = { newest: true, oldest: true };
                  if (S.cursors[sc]) S.cursors[sc] = { newest: null, oldest: null };
                }
              }
            }
            failedSet.clear();
            S.failedItems.forEach((x) => { if (x && x.uid) failedSet.add(x.uid); });
            // 清理 ≤1.1.12 的库总数遗留字段（1.1.13 起不再展示，统计逻辑已移除）
            delete S.libraryBase;
            delete S.libraryBaseAt;
            delete S.ownedDelta;
          }
          if (settings && typeof settings === "object") {
            S.scope = normalizeScope(settings.scope || S.scope);
            S.rate = normalizeRate(settings.rate || S.rate);
          }
          if (S.scan.scope !== S.scope) {
            S.scan = { scope: S.scope, scanned: 0, added: 0 };
          }
          resolve();
        });
      } catch (e) { resolve(); }
    });
  }

  /* ------------------------------ 历史记录（已处理资源） ------------------------------
   * 已入库 / 服务端已拥有 / 非免费跳过（24h TTL）都记入本地，后续扫描直接跳过，
   * 不再为每条重复请求归属、详情和入库接口；"全部已知"的页也就是增量扫描的停止边界。
   * 独立 key 存储，不进入 S，避免 popup 高频轮询整个状态时反复读取大对象。 */
  function loadHistory() {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get([HISTORY_KEY], (r) => {
          const h = r && r[HISTORY_KEY];
          if (h && typeof h === "object") {
            (Array.isArray(h.added) ? h.added : []).forEach((uid) => { if (uid) histAdded.add(uid); });
            (Array.isArray(h.owned) ? h.owned : []).forEach((uid) => { if (uid && !histAdded.has(uid)) histOwned.add(uid); });
            const sk = h.skipped && typeof h.skipped === "object" ? h.skipped : {};
            const t = now();
            for (const uid of Object.keys(sk)) {
              const ts = sk[uid];
              // 只丢弃超过保留期的记录；24h~30 天之间的过期项要留给每日检查复查
              if (uid && typeof ts === "number" && t - ts < SKIP_RETAIN_MS) histSkipped.set(uid, ts);
            }
          }
          resolve();
        });
      } catch (e) { resolve(); }
    });
  }
  let histReady = loadHistory();
  let histDirty = false;
  let histTimer = null;

  function markHistDirty() {
    histDirty = true;
    if (histTimer) return;
    histTimer = setTimeout(flushHistory, HIST_FLUSH_MS);
  }
  function flushHistory() {
    if (histTimer) { clearTimeout(histTimer); histTimer = null; }
    if (!histDirty) return;
    histDirty = false;
    const t = now();
    for (const [uid, ts] of histSkipped) {
      if (t - ts >= SKIP_RETAIN_MS) histSkipped.delete(uid);
    }
    const skipped = {};
    for (const [uid, ts] of histSkipped) skipped[uid] = ts;
    try {
      chrome.storage.local.set({
        [HISTORY_KEY]: {
          v: 1,
          added: Array.from(histAdded),
          owned: Array.from(histOwned),
          skipped,
        },
      }, () => {
        if (chrome.runtime.lastError) console.warn("[FabMeg] 历史记录持久化失败", chrome.runtime.lastError.message);
      });
    } catch (e) { /* ignore */ }
  }
  function clearHistory() {
    histAdded.clear();
    histOwned.clear();
    histSkipped.clear();
    failedSet.clear();
    histDirty = false;
    if (histTimer) { clearTimeout(histTimer); histTimer = null; }
    try { chrome.storage.local.remove(HISTORY_KEY); } catch (e) { /* ignore */ }
  }
  // 其它标签页更新了已处理记录时并入本标签页内存（仅在空闲时），减少重复请求
  function mergeHistory(h) {
    if (!h || typeof h !== "object") return false;
    let changed = false;
    (Array.isArray(h.added) ? h.added : []).forEach((uid) => {
      if (!uid || histAdded.has(uid)) return;
      histOwned.delete(uid);
      histSkipped.delete(uid);
      histAdded.add(uid);
      changed = true;
    });
    (Array.isArray(h.owned) ? h.owned : []).forEach((uid) => {
      if (!uid || histAdded.has(uid) || histOwned.has(uid)) return;
      histOwned.add(uid);
      histSkipped.delete(uid);
      changed = true;
    });
    const sk = h.skipped && typeof h.skipped === "object" ? h.skipped : {};
    const t0 = now();
    for (const uid of Object.keys(sk)) {
      const ts = sk[uid];
      if (!uid || typeof ts !== "number" || t0 - ts >= SKIP_RETAIN_MS) continue;
      if (histAdded.has(uid) || histOwned.has(uid)) continue;
      const cur = histSkipped.get(uid);
      if (cur === undefined || ts < cur) { histSkipped.set(uid, ts); changed = true; }
    }
    return changed;
  }
  function mergeHistoryFromStorage() {
    try {
      chrome.storage.local.get([HISTORY_KEY], (r) => {
        if (mergeHistory(r && r[HISTORY_KEY])) markHistDirty();
      });
    } catch (e) { /* ignore */ }
  }
  function isKnown(uid) {
    if (!uid) return true;
    if (histAdded.has(uid) || histOwned.has(uid) || failedSet.has(uid)) return true;
    const ts = histSkipped.get(uid);
    if (ts === undefined) return false;
    // 过期项不再视为"已知"（会被重新检查），但保留 Map 条目供每日检查按序复查
    return now() - ts < SKIP_TTL_MS;
  }
  function markAdded(uid) {
    if (!uid) return;
    histOwned.delete(uid);
    histSkipped.delete(uid);
    histAdded.add(uid);
    failedSet.delete(uid);
    markHistDirty();
  }
  function markOwned(uid) {
    if (!uid || histAdded.has(uid)) return;
    histSkipped.delete(uid);
    histOwned.add(uid);
    failedSet.delete(uid);
    markHistDirty();
  }
  function markSkipped(uid) {
    if (!uid || histAdded.has(uid) || histOwned.has(uid)) return;
    histSkipped.set(uid, now());
    markHistDirty();
  }
  const scopePassDone = () => {
    const sc = S.scope;
    return S.passDone[sc] || (S.passDone[sc] = { newest: false, oldest: false });
  };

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
  let keepAliveWarned = false;
  let keepAliveUnlock = null;
  function keepAlivePlay() {
    if (!keepAliveWanted) return;
    const el = ensureKeepAliveEl();
    if (!el) return;
    const p = el.play();
    if (!p || !p.catch) return;
    p.then(() => {
      // 播放成功：撤掉之前的拦截提示
      if (keepAliveWarned) {
        keepAliveWarned = false;
        if (ui.statusText() === tr("stKeepAliveBlocked")) setStatus("");
      }
    }, () => {
      // 自动播放策略拦截（页面尚无用户交互）：提示用户，等待交互监听重试
      if (running && !keepAliveWarned) {
        keepAliveWarned = true;
        setStatus(tr("stKeepAliveBlocked"));
      }
    });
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
    if (!keepAliveUnlock) {
      // 从弹窗点开始时本页可能还没有用户交互，音频会被自动播放策略拦截；
      // 用户在页面上首次点击/按键后立即重试播放
      keepAliveUnlock = () => keepAlivePlay();
      document.addEventListener("pointerdown", keepAliveUnlock, { capture: true, passive: true, once: true });
      document.addEventListener("keydown", keepAliveUnlock, { capture: true, passive: true, once: true });
    }
  }
  function stopKeepAlive() {
    keepAliveWanted = false;
    keepAliveWarned = false;
    if (keepAliveKick) { clearInterval(keepAliveKick); keepAliveKick = null; }
    if (keepAliveUnlock) {
      document.removeEventListener("pointerdown", keepAliveUnlock, { capture: true });
      document.removeEventListener("keydown", keepAliveUnlock, { capture: true });
      keepAliveUnlock = null;
    }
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
    if (m) {
      // cookie 值可能含未做 URI 编码的片段，decodeURIComponent 会抛 URIError，退回原始值
      try { csrfCache = decodeURIComponent(m[2]); } catch (e) { csrfCache = m[2]; }
      if (csrfCache) return csrfCache;
    }
    try {
      const ctl = new AbortController();
      const tid = setTimeout(() => ctl.abort(), REQ_TIMEOUT_MS);
      try {
        const r = await fetch(H + "/i/csrf", { credentials: "include", signal: ctl.signal });
        // 只缓存成功响应；错误页（HTML 等）绝不能被当成 token 缓存
        if (r.ok) {
          const s = (await r.text()).trim();
          if (s && s[0] !== "<") {
            try {
              const j = JSON.parse(s);
              csrfCache = j.token || j.csrfToken || j.csrf_token || "";
            } catch (e) { csrfCache = s.slice(0, 200); }
          }
        }
      } finally { clearTimeout(tid); }
    } catch (e) { /* ignore */ }
    return csrfCache;
  }

  /* ------------------------------ 请求 ------------------------------ */
  async function req(url, opts) {
    const useCsrf = !!(opts && opts.csrf);
    const ctl = new AbortController();
    const tid = setTimeout(() => ctl.abort(), REQ_TIMEOUT_MS);
    let r;
    try {
      const headers = Object.assign({ accept: "application/json, text/plain, */*" }, useCsrf ? { "x-csrftoken": await getCsrf() } : {}, (opts && opts.headers) || {});
      const doFetch = () => fetch(url, {
        method: (opts && opts.method) || "GET",
        credentials: "include",
        headers,
        body: opts && opts.body,
        signal: ctl.signal,
      });
      r = await doFetch();
      if (r.status === 403 && useCsrf) {
        // 403 往往不是限速，而是 CSRF token 过期/被轮换：丢缓存重取后重试一次
        csrfCache = "";
        const fresh = await getCsrf();
        if (fresh) {
          headers["x-csrftoken"] = fresh;
          r = await doFetch();
        }
      }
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
    const isPro = (x) => /professional/i.test(x.slug || "") || /professional/i.test(x.name || "");
    // 挑选优先级：限时免费 professional 档 > 限时免费其他档 > 永久免费 professional 档 > 永久免费其他档
    // （限时免费资源若有多个许可档，按用户要求选 Professional）
    return free.find((x) => x.limited && isPro(x)) ||
           free.find((x) => x.limited) ||
           free.find((x) => !x.limited && isPro(x)) ||
           free.find((x) => !x.limited) ||
           free[0];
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
    // 网络/服务端错误耗尽重试且无 hint offerId：抛给上层计为失败，
    // 避免被误记成"无免费档"跳过（下次扫描/每日复查会重新检查）
    if (netFail && !hint) {
      const e = new Error("NET_FAIL");
      e.code = "NET_FAIL";
      throw e;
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
    failedSet.add(uid);
    S.failedItems = S.failedItems || [];
    if (S.failedItems.some((x) => x.uid === uid)) return; // 去重
    S.failedItems.push({ uid, offerId, title: title || "", scope: S.scope });
  }
  function clearFailedItem(uid) {
    if (uid) failedSet.delete(uid);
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
  async function run(opts) {
    if (running) return false;
    const daily = !!(opts && opts.daily); // 每日自动检查不应留下"刷新后自动续跑"标记
    const resuming = !daily && isResumingScan() && (!S.scan || S.scan.scope === S.scope);
    if (!resuming) S.scan = { scope: S.scope, scanned: 0, added: 0 };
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
    S.wanted = !daily;
    keepWanted = !daily;
    sellerFallback = false;
    save();
    startKeepAlive(); // 运行期间播放静音音频，避免后台标签定时器被降速

    paint();
    setStatus(tr("stReading"));

    const passes = [
      { key: "newest", sort: "-createdAt" },
      { key: "oldest", sort: "createdAt" },
    ];
    let sawNewThisRun = false; // 本轮是否遇到过历史里没有的资源
    let capHit = false;        // 是否因达到本次上限而停
    let result = false;        // 是否完整跑完（供每日检查判断是否需要复查）

    try {
      await getCsrf();
      await histReady; // 本地已处理记录加载完成后再扫描
      // 只撤"读取登录状态"临时提示；若保活音频被拦截则保留提示
      if (ui.statusText() === tr("stReading")) setStatus("");

      for (const pass of passes) {
        if (stopFlag || myToken !== token) break;
        const pd = scopePassDone();
        // 尾部回填跑过一次后就不必再跑：新资源只会出现在头部，由 newest 增量检查处理
        if (pass.key === "oldest" && pd.oldest) continue;

        // caughtUp：该范围的头部之前已追平过一次，全已知页就是安全停止边界。
        // 首次全量扫描时不能提前停（目录里可能还有大量未知资源）。
        const caughtUp = !!pd.newest;
        let cursor = scopeCursors()[pass.key] || null;
        if (pass.key === "newest" && caughtUp && !cursor) setStatus(tr("stCheckingNew"));

        let pages = 0;
        let passComplete = false;

        for (;;) {
          if (stopFlag || myToken !== token) break;
          if (S.maxAddsPerRun && S.session.added >= S.maxAddsPerRun) {
            capHit = true;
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
            passComplete = true;
            break;
          }
          S.stats.scanned += results.length;
          if (S.scan) S.scan.scanned = (S.scan.scanned || 0) + results.length;

          // 只对历史里没有的资源查归属/详情/入库；已处理过的整条跳过
          const unknownIds = [];
          for (const item of results) {
            if (item && item.uid && !isKnown(item.uid)) unknownIds.push(item.uid);
          }
          // 已追平后的增量检查：整页都已知 → 后面的页都是旧资源，直接停
          if (caughtUp && unknownIds.length === 0) {
            passComplete = true;
            break;
          }
          if (unknownIds.length) sawNewThisRun = true;

          let owned = new Set();
          if (unknownIds.length) {
            try { owned = await ownedSet(unknownIds); }
            catch (e) {
              if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
            }
            for (const uid of owned) {
              if (failedSet.has(uid)) clearFailedItem(uid);
              markOwned(uid);
              S.stats.owned++;
            }
          }

          for (const item of results) {
            if (stopFlag || myToken !== token) break;
            if (!item.uid) continue;
            if (isKnown(item.uid)) continue; // 历史已处理 / 本次刚确认已拥有
            if (S.maxAddsPerRun && S.session.added >= S.maxAddsPerRun) break;

            const sp = item.startingPrice;
            const hint = sp && isZero(sp.price) ? sp.offerId : null;
            let offer = null;
            try { offer = await offerOf(item.uid, hint); }
            catch (e) {
              if (e.code === "UNAUTHORIZED") { onUnauthorized(); return; }
              // 详情请求失败（网络/限速/未知异常）：计为失败但不记"非免费"，
              // 保持未知状态，下次扫描会重新检查
              S.stats.failed++;
              console.warn("[FabMeg] 详情请求失败", item.uid, (e && e.code) || "", item.title || "");
              save();
              paint();
              continue;
            }
            if (!offer || !offer.offerId) {
              S.stats.skipped++;              // 没有免费档位：绝不向付费 offer 发请求
              markSkipped(item.uid);          // 记入历史（24h 后复查，防遗漏后来的限时免费）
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
              if (S.scan) S.scan.added = (S.scan.added || 0) + 1;
              S.session.added++;
              addTimes.push(now());
              markAdded(item.uid);
              clearFailedItem(item.uid);
            } else if (status === 400 || status === 409 || status === 422) {
              S.stats.owned++;              // 已拥有，服务端拒绝重复入库
              markOwned(item.uid);
              clearFailedItem(item.uid);
            } else {
              S.stats.failed++;             // 失败：记录以便手动重试（历史视为已处理，不反复撞错）
              recordFailedItem(item.uid, offer.offerId, item.title);
              console.warn("[FabMeg] 失败", status, item.uid, item.title || "");
            }
            save();
            paint();
          }

          // 达到本次上限发生在页中途：同样不推进游标，下次从本页续跑
          if (S.maxAddsPerRun && S.session.added >= S.maxAddsPerRun) {
            capHit = true;
            stopFlag = true;
          }
          // 暂停/停止发生在本页处理中途：不推进游标，下次从本页续跑（已处理的会被历史跳过）
          if (stopFlag || myToken !== token) break;

          const next = data.cursors && data.cursors.next;
          if (!next || next === cursor) { passComplete = true; break; }
          cursor = next;
          scopeCursors()[pass.key] = next;
          save();
          paint(); // 整页都已知时没有逐条 paint，翻页后也要刷新面板计数
          if (++pages > 2500) { passComplete = true; break; }
          await sleep(600 + Math.random() * 500);
        }

        if (passComplete && !stopFlag && myToken === token) {
          scopeCursors()[pass.key] = null; // 完成即清游标：下次 Start 从头部做增量检查
          pd[pass.key] = true;
          save();
        }
        if (stopFlag || myToken !== token || S.lastError) break;
      }

      const skipNote = S.stats.skipped ? tr("skippedPaid", fmt(S.stats.skipped)) : "";
      const limNote = S.stats.limitedTime ? tr("limitedFree", fmt(S.stats.limitedTime)) : "";
      if (stopFlag) {
        if (capHit) setStatus(tr("stMax", fmt(S.maxAddsPerRun)));
        else setStatus(tr("stStopped") + (skipNote || limNote ? " \u00b7 " + [skipNote, limNote].filter(Boolean).join(" \u00b7 ") : ""));
      } else if (!S.lastError) {
        const pdEnd = scopePassDone();
        S.doneByScope[S.scope] = !!(pdEnd.newest && pdEnd.oldest);
        S.done = S.doneByScope[S.scope];
        S.wanted = false;
        const addedThisRun = (S.session && S.session.added) || 0;
        const doneMsg = addedThisRun
          ? tr("stNewSaved", fmt(addedThisRun))
          : (sawNewThisRun ? tr("stDone") : tr("stUpToDate"));
        const note = [doneMsg, skipNote, limNote].filter(Boolean).join(" \u00b7 ");
        setStatus(note);
        result = true;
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
        flushHistory();
        save();
        paint();
      }
      return result;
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
    flushHistory();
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
    // 清掉限速退避/节奏状态，避免下次运行把旧的 pauseUntil 等完
    pauseUntil = 0;
    gateUntil = 0;
    limitHits = 0;
    // 保留用户设置（范围/限速），只重置进度数据。scope 属于设置，不应被 reset 改回默认。
    const keepScope = S.scope;
    const keepRate = S.rate;
    const keepMax = S.maxAddsPerRun;
    S = JSON.parse(JSON.stringify(DEFAULTS));
    S.scope = keepScope;
    S.rate = keepRate;
    S.maxAddsPerRun = keepMax;
    S.scan = { scope: keepScope, scanned: 0, added: 0 };
    S.wanted = false;
    clearHistory(); // 重置同时清空已处理记录，下次从头完整扫描
    persistSettings();
    try {
      chrome.storage.local.set({ [STORE_KEY]: S }, () => {
        if (chrome.runtime.lastError) console.warn("[FabMeg] 重置状态写入失败", chrome.runtime.lastError.message);
      });
    } catch (e) {}
    setStatus(tr("stReset"));
    paint();
  }

  // 手动重试所有失败资源（独立于扫描流程，可随时触发）
  async function retryFailed() {
    if (running || retryRunning) return;
    retryRunning = true;
    await histReady;
    const items = (S.failedItems || []).slice();
    if (!items.length) { retryRunning = false; return; }
    const myToken = ++token;
    running = true;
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
            if (S.scan) S.scan.added = (S.scan.added || 0) + 1;
            S.session.added++;
            addTimes.push(now());
            markAdded(it.uid);
          } else {
            markOwned(it.uid);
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
        flushHistory();
        save();
        paint();
      }
    }
  }

  /* ------------------------------ 每日自动检查 ------------------------------
   * 后台 alarm 每 24h 触发一次，这里做两件事：
   *   1) 复用增量扫描检查头部新资源（run({ daily: true })）
   *   2) 复查 24h 前因"无免费档"跳过的老资源（头部增量扫描扫不到它们）
   * 复查限量并按跳过时间从旧到新轮换，避免一次性发出上万请求。
   * 尚未完成过基础扫描时不自动跑全量，避免安装后突然开始几小时的入库。 */
  async function recheckSkipped(limit) {
    const myToken = token;
    const expired = [];
    for (const [uid, ts] of histSkipped) {
      if (now() - ts >= SKIP_TTL_MS) expired.push({ uid, ts });
    }
    expired.sort((a, b) => a.ts - b.ts);
    const items = expired.slice(0, limit || DAILY_SKIP_LIMIT);
    if (S.scan) S.scan.scanned = (S.scan.scanned || 0) + items.length;
    let added = 0, still = 0, failed = 0;

    for (const it of items) {
      if (stopFlag || myToken !== token) break;
      let picked = null;
      let netFail = false;
      try {
        const r = await req(H + "/i/listings/" + it.uid);
        if (r.ok) picked = freeOfferFromDetail(await r.json());
        else if (r.status >= 500 || r.status === 429) netFail = true;
      } catch (e) {
        if (e.code === "UNAUTHORIZED") { onUnauthorized(); return { added, still, failed, aborted: true }; }
        netFail = true; // RATE_LIMITED / 网络错误 / 超时
      }
      // 网络/服务端错误重试几次；仍失败则不刷新跳过时间戳（下次复查再来），
      // 避免把瞬时失败误判成"仍非免费"而推迟 24 小时
      if (netFail) {
        for (let i = 0; i < MAX_RETRIES; i++) {
          if (stopFlag || myToken !== token) break;
          await sleep(500 * (i + 1) + Math.random() * 300);
          try {
            const r = await req(H + "/i/listings/" + it.uid);
            if (r.ok) { picked = freeOfferFromDetail(await r.json()); netFail = false; break; }
          } catch (e2) {
            if (e2.code === "UNAUTHORIZED") { onUnauthorized(); return { added, still, failed, aborted: true }; }
          }
        }
      }
      if (netFail) { failed++; paint(); continue; }
      if (!picked || !picked.offerId) { markSkipped(it.uid); still++; continue; }
      if (picked.limited) S.stats.limitedTime = (S.stats.limitedTime || 0) + 1;

      let status;
      try { status = await addToLibraryRetry(it.uid, picked.offerId, myToken); }
      catch (e) {
        if (e.code === "UNAUTHORIZED") { onUnauthorized(); return { added, still, failed, aborted: true }; }
        status = 0;
      }
      if (status === "stopped") break;

      if (status === 204 || status === 200 || status === 201) {
        S.stats.owned++;
        S.stats.addedTotal = (S.stats.addedTotal || 0) + 1;
        if (S.scan) S.scan.added = (S.scan.added || 0) + 1;
        S.session.added++;
        addTimes.push(now());
        markAdded(it.uid);
        added++;
      } else if (status === 400 || status === 409 || status === 422) {
        S.stats.owned++;
        markOwned(it.uid);
      } else {
        S.stats.failed++;
        recordFailedItem(it.uid, picked.offerId, "");
        failed++;
      }
      save();
      paint();
    }
    flushHistory();
    save();
    paint();
    return { added, still, failed };
  }

  async function dailyCheck() {
    if (running || dailyBusy) return { ok: false, busy: true };
    await histReady;
    if (!scopePassDone().newest) return { ok: false, skipped: "baseline-required" };

    dailyBusy = true;
    stopFlag = false;
    rateNow = S.rate;
    limitHits = 0;
    setStatus(tr("stDailyChecking"));
    try {
      const scanOk = await run({ daily: true });
      if (!scanOk || S.lastError) return { ok: false, error: S.lastError || "interrupted" };
      const recheck = await recheckSkipped(DAILY_SKIP_LIMIT);
      if (recheck.aborted) return { ok: false, error: "interrupted" };
      const added = (S.scan && S.scan.added) || 0;
      setStatus(added ? tr("stDailyDone", fmt(added)) : tr("stDailyNoNew"));
      return { ok: true, added, rechecked: recheck.still, failed: recheck.failed };
    } catch (e) {
      console.warn("[FabMeg] 每日检查异常", e && e.message || e);
      return { ok: false, error: String(e && e.message || e) };
    } finally {
      dailyBusy = false;
      flushHistory();
      save();
      paint();
    }
  }

  function onStart(overrides) {
    if (running) return;
    const v = ui.values();
    const requestedScope = overrides && overrides.scope != null ? overrides.scope : v.scope;
    const requestedRate = overrides && overrides.rate != null ? overrides.rate : v.rate;
    const scope = normalizeScope(requestedScope);
    const rate = normalizeRate(requestedRate);
    if (scope !== S.scope) {
      S.scope = scope;
      S.scan = { scope, scanned: 0, added: 0 };
    }
    S.rate = rate;
    persistSettings();
    save();
    run();
  }

  /* ------------------------------ 面板 UI ------------------------------ */
  const ui = window.__fabMegPanel.mount({
    onStart: () => onStart(),
    onStop: () => stop(),
    onReset: () => reset(),
    onScope: (v) => {
      if (running) return;
      const scope = normalizeScope(v);
      if (scope === S.scope) return;
      S.scope = scope;
      S.scan = { scope, scanned: 0, added: 0 };
      persistSettings();
      save();
      paint();
    },
    onRate: (v) => { S.rate = normalizeRate(v); persistSettings(); save(); paint(); },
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
      if (changes[HISTORY_KEY] && !running && !retryRunning) {
        // 其它标签页更新了已处理记录：空闲时并入内存，减少重复请求
        mergeHistoryFromStorage();
      }
      if (changes[SHOW_PANEL_KEY]) {
        ui.setVisible(changes[SHOW_PANEL_KEY].newValue !== false);
      }
      if (changes[KEEPALIVE_KEY]) {
        applyKeepAliveSetting(changes[KEEPALIVE_KEY].newValue !== false);
      }
      if (changes[SETTINGS_KEY]) {
        const next = changes[SETTINGS_KEY].newValue || {};
        let changed = false;
        if (next.rate != null) {
          const rate = normalizeRate(next.rate);
          if (rate !== S.rate) {
            S.rate = rate;
            if (!running) rateNow = rate;
            save();
            changed = true;
          }
        }
        if (next.scope != null && !running) {
          const scope = normalizeScope(next.scope);
          if (scope !== S.scope) {
            S.scope = scope;
            S.scan = { scope, scanned: 0, added: 0 };
            save();
            changed = true;
          }
        }
        if (changed) paint();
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
      saved: (S.scan && S.scan.added) || 0, // 本次扫描新成功入库数，已入库项不计入
      progress: (S.scan && S.scan.added) || 0, // 进度条分子：本次扫描新成功入库数
      failed: S.stats.failed,
      failedPending: (S.failedItems || []).length,
      scanned: (S.scan && S.scan.scanned) || 0,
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
        onStart({ scope: msg.scope, rate: msg.rate });
        send({ ok: true });
      }
      else if (msg.type === "fabmeg:stop") { stop(); send({ ok: true }); }
      else if (msg.type === "fabmeg:retry-failed") {
        const n = (S.failedItems || []).length;
        retryFailed();
        send({ ok: true, queued: n });
      }
      else if (msg.type === "fabmeg:reset") { reset(); send({ ok: true }); }
      else if (msg.type === "fabmeg:daily-check") {
        dailyCheck().then(send, (e) => send({ ok: false, error: String(e && e.message || e) }));
      }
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
  window.addEventListener("pagehide", flushHistory);
  load().then(async () => {
    await histReady;
    try { chrome.storage.local.set({ fabMegLocale: I18N.locale }); } catch (e) { /* ignore */ }
    paint();
    if (S.lastError) ui.setStatus(S.lastError);
    // 刷新页面后自动续跑（仅当上次处于"应运行"状态）
    if (S.wanted && !isScopeDone()) {
      ui.setStatus(tr("stAutoResume"));
      setTimeout(() => { if (!running) run(); }, 2000);
    }
  });

  // 只暴露只读诊断；控制操作一律走 chrome.runtime 消息，
  // 避免页面内任意脚本通过 window.__fabMeg 触发入库/清空进度
  window.__fabMeg = {
    get state() { return S; },
    get running() { return running; },
  };
})();
