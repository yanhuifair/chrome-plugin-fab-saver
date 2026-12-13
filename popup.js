/* 弹窗：读取 content.js 持久化的进度 + 转发 开始/暂停/重置 指令
 * 语言跟随**站点**（content.js 把检测到的 locale 写进 storage），缺失时退回浏览器语言 */
const KEY = "fabMegState:v1";
const LOCALE_KEY = "fabMegLocale";
const SHOW_PANEL_KEY = "fabMegShowPanel";
const KEEPALIVE_KEY = "fabMegKeepAlive";
const TARGET = { megascans: 23000, allfree: 47000 };
const I18N = window.__fabI18n;
const t = (k, ...a) => I18N.t(k, ...a);
const num = (n) => I18N.num(n);
const $ = (s) => document.querySelector(s);

let st = {};
let tab = null;

function applyStatic() {
  $("#ttl").textContent = t("panelTitle");
  $("#k-owned").textContent = t("owned");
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
  const s = st.stats || {};
  const running = !!(tab && tab.running);
  const err = !!st.lastError && !running;
  const done = !!(tab ? (tab.state && tab.state.done) : st.done);

  const scanned = s.addedTotal || 0; // 本次扫描成功入库数
  $("#n-owned").textContent = num(scanned);
  $("#n-failed").textContent = num(s.failed);
  $("#card-owned").classList.toggle("zero", !scanned);
  $("#card-failed").classList.toggle("zero", !s.failed);

  const target = TARGET[st.scope] || 23000;
  const processed = s.addedTotal || 0; // 进度条分子：本次成功入库数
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
    : (s.scanned ? t("stateIdleScanned", num(s.scanned)) : t("stateIdle"));

  $("#msg").textContent = (running ? (tab && tab.status) : st.lastError) || "";
  $("#dot").className = "dot" + (running ? " on" : err ? " err" : done ? " done" : "");

  $("#start").textContent = running ? t("pause") : (processed && !done ? t("resume") : t("start"));
  const pending = (st.failedItems || []).length;
  $("#retry").textContent = pending ? t("retryFailedCount", num(pending)) : t("retryFailed");
  $("#retry").disabled = !pending || running;
  $("#retry").title = t("retryFailedHint");
  if (document.activeElement !== $("#scope")) $("#scope").value = st.scope || "megascans";
  if (document.activeElement !== $("#rate")) $("#rate").value = running ? (tab.rateNow || st.rate || 85) : (st.rate || 85);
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
        $("#hint").dataset.bound = "1";
        $("#hint").textContent = t("hintLogin");
        resolve(false);
        return;
      }
      chrome.tabs.sendMessage(tb.id, Object.assign({ type }, payload || {}), () => {
        if (chrome.runtime.lastError) {
          $("#hint").dataset.bound = "1";
          $("#hint").textContent = t("hintNoScript");
          resolve(false);
          return;
        }
        resolve(true);
      });
    });
  });
}

function writeState(patch) {
  return new Promise((resolve) => {
    getStore([KEY]).then((o) => {
      const s = o[KEY] || {};
      Object.assign(s, patch);
      chrome.storage.local.set({ [KEY]: s }, resolve);
    });
  });
}

$("#start").onclick = async () => {
  if (tab && tab.running) await send("fabmeg:stop");
  else await send("fabmeg:start", {
    scope: $("#scope").value,
    rate: parseInt($("#rate").value, 10) || 85,
  });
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
$("#scope").onchange = () => writeState({ scope: $("#scope").value });
$("#rate").onchange = () => {
  const v = Math.min(100, Math.max(20, parseInt($("#rate").value, 10) || 85));
  $("#rate").value = v;
  writeState({ rate: v });
};

async function refresh() {
  const o = await getStore([KEY]);
  st = o[KEY] || {};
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
  const o = await getStore([LOCALE_KEY, SHOW_PANEL_KEY, KEEPALIVE_KEY]);
  let loc = o[LOCALE_KEY];
  if (!loc) {
    try { loc = chrome.i18n.getUILanguage(); } catch (e) { loc = navigator.language; }
  }
  I18N.setLocale(loc);
  $("#showpanel").checked = o[SHOW_PANEL_KEY] !== false;
  $("#keepalive").checked = o[KEEPALIVE_KEY] !== false;
  applyStatic();
  await refresh();
  setInterval(refresh, 900);
}

boot();
