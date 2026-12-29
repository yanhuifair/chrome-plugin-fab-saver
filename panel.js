/* ============================================================================
 * Fab Megascans 入库 · 面板 UI
 * 视觉对齐 Fab 的 Epic Design System；文案走 i18n.js，跟随**站点语言**（<html lang>）。
 * 由 content.js 调用 window.__fabMegPanel.mount(handlers)
 *   handlers: { onStart, onStop, onReset, onScope, onRate }
 * ========================================================================== */
(() => {
  "use strict";
  if (window.__fabMegPanel) return;

  const I18N = window.__fabI18n;
  const t = (k, ...a) => I18N.t(k, ...a);
  const num = (n) => I18N.num(n);
  let VERSION = "";
  try { VERSION = chrome.runtime.getManifest().version || ""; } catch (e) { /* ignore */ }

  const CSS = `
#fabmeg{
  --fg-1:var(--color-foreground-primary,hsla(0,0%,100%,.95));
  --fg-2:var(--color-foreground-secondary,hsla(0,0%,100%,.65));
  --fg-3:var(--color-foreground-tertiary,hsla(0,0%,100%,.45));
  --accent:var(--color-background-fill-accent-primary-default,#33bfff);
  --accent-2:var(--color-background-fill-accent-primary-hover,#69d0ff);
  --on-accent:var(--color-foreground-on-accent-primary,#0a2633);
  --success:var(--color-foreground-success,#5fe367);
  --critical:var(--color-foreground-critical,#fd5e5e);
  --surface:var(--color-background-elevated-low,#18181c);
  --fill-faint:var(--color-background-fill-faint,hsla(0,0%,100%,.05));
  --fill-subdued:var(--color-background-fill-subdued-default,hsla(0,0%,100%,.1));
  --fill-subdued-hover:var(--color-background-fill-subdued-hover,hsla(0,0%,100%,.15));
  --fill-input:var(--color-background-fill-input,hsla(0,0%,100%,.05));
  --line:var(--color-border-subdued,hsla(0,0%,100%,.1));
  --line-soft:var(--color-border-faint,hsla(0,0%,100%,.05));
  --line-strong:var(--color-border-strong-default,hsla(0,0%,100%,.35));
  --radius:var(--action-radius-object-3xl,6px);
  --radius-card:var(--action-radius-object-4xl,8px);
  --font:var(--font-family-base,Inter),"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;

  position:fixed;right:16px;bottom:16px;z-index:2147483647;width:296px;
  font-family:var(--font);font-size:12px;line-height:1.5;
  color:var(--fg-1);background:var(--surface);
  border:1px solid var(--line);border-radius:var(--radius-card);
  box-shadow:0 12px 32px rgba(0,0,0,.42),0 1px 0 hsla(0,0%,100%,.04) inset;
  text-align:left;user-select:none;overflow:hidden;letter-spacing:0;
}
#fabmeg *{box-sizing:border-box;margin:0}
#fabmeg button{font-family:inherit}

#fabmeg .fm-hd{display:flex;align-items:center;gap:7px;height:36px;padding:0 6px 0 12px;
  border-bottom:1px solid var(--line-soft);cursor:grab}
#fabmeg .fm-hd:active{cursor:grabbing}
#fabmeg .fm-dot{width:6px;height:6px;border-radius:50%;background:var(--fg-3);flex:0 0 auto}
#fabmeg .fm-dot.on{background:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 22%,transparent)}
#fabmeg .fm-dot.err{background:var(--critical)}
#fabmeg .fm-dot.done{background:var(--success)}
#fabmeg .fm-ttl{font-size:12.5px;font-weight:600;color:var(--fg-1);white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis}
#fabmeg .fm-ver{flex:0 0 auto;margin-left:-3px;font-size:10px;font-weight:500;line-height:1;
  color:var(--fg-3);font-variant-numeric:tabular-nums;letter-spacing:.1px;white-space:nowrap}
#fabmeg .fm-ico{width:24px;height:24px;border:0;border-radius:var(--radius);background:none;
  color:var(--fg-2);cursor:pointer;font-size:13px;line-height:1;flex:0 0 auto;
  display:inline-flex;align-items:center;justify-content:center}
#fabmeg #fm-fold{margin-left:auto}
#fabmeg .fm-ico:hover{background:var(--fill-subdued-hover);color:var(--fg-1)}

#fabmeg .fm-bd{padding:11px 12px 12px}
#fabmeg .fm-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
#fabmeg .fm-st{background:var(--fill-faint);border-radius:var(--radius);padding:6px 8px 5px;min-width:0}
#fabmeg .fm-st b{display:block;font-size:15px;font-weight:600;line-height:1.2;
  color:var(--fg-1);font-variant-numeric:tabular-nums;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis}
#fabmeg .fm-st span{display:block;font-size:10.5px;color:var(--fg-2);margin-top:1px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fabmeg .fm-st.own b{color:#84e076}
#fabmeg .fm-st.own.zero b{color:var(--fg-3)}
#fabmeg .fm-st.scan b{color:var(--accent-2)}
#fabmeg .fm-st.scan.zero b{color:var(--fg-3)}
#fabmeg .fm-st.err b{color:var(--critical)}
#fabmeg .fm-st.err.zero b{color:var(--fg-3)}

#fabmeg .fm-bar{height:5px;border-radius:3px;background:var(--fill-subdued);
  overflow:hidden;margin:10px 0 7px}
#fabmeg .fm-fill{height:100%;width:0;border-radius:3px;background:var(--accent);
  transition:width .4s ease}

#fabmeg .fm-ln{display:flex;align-items:baseline;gap:8px;font-size:11px;color:var(--fg-2)}
#fabmeg .fm-ln .fm-s{margin-right:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fabmeg .fm-ln .fm-r{color:var(--fg-3);font-variant-numeric:tabular-nums;white-space:nowrap}
#fabmeg .fm-msg{margin-top:4px;font-size:10.5px;line-height:1.45;color:var(--fg-2);
  max-height:4.4em;overflow:hidden;word-break:break-word}
#fabmeg .fm-msg:empty{display:none}

#fabmeg .fm-cfg{display:grid;grid-template-columns:auto 1fr;gap:7px 8px;align-items:center;
  margin-top:10px;padding-top:10px;border-top:1px solid var(--line-soft)}
#fabmeg .fm-cfg label{font-size:11px;color:var(--fg-2);white-space:nowrap}
#fabmeg .fm-cfg select,#fabmeg .fm-cfg input{width:100%;height:28px;padding:0 8px;
  font-family:inherit;font-size:11.5px;color:var(--fg-1);
  background:var(--fill-input);border:1px solid var(--line-strong);border-radius:var(--radius);
  outline:none;transition:border-color .15s,background .15s}
#fabmeg .fm-cfg select:hover,#fabmeg .fm-cfg input:hover{border-color:var(--color-border-strong-hover,hsla(0,0%,100%,.65))}
#fabmeg .fm-cfg select:focus,#fabmeg .fm-cfg input:focus{
  border-color:var(--color-border-focus-default,#fff);background:var(--fill-subdued)}
#fabmeg .fm-cfg select:disabled{opacity:.55;cursor:not-allowed}
#fabmeg .fm-cfg select{appearance:none;-webkit-appearance:none;padding-right:24px;cursor:pointer;
  text-overflow:ellipsis;
  background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23a6a6a6' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 9px center}
#fabmeg .fm-cfg .fm-rate{display:flex;align-items:center;gap:7px;min-width:0}
#fabmeg .fm-cfg .fm-rate input{width:54px;text-align:center;font-variant-numeric:tabular-nums;flex:0 0 auto}
#fabmeg .fm-cfg .fm-rate em{font-style:normal;font-size:11px;color:var(--fg-2);white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis}

#fabmeg .fm-acts{display:grid;grid-template-columns:1fr 1fr 32px;gap:6px;margin-top:10px}
#fabmeg .fm-acts button{height:30px;padding:0 10px;border:0;border-radius:var(--radius);
  font-size:12px;font-weight:500;color:var(--fg-1);background:var(--fill-subdued);
  cursor:pointer;transition:background .15s,color .15s;
  display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis}
#fabmeg .fm-acts button:hover{background:var(--fill-subdued-hover)}
#fabmeg .fm-go{background:var(--accent)!important;color:var(--on-accent)!important;font-weight:600!important}
#fabmeg .fm-go:hover{background:var(--accent-2)!important}
#fabmeg .fm-go:active{background:var(--color-background-fill-accent-primary-press,#33bfff)!important}
#fabmeg .fm-reset{font-size:14px!important;line-height:1;padding:0!important}
#fabmeg .fm-retry[disabled]{opacity:.4;cursor:default}
#fabmeg .fm-retry[disabled]:hover{background:var(--fill-subdued)}

#fabmeg.folded .fm-bd{display:none}
#fabmeg.folded .fm-hd{border-bottom-color:transparent}
`;

  function mount(h) {
    if (!document.getElementById("fabmeg-css")) {
      const s = document.createElement("style");
      s.id = "fabmeg-css";
      s.textContent = CSS;
      document.documentElement.appendChild(s);
    }

    const el = document.createElement("div");
    el.id = "fabmeg";
    el.innerHTML =
      '<div class="fm-hd" id="fm-hd">' +
        '<span class="fm-dot" id="fm-dot"></span>' +
        '<span class="fm-ttl" id="fm-ttl"></span>' +
        '<span class="fm-ver" id="fm-ver"></span>' +
        '<button class="fm-ico" id="fm-fold"></button>' +
        '<button class="fm-ico" id="fm-hide" title="\u9690\u85cf">\u00d7</button>' +
      '</div>' +
      '<div class="fm-bd" id="fm-bd">' +
        '<div class="fm-stats">' +
          '<div class="fm-st own zero" id="fm-card-owned"><b id="fm-owned">0</b><span id="fm-k-owned"></span></div>' +
          '<div class="fm-st scan zero" id="fm-card-scanned"><b id="fm-scanned">0</b><span id="fm-k-scanned"></span></div>' +
          '<div class="fm-st err zero" id="fm-card-failed"><b id="fm-failed">0</b><span id="fm-k-failed"></span></div>' +
        '</div>' +
        '<div class="fm-bar" id="fm-bar"><div class="fm-fill" id="fm-fill"></div></div>' +
        '<div class="fm-ln" id="fm-ln"><span class="fm-s" id="fm-state"></span>' +
          '<span class="fm-r" id="fm-eta"></span></div>' +
        '<div class="fm-msg" id="fm-msg"></div>' +
        '<div class="fm-cfg">' +
          '<label for="fm-scope" id="fm-k-scope"></label>' +
          '<select id="fm-scope">' +
            '<option value="megascans" id="fm-o-mega"></option>' +
            '<option value="allfree" id="fm-o-all"></option>' +
          '</select>' +
          '<label for="fm-rate" id="fm-k-rate"></label>' +
          '<div class="fm-rate"><input id="fm-rate" type="number" min="20" max="100" step="5" />' +
            '<em id="fm-k-unit"></em></div>' +
        '</div>' +
        '<div class="fm-acts">' +
          '<button class="fm-go" id="fm-go"></button>' +
          '<button class="fm-retry" id="fm-retry"></button>' +
          '<button class="fm-reset" id="fm-reset">\u21ba</button>' +
        '</div>' +
      '</div>';
    document.documentElement.appendChild(el);

    const q = (sel) => el.querySelector(sel);
    const n = {
      ttl: q("#fm-ttl"), ver: q("#fm-ver"), dot: q("#fm-dot"), fold: q("#fm-fold"), hide: q("#fm-hide"),
      owned: q("#fm-owned"), scanned: q("#fm-scanned"), failed: q("#fm-failed"),
      kOwned: q("#fm-k-owned"), kScanned: q("#fm-k-scanned"), kFailed: q("#fm-k-failed"),
      ownedCard: q("#fm-card-owned"),
      scannedCard: q("#fm-card-scanned"),
      failedCard: q("#fm-card-failed"),
      bar: q("#fm-bar"),
      ln: q("#fm-ln"),
      fill: q("#fm-fill"), state: q("#fm-state"), eta: q("#fm-eta"), msg: q("#fm-msg"),
      scope: q("#fm-scope"), rate: q("#fm-rate"),
      kScope: q("#fm-k-scope"), kRate: q("#fm-k-rate"), kUnit: q("#fm-k-unit"),
      oMega: q("#fm-o-mega"), oAll: q("#fm-o-all"),
      go: q("#fm-go"), retry: q("#fm-retry"), reset: q("#fm-reset"),
    };

    let running = false;
    let lastVm = null;

    /* ---------- 静态文案（随站点语言变化重刷） ---------- */
    function applyStatic() {
      n.ttl.textContent = t("panelTitle");
      n.ver.textContent = VERSION ? "v" + VERSION : "";
      n.kOwned.textContent = t("owned");
      n.kFailed.textContent = t("failed");
      n.kScanned.textContent = t("scanned");
      n.kScope.textContent = t("scopeLabel");
      n.kRate.textContent = t("rateLabel");
      n.kUnit.textContent = t("rateUnit");
      n.oMega.textContent = t("scopeMegascans", num(23000));
      n.oAll.textContent = t("scopeAllFree", num(47000));
      n.reset.title = t("reset");
      // 悬停提示：写明每个显示数字的来源与口径
      n.ownedCard.title = t("tipSaved");
      n.scannedCard.title = t("tipScanned");
      n.failedCard.title = t("tipFailed");
      n.bar.title = t("tipProgress", num(23000), num(47000));
      n.ln.title = t("tipStatus");
      n.kScope.title = t("tipScope");
      n.scope.title = t("tipScope");
      n.kRate.title = t("tipRate");
      n.rate.title = t("tipRate");
      const folded = el.classList.contains("folded");
      n.fold.textContent = folded ? "+" : "\u2013";
      n.fold.title = folded ? t("expand") : t("collapse");
      n.hide.title = t("hidePanel");
    }

    n.go.onclick = () => (running ? h.onStop() : h.onStart());
    n.retry.onclick = () => { if (!n.retry.disabled) h.onRetry && h.onRetry(); };
    n.reset.onclick = () => { if (confirm(t("resetConfirm"))) h.onReset(); };
    n.scope.onchange = () => h.onScope && h.onScope(n.scope.value);
    n.rate.onchange = () => {
      const v = Math.min(100, Math.max(20, parseInt(n.rate.value, 10) || 85));
      n.rate.value = v;
      h.onRate && h.onRate(v);
    };
    n.rate.addEventListener("input", () => {
      const v = parseInt(n.rate.value, 10);
      if (Number.isFinite(v) && v >= 20 && v <= 100) h.onRate && h.onRate(v);
    });
    n.fold.onclick = () => {
      el.classList.toggle("folded");
      const folded = el.classList.contains("folded");
      n.fold.textContent = folded ? "+" : "\u2013";
      n.fold.title = folded ? t("expand") : t("collapse");
    };
    n.hide.title = t("hidePanel");
    n.hide.onclick = () => { if (h.onHide) h.onHide(); };

    /* ---------- 拖动 ---------- */
    let drag = null;
    q("#fm-hd").addEventListener("mousedown", (e) => {
      if (e.target.closest("button")) return;
      const r = el.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      e.preventDefault();
    });
    window.addEventListener("mousemove", (e) => {
      if (!drag) return;
      el.style.left = Math.max(4, Math.min(window.innerWidth - 60, e.clientX - drag.dx)) + "px";
      el.style.top = Math.max(4, Math.min(window.innerHeight - 40, e.clientY - drag.dy)) + "px";
      el.style.right = "auto";
      el.style.bottom = "auto";
    });
    window.addEventListener("mouseup", () => { drag = null; });

    /* ---------- 动态渲染 ---------- */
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

    function render(vm) {
      lastVm = vm;
      running = !!vm.running;

      n.owned.textContent = num(vm.saved);
      n.scanned.textContent = num(vm.scanned);
      n.failed.textContent = num(vm.failed);
      n.ownedCard.classList.toggle("zero", !vm.saved);
      n.scannedCard.classList.toggle("zero", !vm.scanned);
      n.failedCard.classList.toggle("zero", !vm.failed);

      const target = vm.target || 23000;
      const processed = vm.progress || 0;
      const ratio = target ? processed / target : 0;
      n.fill.style.width = (ratio * 100).toFixed(1) + "%";

      n.dot.className = "fm-dot" + (running ? " on" : vm.error ? " err" : vm.done ? " done" : "");

      const speed = vm.speed || 0;
      const left = Math.max(0, target - processed);
      const eta = speed > 0 ? left / speed : NaN;
      n.eta.textContent = processed
        ? pctText(ratio) + (running && isFinite(eta) && left > 0 ? " \u00b7 " + etaText(eta) : "")
        : "";

      n.state.textContent = running
        ? (speed ? t("stateRunning", num(speed)) : t("statePreparing"))
        : vm.done ? t("stateDone")
        : vm.error ? t("stateError")
        : processed ? t("statePaused")
        : (vm.scanned ? t("stateIdleScanned", num(vm.scanned)) : t("stateIdle"));

      n.go.textContent = running ? t("pause") : (processed && !vm.done ? t("resume") : t("start"));
      const pending = vm.failedPending || 0;
      n.scope.disabled = running;
      n.retry.textContent = pending ? t("retryFailedCount", num(pending)) : t("retryFailed");
      n.retry.disabled = !pending || running;
      n.retry.title = t("retryFailedHint");

      if (document.activeElement !== n.scope) n.scope.value = vm.scope || "megascans";
      if (document.activeElement !== n.rate) n.rate.value = vm.rate;
    }

    applyStatic();

    return {
      el,
      values: () => ({ scope: n.scope.value, rate: parseInt(n.rate.value, 10) || 85 }),
      setStatus(text) { n.msg.textContent = text || ""; },
      statusText() { return n.msg.textContent; },
      setVisible(show) { el.style.display = show ? "" : "none"; },
      relang() { applyStatic(); if (lastVm) render(lastVm); },
      render(vm) {
        if (I18N.sync()) { applyStatic(); }   // 站点语言变了：先刷静态文案
        render(vm);
      },
    };
  }

  window.__fabMegPanel = { mount };
})();
