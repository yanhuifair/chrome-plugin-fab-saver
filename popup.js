/* 弹窗：读取 content.js 持久化的进度 + 转发 开始/暂停/重置 指令
 * 语言跟随**站点**（content.js 把检测到的 locale 写进 storage），缺失时退回浏览器语言 */
const KEY = "fabMegState:v1";
const SETTINGS_KEY = "fabMegSettings:v1";
const LOCALE_KEY = "fabMegLocale";
const SHOW_PANEL_KEY = "fabMegShowPanel";
const KEEPALIVE_KEY = "fabMegKeepAlive";
const DAILY_KEY = "fabMegDailyCheck";
const TARGET = { megascans: 23000, allfree: 47000 };
const I18N = window.__fabI18n;
const t = (k, ...a) => I18N.t(k, ...a);
const num = (n) => I18N.num(n);
let VERSION = "";
try { VERSION = chrome.runtime.getManifest().version || ""; } catch (e) { /* ignore */ }
const $ = (s) => document.querySelector(s);

let st = {};
let settings = {};
let tab = null;

function clampRate(value) {
  const n = parseInt(value, 10);
  return Math.min(100, Math.max(20, Number.isFinite(n) ? n : 85));
}

function applyStatic() {
  $("#ttl").textContent = t("panelTitle");
  $("#ver").textContent = VERSION ? "v" + VERSION : "";
  $("#k-owned").textContent = t("owned");
  $("#k-scanned").textContent = t("scanned");
  $("#k-failed").textContent = t("failed");
  $("#k-scope").textContent = t("scopeLabel");
  $("#k-rate").textContent = t("rateLabel");
  $("#k-unit").textContent = t("rateUnit");
  $("#o-mega").textContent = t("scopeMegascans", num(23000));
  $("#o-all").textContent = t("scopeAllFree", num(47000));
  $("#reset").title = t("reset");
  $("#k-showpanel").textContent = t("showPanel");
  $("#showpanel").title = t("showPanelHint");
  $("#k-keepalive").textContent = t("keepAlive");
  $("#keepalive").title = t("keepAliveHint");
  $("#k-dailycheck").textContent = t("dailyCheck");
  $("#dailycheck").title = t("dailyCheckHint");
  // 悬停提示：写明每个显示数字的来源与口径
  $("#card-owned").title = t("tipSaved");
  $("#card-scanned").title = t("tipScanned");
  $("#card-failed").title = t("tipFailed");
  $("#bar").title = t("tipProgress", num(23000), num(47000));
  $("#ln").title = t("tipStatus");
  $("#k-scope").title = t("tipScope");
  $("#scope").title = t("tipScope");
  $("#k-rate").title = t("tipRate");
  $("#rate").title = t("tipRate");
  if (!tab) $("#start").textContent = t("start");
}

const pctText = (ratio) => {
  try {
    return new Intl.NumberFormat(I18N.bcp47, {
      style: "percent", maximumFractionDigits: 1,
    }).format(Math.min(1, Math.max(0, ratio)));
  } catch (e) { return (ratio * 100).toFixed(1) + "%"; }
};

const etaText = (min) => {
  if (!isFinite(min) || min <= 0) return "";
  if (min < 60) return t("etaMin", Math.ceil(min));
  const hh = Math.floor(min / 60);
  const mm = Math.round(min % 60);
  return t("etaHM", num(hh), num(mm));
};

function paint() {
  const state = (tab && tab.state) || st;
  const s = state.stats || {};
  const scan = state.scan || st.scan || {};
  const running = !!(tab && tab.running);
  const err = !!state.lastError && !running;
  const done = !!state.done;
  const saved = scan.added != null
    ? Number(scan.added) || 0
    : Number((state.session && state.session.added) || 0);
  const scanned = scan.scanned != null
    ? Number(scan.scanned) || 0
    : Number(s.scanned) || 0;
  const failed = Number(s.failed) || 0;

  $("#n-owned").textContent = num(saved);
  $("#n-scanned").textContent = num(scanned);
  $("#n-failed").textContent = num(failed);
  $("#card-owned").classList.toggle("zero", !saved);
  $("#card-scanned").classList.toggle("zero", !scanned);
  $("#card-failed").classList.toggle("zero", !failed);

  const scope = running
    ? (state.scope || settings.scope || "megascans")
    : (settings.scope || state.scope || "megascans");
  const rate = settings.rate || state.rate || 85;
  const target = TARGET[scope] || 23000;
  const processed = saved; // 进度条分子：本次扫描新成功入库数
  const ratio = target ? processed / target : 0;
  $("#fill").style.width = (ratio * 100).toFixed(1) + "%";

  const speed = running ? (tab.speed || 0) : 0;
  const left = Math.max(0, target - processed);
  $("#eta").textContent = processed
    ? pctText(ratio) + (running && speed && left ? " · " + etaText(left / speed) : "")
    : "";

  $("#status").textContent = running
    ? (speed ? t("stateRunning", num(speed)) : t("statePreparing"))
    : done ? t("stateDone")
    : err ? t("stateError")
    : processed ? t("statePaused")
    : ((scanned || s.scanned) ? t("stateIdleScanned", num(scanned || s.scanned)) : t("stateIdle"));

  $("#msg").textContent = (running ? (tab && tab.status) : state.lastError) || "";
  $("#dot").className = "dot" + (running ? " on" : err ? " err" : done ? " done" : "");

  $("#start").textContent = running ? t("pause") : (processed && !done ? t("resume") : t("start"));
  const pending = (state.failedItems || st.failedItems || []).length;
  $("#scope").disabled = running;
  $("#retry").textContent = pending ? t("retryFailedCount", num(pending)) : t("retryFailed");
  $("#retry").disabled = !pending || running;
  $("#retry").title = t("retryFailedHint");
  if (document.activeElement !== $("#scope")) $("#scope").value = scope;
  if (document.activeElement !== $("#rate")) $("#rate").value = rate;
}

function getStore(keys) {
  return new Promise((resolve) => chrome.storage.local.get(keys, (o) => resolve(o || {})));
}

function activeTab() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => resolve(tabs && tabs[0]));
  });
}

function send(type, payload) {
  return new Promise((resolve) => {
    activeTab().then((tb) => {
      if (!tb || !/^https:\/\/www\.fab\.com\//.test(tb.url || "")) {
        $("#hint").textContent = t("hintLogin");
        resolve(false);
        return;
      }
      chrome.tabs.sendMessage(tb.id, Object.assign({ type }, payload || {}), () => {
        if (chrome.runtime.lastError) {
          $("#hint").textContent = t("hintNoScript");
          resolve(false);
          return;
        }
        $("#hint").textContent = ""; // 指令发送成功，清掉旧提示
        resolve(true);
      });
    });
  });
}

function writeSettings(patch) {
  const scope = patch.scope != null
    ? patch.scope
    : (settings.scope || st.scope || "megascans");
  const rate = patch.rate != null
    ? patch.rate
    : (settings.rate || st.rate || 85);
  const base = {
    scope: scope === "allfree" ? "allfree" : "megascans",
    rate: clampRate(rate),
  };
  settings = base;
  st.scope = base.scope;
  st.rate = base.rate;
  paint();
  // 输入后立即写，避免关闭弹窗前异步读取 storage 导致设置丢失
  try { chrome.storage.local.set({ [SETTINGS_KEY]: base }); } catch (e) { /* ignore */ }
  return Promise.resolve();
}

$("#start").onclick = async () => {
  const scope = $("#scope").value;
  const rate = clampRate($("#rate").value);
  $("#rate").value = rate;
  try { await writeSettings({ scope, rate }); } catch (e) { /* ignore */ }
  if (tab && tab.running) await send("fabmeg:stop");
  else await send("fabmeg:start", { scope, rate });
  setTimeout(refresh, 350);
};

$("#retry").onclick = () => {
  if ($("#retry").disabled) return;
  send("fabmeg:retry-failed").then(() => setTimeout(refresh, 350));
};

$("#reset").onclick = () => {
  if (confirm(t("resetConfirm"))) send("fabmeg:reset").then(() => setTimeout(refresh, 350));
};

$("#showpanel").onchange = () => {
  chrome.storage.local.set({ [SHOW_PANEL_KEY]: $("#showpanel").checked });
};
$("#keepalive").onchange = () => {
  chrome.storage.local.set({ [KEEPALIVE_KEY]: $("#keepalive").checked });
};
$("#dailycheck").onchange = () => {
  chrome.storage.local.set({ [DAILY_KEY]: $("#dailycheck").checked });
  chrome.runtime.sendMessage({ type: "fabmeg:daily-schedule" });
};
$("#scope").onchange = () => writeSettings({ scope: $("#scope").value });
$("#rate").addEventListener("input", () => {
  const v = parseInt($("#rate").value, 10);
  if (Number.isFinite(v) && v >= 20 && v <= 100) writeSettings({ rate: v });
});
$("#rate").onchange = () => {
  const v = clampRate($("#rate").value);
  $("#rate").value = v;
  writeSettings({ rate: v });
};

async function refresh() {
  const o = await getStore([KEY, SETTINGS_KEY]);
  st = o[KEY] || {};
  if (document.activeElement !== $("#rate") && document.activeElement !== $("#scope")) {
    settings = o[SETTINGS_KEY] || {};
  }
  await new Promise((resolve) => {
    activeTab().then((tb) => {
      if (!tb) { tab = null; resolve(); return; }
      chrome.tabs.sendMessage(tb.id, { type: "fabmeg:status" }, (r) => {
        if (chrome.runtime.lastError) { tab = null; resolve(); return; }
        tab = r;
        resolve();
      });
    });
  });
  paint();
}

async function boot() {
  // 语言：站点语言（content.js 写入）> 浏览器 UI 语言 > navigator
  const o = await getStore([LOCALE_KEY, SHOW_PANEL_KEY, KEEPALIVE_KEY, DAILY_KEY]);
  let loc = o[LOCALE_KEY];
  if (!loc) {
    try { loc = chrome.i18n.getUILanguage(); } catch (e) { loc = navigator.language; }
  }
  I18N.setLocale(loc);
  $("#showpanel").checked = o[SHOW_PANEL_KEY] !== false;
  $("#keepalive").checked = o[KEEPALIVE_KEY] !== false;
  $("#dailycheck").checked = o[DAILY_KEY] !== false;
  applyStatic();
  await refresh();
  setInterval(refresh, 900);
}

try {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes[SETTINGS_KEY]) {
      settings = Object.assign({}, changes[SETTINGS_KEY].newValue || {});
      paint();
    }
  });
} catch (e) { /* ignore */ }

boot();
