/* ============================================================================
 * Fab Saver · 后台每日检查调度（MV3 service worker）
 * ----------------------------------------------------------------------------
 * chrome.alarms 每 24 小时触发一次：
 *   1) 读取开关 fabMegDailyCheck（默认开）与上次成功触发时间 fabMegDailyLast
 *   2) 复用已打开的 fab.com 标签页；没有就后台新建一个
 *   3) 等页面就绪后给 content.js 发 fabmeg:daily-check
 * 真正的检查逻辑在 content.js 里（增量扫描 + 复查过期跳过项），这里只负责调度。
 * 浏览器关闭时 Chrome 不会运行扩展，因此"每天"是指 Chrome 运行期间。
 * ========================================================================== */
"use strict";

const ALARM = "fabmegDailyCheck";
const DAILY_KEY = "fabMegDailyCheck";
const LAST_KEY = "fabMegDailyLast";
const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_GAP_MS = 22 * 60 * 60 * 1000; // 浏览器重启/闹钟补充触发时避免 24h 内重复

function scheduleAlarm() {
  try {
    storageGet([DAILY_KEY]).then((s) => {
      if (s[DAILY_KEY] === false) {
        chrome.alarms.clear(ALARM);
        return;
      }
      chrome.alarms.get(ALARM, (a) => {
        if (!a) chrome.alarms.create(ALARM, { delayInMinutes: 60, periodInMinutes: 1440 });
      });
    });
  } catch (e) { /* ignore */ }
}
chrome.runtime.onInstalled.addListener(scheduleAlarm);
chrome.runtime.onStartup.addListener(scheduleAlarm);
scheduleAlarm(); // service worker 每次唤醒也确保闹钟存在

function storageGet(keys) {
  return new Promise((resolve) => {
    try { chrome.storage.local.get(keys, (o) => resolve(o || {})); }
    catch (e) { resolve({}); }
  });
}

function findFabTab() {
  return new Promise((resolve) => {
    try {
      chrome.tabs.query({}, (tabs) => {
        const tab = (tabs || []).find((t) => /^https:\/\/www\.fab\.com\//.test(t.url || ""));
        resolve(tab || null);
      });
    } catch (e) { resolve(null); }
  });
}

function waitTabReady(id, timeoutMs) {
  return new Promise((resolve) => {
    let settled = false;
    let timer = null;
    const finish = (v) => {
      if (settled) return;
      settled = true;
      try { chrome.tabs.onUpdated.removeListener(onUpdated); } catch (e) { /* ignore */ }
      clearTimeout(timer);
      resolve(v);
    };
    const onUpdated = (tabId, info) => {
      if (tabId === id && info && info.status === "complete") finish(true);
    };
    try {
      chrome.tabs.onUpdated.addListener(onUpdated);
      timer = setTimeout(() => finish(false), timeoutMs || 15000);
      chrome.tabs.get(id, (tab) => {
        if (chrome.runtime.lastError || !tab) finish(false);
        else if (tab.status === "complete") finish(true);
      });
    } catch (e) { finish(false); }
  });
}

function sendDaily(tabId) {
  return new Promise((resolve) => {
    try {
      chrome.tabs.sendMessage(tabId, { type: "fabmeg:daily-check" }, (r) => {
        if (chrome.runtime.lastError) { resolve(null); return; }
        resolve(r && typeof r === "object" ? r : null);
      });
    } catch (e) { resolve(null); }
  });
}

async function dailyCheck() {
  const s = await storageGet([DAILY_KEY, LAST_KEY]);
  if (s[DAILY_KEY] === false) return { ok: true, skipped: "disabled" };

  const last = Number(s[LAST_KEY]) || 0;
  if (last && Date.now() - last < MIN_GAP_MS) return { ok: true, skipped: "recent" };

  let tab = await findFabTab();
  let opened = false;
  if (!tab) {
    try {
      tab = await chrome.tabs.create({ url: "https://www.fab.com/", active: false });
      opened = true;
    } catch (e) { return { ok: false, error: "tab-create" }; }
    if (!(await waitTabReady(tab.id))) return { ok: false, error: "tab-timeout" };
  }

  // 内容脚本可能比页面 load 稍晚注入；重试几次
  let result = null;
  for (let i = 0; i < 6; i++) {
    result = await sendDaily(tab.id);
    if (result) break;
    await new Promise((r) => setTimeout(r, 600));
  }
  if (!result) return { ok: false, error: "no-content-script", opened };
  // 内容脚本正忙（如用户正在入库）：本次放弃且不更新 LAST_KEY，下次闹钟再试
  if (result.busy) return { ok: false, error: "busy", opened };

  try {
    await chrome.storage.local.set({ [LAST_KEY]: Date.now() }, () => {
      if (chrome.runtime.lastError) console.warn("[FabSaver] fabMegDailyLast 写入失败", chrome.runtime.lastError.message);
    });
  } catch (e) { /* ignore */ }
  return Object.assign({ ok: true, opened }, result);
}

chrome.alarms.onAlarm.addListener((a) => {
  if (a && a.name === ALARM) dailyCheck();
});

// 弹窗切换开关时启停闹钟（开关存在 storage，这里只同步调度）
chrome.runtime.onMessage.addListener((msg, _sender, send) => {
  if (msg && msg.type === "fabmeg:daily-schedule") {
    storageGet([DAILY_KEY]).then((s) => {
      if (s[DAILY_KEY] === false) {
        try { chrome.alarms.clear(ALARM); } catch (e) { /* ignore */ }
      } else {
        scheduleAlarm();
      }
      send({ ok: true });
    });
    return true;
  }
});

// 调试用：在 service worker 控制台手动触发一次（不受 22h 间隔影响需先清 fabMegDailyLast）
chrome.runtime.onMessage.addListener((msg, _sender, send) => {
  if (msg && msg.type === "fabmeg:daily-check-now") {
    dailyCheck().then(send);
    return true;
  }
});
