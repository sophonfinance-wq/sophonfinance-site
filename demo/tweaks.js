/* F1 Finance demos, shared tweaks (loaded first by every demo page).
   1. One tap runs it: after a visitor taps the run button, the confirmation step is accepted for them.
   2. Replays run 5% slower so people can read along: the page clock, timers, animation frames and
      CSS animations all run at 0.95 speed, so everything stays in step.
   Further down: 3. web-demo wording, 4. narration loader, 5. client systems panel,
   6. results stay in view after Skip, close buttons on document close-ups, "Reopen document",
      and Escape closing only the topmost thing. */
(function () {
  var RATE = 0.95;

  // ---- 1. slow the clock evenly -------------------------------------------------------------------
  try {
    var perf = window.performance, realNow = perf.now.bind(perf), p0 = realNow();
    var lastReal = p0, elapsed = 0;
    var scaledNow = function () { var now = realNow(); elapsed += (now - lastReal) * RATE * (window.__ffPlayerRate || 1); lastReal = now; return p0 + elapsed; };
    perf.now = scaledNow;
    var RealDate = Date, d0 = RealDate.now(), dRealNow = RealDate.now;
    window.__ffRealNow = function () { return dRealNow.call(RealDate); }; // wall-clock time for narration timing
    Date.now = function () { return d0 + scaledNow() - p0; };
    var rAF = window.requestAnimationFrame;
    if (rAF) window.requestAnimationFrame = function (cb) { return rAF.call(window, function () { cb(scaledNow()); }); };
    var sT = window.setTimeout, sI = window.setInterval;
    window.setTimeout = function (fn, ms) { var a = [].slice.call(arguments); a[1] = (+ms || 0) / (RATE * (window.__ffPlayerRate || 1)); return sT.apply(window, a); };
    window.setInterval = function (fn, ms) { var a = [].slice.call(arguments); a[1] = (+ms || 0) / (RATE * (window.__ffPlayerRate || 1)); return sI.apply(window, a); };
    var slowAnims = function () {
      if (!document.getAnimations) return;
      document.getAnimations().forEach(function (an) { var rate = RATE * (window.__ffPlayerRate || 1); if (an.playbackRate !== rate) an.playbackRate = rate; });
    };
    sI.call(window, slowAnims, 250);
  } catch (e) { /* never block the demo */ }

  // ---- 2. one tap runs it -------------------------------------------------------------------------
  var armed = 0;
  var css = document.createElement('style');
  css.textContent = 'html.ff-autostart section.dialog, html.ff-autostart .dialog-backdrop, html.ff-autostart [class*="backdrop"]{ opacity:0 !important; pointer-events:none !important; }';
  (document.head || document.documentElement).appendChild(css);
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button.simple-primary, .simple-primary button');
    if (b) { armed = dRealNow(); document.documentElement.classList.add('ff-autostart'); lateNarration(); }
  }, true);
  // A tap that lands before demo/narration.js has loaded (it arrives a moment after the page, with its cue files) must
  // still get the narration: note the tap, and unlock a sound element inside it (iPhone Safari only lets sound start
  // inside a tap) for narration.js to take over when it is ready.
  var lateNarration = function () {
    try {
      window.__ffRunTapAt = dRealNow();
      if (window.__ffNarration || window.__ffAudio) return;
      var a = new Audio();
      a.preload = 'auto';
      a.setAttribute('playsinline', '');
      a.setAttribute('webkit-playsinline', '');
      a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
      var p = a.play(); if (p && p.catch) p.catch(function () { });
      window.__ffAudio = a;
    } catch (e) { /* never block the demo */ }
  };
  var accept = function () {
    if (!armed) return;
    if (dRealNow() - armed > 4000) { armed = 0; document.documentElement.classList.remove('ff-autostart'); return; }
    var dlg = document.querySelector('section.dialog');
    if (!dlg) return;
    var start = [].slice.call(dlg.querySelectorAll('button.is-primary')).filter(function (x) { return /^(Start|Run|Begin|Prepare)/i.test((x.textContent || '').trim()); })[0];
    if (start) {
      armed = 0;
      start.click();
      sT.call(window, function () { document.documentElement.classList.remove('ff-autostart'); }, 400);
    }
  };
  new MutationObserver(accept).observe(document.documentElement, { childList: true, subtree: true });
  // No intro: the run starts straight away.
  var ffIntro = function (then) { then(); };
  // ?autoplay=1 (direct links from the demo hub): press the run button for the visitor once it appears.
  if (/[?&]autoplay=1\b/.test(location.search)) {
    var tries = 0, auto = sI.call(window, function () {
      var b = document.querySelector('button.simple-primary, .simple-primary button');
      if ((b && !b.disabled && b.offsetParent) || ++tries > 80) { clearInterval(auto); if (b && !b.disabled) ffIntro(function () { sT.call(window, function () { b.click(); }, 300); }); }
    }, 250);
  }

  // ---- 3. web-demo polish: replay wording, and hide controls that only work in the desktop machine ----
  var hide = document.createElement('style');
  hide.textContent =
    '.sys-restore, .simple-filing:has(.simple-filing-badge.is-coming), a[href*="/api/hangs/accounting/export/"], .ff-hidden, .magic-edge{ display:none !important; }';
  (document.head || document.documentElement).appendChild(hide);
  var WORDS = [
    [/^Watch the Live (.+)$/, 'Watch the $1'],
    [/^Watch Live (.+)$/, 'Watch the $1'],
    [/^Live Calculations$/, 'Calculations'],
    [/^Live Log$/, 'Run Log'],
    [/^Live status$/i, 'Run status'],
    [/^Live, (\d+) lines?$/, 'Run log, $1 lines'],
    [/^Paused, reconnecting$/, 'Paused'],
    [/^(Demo )?Engine (On|Off)$/, 'Web Demo'],
    [/^Version [\d.]+, port \d+.*$/, 'Plays back one recorded run. Nothing is sent anywhere.'],
    [/^No runs yet\. Press the key to start one\.$/, 'No runs yet.'],
    [/^The engine ends the run and every process it started\..*$/, 'The playback stops here. You can start it again from the beginning.'],
    [/^Engine$/, 'Method']
  ];
  var DEAD = /^(Restore Demo Data|Add Document|Import Invoice|Attach Document)$/;
  var fixNode = function (n) {
    if (n.nodeType === 3) {
      var v = n.nodeValue, t = v.trim(); if (!t || t.length > 200) return;
      for (var i = 0; i < WORDS.length; i++) { if (WORDS[i][0].test(t)) { n.nodeValue = v.replace(t, t.replace(WORDS[i][0], WORDS[i][1])); return; } }
      return;
    }
    if (n.nodeType !== 1) return;
    if ((n.tagName === 'BUTTON' || n.tagName === 'A' || n.tagName === 'LABEL') && DEAD.test((n.textContent || '').trim())) n.classList.add('ff-hidden');
    var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), c;
    while ((c = w.nextNode())) { if (c.nodeType === 3) fixNode(c); else if ((c.tagName === 'BUTTON' || c.tagName === 'A' || c.tagName === 'LABEL') && DEAD.test((c.textContent || '').trim())) c.classList.add('ff-hidden'); }
  };
  var pending = [], queued = false;
  var flush = function () { queued = false; var list = pending; pending = []; for (var i = 0; i < list.length; i++) fixNode(list[i]); };
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      if (m.type === 'characterData') pending.push(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) pending.push(m.addedNodes[j]);
    }
    if (!queued) { queued = true; sT.call(window, flush, 30); }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.addEventListener('DOMContentLoaded', function () { fixNode(document.body); });
})();

// ---- 4. spoken narration with captions (demo/narration.js; plays only where demo/narration/<id>/cues.json exists) ----
(function () {
  var load = function () {
    try {
      if (document.querySelector('script[data-ff-narration]')) return;
      var s = document.createElement('script');
      s.src = '../narration.js?v=20261212-qa2';
      s.async = true;
      s.setAttribute('data-ff-narration', '');
      (document.head || document.documentElement).appendChild(s);
    } catch (e) { /* never block the demo */ }
  };
  // load it now, alongside the demo itself, not after it: a visitor who taps the run button the moment it shows
  // should not have to wait for the narration to arrive (narration.js waits for the page body where it needs it)
  load();
})();

// ---- 5. client systems: the system buttons open the shared systems app (demo/systems/) in a panel over the replay.
//         The replay keeps playing underneath; nothing here touches its clock or its state. ----
(function () {
  try {
    var m = /\/demo\/([a-z0-9-]+)\/(index\.html)?$/i.exec(location.pathname);
    if (!m || m[1] === 'systems') return;
    var DEMO = m[1];
    var APP = { ledgerwyn: 'ledgerwyn', charterfold: 'charterfold', vellumrow: 'vellumrow', quillpost: 'quillpost', taxrules: 'taxrules', confirmations: 'charterfold', accounting: 'ledgerwyn', records: 'charterfold', invoices: 'vellumrow', email: 'quillpost' };
    var ready = false, ov = null, frame = null, lastFocus = null;
    var css = document.createElement('style');
    css.textContent =
      '.ffs-ov{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(6,24,28,.58);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}' +
      '.ffs-ov[hidden]{display:none}' +
      '.ffs-panel{width:min(1280px,100%);height:min(920px,100%);display:flex;flex-direction:column;background:#f3f6f8;border-radius:16px;overflow:hidden;box-shadow:0 30px 80px -20px rgba(0,0,0,.55)}' +
      '.ffs-head{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 14px;padding-top:calc(6px + env(safe-area-inset-top));background:#082d33;color:#cfe9e5;font:600 13px/1.2 "Segoe UI",-apple-system,BlinkMacSystemFont,system-ui,sans-serif}' +
      '.ffs-head span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.ffs-head a,.ffs-head button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 12px;border-radius:9px;border:1px solid rgba(95,208,195,.35);background:transparent;color:#fff;font:inherit;text-decoration:none;cursor:pointer}' +
      '.ffs-head a:hover,.ffs-head button:hover{background:rgba(95,208,195,.15)}' +
      '.ffs-head button.ffs-x{width:40px;padding:0;font-size:22px;line-height:1}' +
      '.ffs-panel iframe{flex:1;width:100%;border:0;background:#f3f6f8}' +
      '.ff-sys-open{display:inline-flex !important;align-items:center;gap:6px}' +
      '.ff-sys-open svg{width:16px;height:16px;flex:none}' +
      'html.ffs-lock,html.ffs-lock body{overflow:hidden !important}' +
      '@media (max-width:640px){.ffs-ov{padding:0}.ffs-panel{width:100%;height:100%;border-radius:0}.ffs-head .ffs-new{display:none}.ff-sys-open .ffs-word{display:none}}' +
      '@media (max-width:440px){.ff-sys-hdr>span{display:none}.ff-sys-hdr{min-width:40px;justify-content:center}}' +
      /* while the narration caption bar is docked at the bottom, the panel stops above it so the captions stay readable */
      'html.ffn-bar .ffs-ov{bottom:var(--ffn-res,0px)}';
    (document.head || document.documentElement).appendChild(css);

    var url = function (app, extra) { return '../systems/?d=' + encodeURIComponent(DEMO) + '&app=' + encodeURIComponent(app) + (extra || ''); };
    var close = function () {
      if (!ov || ov.hidden) return;
      ov.hidden = true;
      document.documentElement.classList.remove('ffs-lock');
      if (frame) frame.src = 'about:blank';
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    };
    var open = function (app, extra) {
      lastFocus = document.activeElement;
      if (!ov) {
        ov = document.createElement('div');
        ov.className = 'ffs-ov';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.setAttribute('aria-label', 'F1 Finance client systems');
        ov.innerHTML = '<div class="ffs-panel"><div class="ffs-head"><span>F1 Finance · Client systems</span><a class="ffs-new" target="_blank" rel="noopener">Open in a new tab</a><button type="button" class="ffs-x" aria-label="Close the client systems">×</button></div><iframe title="F1 Finance client systems"></iframe></div>';
        frame = ov.querySelector('iframe');
        ov.querySelector('.ffs-x').addEventListener('click', close);
        ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
        document.body.appendChild(ov);
      }
      var u = url(app, extra);
      frame.src = u;
      ov.querySelector('.ffs-new').href = u;
      ov.hidden = false;
      document.documentElement.classList.add('ffs-lock');
      setTimeout(function () { var x = ov.querySelector('.ffs-x'); if (x) x.focus(); }, 30);
    };
    // Escape is handled in section 6 (it closes only the topmost thing on screen)
    window.__ffSystems = { isOpen: function () { return !!(ov && !ov.hidden); }, close: close, open: function (app, extra) { open(app, extra); }, ready: function () { return ready; } };
    window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.ffSystems === 'close') close(); });

    // the file a dead download link belongs to, so the document opens in the cabinet instead
    var fileNear = function (a) {
      for (var el = a; el && el !== document.body; el = el.parentElement) {
        var t = (el.textContent || '').slice(0, 2000);
        var mm = /([^\/\\\n]+?\.(pdf|xlsx|xls|docx|doc|eml|csv))\b/i.exec(t);
        if (mm) return mm[1].replace(/^.*?(\d{2} [A-Z][^\/]*\/)?/, '').trim();
      }
      return '';
    };

    document.addEventListener('click', function (e) {
      if (!ready || !e.target || !e.target.closest) return;
      var btn = e.target.closest('.app-button[data-app], .ff-sys-open');
      var link = btn ? null : e.target.closest('a[href]');
      var app = null, extra = '';
      if (btn) app = btn.classList.contains('ff-sys-open') ? 'ledgerwyn' : APP[btn.getAttribute('data-app')];
      else if (link) {
        var h = link.getAttribute('href') || '';
        var sm = /systems\.html\?(?:[^#]*&)?(?:system|s)=([a-z]+)/i.exec(h) || /^(?:https?:\/\/(?:localhost|127\.0\.0\.1)[^\/]*)?\/systems\/([a-z]+)/i.exec(h);
        if (sm) app = APP[sm[1].toLowerCase()];
        else if (/unavailable\.html$/i.test(h)) { app = 'charterfold'; var f = fileNear(link); extra = f ? '&file=' + encodeURIComponent(f) : ''; }
      }
      if (!app) return;
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      open(app, extra);
    }, true);

    // a "Client Systems" entry in the header, so demos without system buttons reach the systems too
    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
    var entry = function (cls, extra) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = cls + ' ff-sys-open ' + extra;
      b.title = 'The client’s ledger, records, invoices, mail and rule checks. The replay keeps playing.';
      b.setAttribute('aria-label', 'Client systems');
      b.innerHTML = ICON + '<span><span class="ffs-word">Client </span>Systems</span>';
      return b;
    };
    var placeEntry = function () {
      if (!ready) return;
      // on the start page, next to History
      if (!document.querySelector('.ff-sys-hdr')) {
        var hist = [].slice.call(document.querySelectorAll('button.simple-nav-link, a.simple-nav-link')).filter(function (x) { return /^History$/i.test((x.textContent || '').trim()); })[0];
        if (hist && hist.parentNode) hist.parentNode.insertBefore(entry(hist.className, 'ff-sys-hdr'), hist);
      }
      // while a replay plays, in its controls (the run covers the header)
      var ctl = document.querySelector('.property-play-controls');
      if (ctl && !ctl.querySelector('.ff-sys-run')) {
        var ref = [].slice.call(ctl.querySelectorAll('button')).filter(function (x) { return /^Details$/i.test((x.textContent || '').trim()); })[0];
        var nb = entry(ref ? ref.className : 'button is-quiet', 'ff-sys-run');
        if (ref && ref.nextSibling) ctl.insertBefore(nb, ref.nextSibling); else ctl.appendChild(nb);
      }
    };
    var waiting = false;
    new MutationObserver(function () { if (waiting) return; waiting = true; setTimeout(function () { waiting = false; placeEntry(); }, 150); }).observe(document.documentElement, { childList: true, subtree: true });

    // take over only when this demo's systems dataset exists
    var x = new XMLHttpRequest();
    x.open('HEAD', 'systems.json', true);
    x.onload = function () { if (x.status >= 200 && x.status < 300) { ready = true; placeEntry(); } };
    x.send();
  } catch (e) { /* never block the demo */ }
})();

// ---- 6. results stay in view, and every document close-up can be closed.
//      * Each document close-up (the bundle's .flight-card inside .flight-layer) gets a visible close button.
//      * "Skip to Results" (and the results screen itself) sends the close-ups away (html.ff-past hides
//        .flight-layer), so the calculations panel is never covered. The replay's own timing is untouched:
//        the close-up animations keep running unseen and end on their own.
//      * The close-up that was on screen can be reopened: a "Reopen document" button joins the replay
//        controls and opens a copy of it in a small viewer with a close button (and a link to the same file
//        in the client systems when the demo has them).
//      * Escape closes only the topmost thing: the viewer, then the client systems, then a close-up, then a
//        dialog stacked over the replay. It never closes the replay or its results. ----
(function () {
  try {
    var de = document.documentElement;
    var past = false, awaitRun = false, last = null, dismissed = null, viewer = null, chip = null, btnX = null, loopOn = false, lastFocus = null;
    var css = document.createElement('style');
    css.textContent =
      'html.ff-past .flight-layer:not(.ffv-layer),.flight-layer.ff-dismissed{visibility:hidden !important;opacity:0 !important;pointer-events:none !important}' +
      '.ffv-x{position:fixed;z-index:4700;display:none;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;border-radius:999px;background:rgba(255,255,255,.96);color:#14303a;cursor:pointer;' +
      'box-shadow:0 8px 22px -8px rgba(16,28,64,.55),0 0 0 1px rgba(16,28,64,.12);touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
      '.ffv-x.is-on{display:inline-flex}.ffv-x:hover{background:#fff;box-shadow:0 10px 26px -8px rgba(16,28,64,.6),0 0 0 1px rgba(16,28,64,.2)}' +
      '.ffv-x:focus-visible,.ffv-head button:focus-visible{outline:2px solid #5fd4c4;outline-offset:2px}.ffv-x svg{width:18px;height:18px}' +
      '.ff-doc-reopen{display:inline-flex !important;align-items:center;gap:6px}.ff-doc-reopen svg{width:16px;height:16px;flex:none}' +
      '.ffv-m{display:none}' +
      /* phones: the results controls (Replay, Details, Systems, Document) stay on one row */
      '@media (max-width:700px){.property-play-controls:has(> .ff-doc-reopen):not(:has(> .ff-live-run))>.button{flex-basis:calc(25% - 6px)}}' +
      '.ffv-ov{position:fixed;inset:0;z-index:2147483500;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(6,24,28,.58);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}' +
      'html.ffn-bar .ffv-ov,html.ffn-bar .ffl-root{bottom:var(--ffn-res,0px)}.ffv-ov[hidden]{display:none}' +
      '.ffv-panel{width:min(1000px,100%);max-height:100%;display:flex;flex-direction:column;background:#f3f6f8;border-radius:16px;overflow:hidden;box-shadow:0 30px 80px -20px rgba(0,0,0,.55)}' +
      '.ffv-head{flex:none;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 14px;padding-top:calc(6px + env(safe-area-inset-top));background:#082d33;color:#cfe9e5;font:600 13px/1.2 "Segoe UI",-apple-system,BlinkMacSystemFont,system-ui,sans-serif}' +
      '.ffv-head>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.ffv-head button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 12px;border-radius:9px;border:1px solid rgba(95,208,195,.35);background:transparent;color:#fff;font:inherit;cursor:pointer}' +
      '.ffv-head button[hidden]{display:none}.ffv-head button svg{width:16px;height:16px;flex:none}' +
      '.ffv-head button:hover{background:rgba(95,208,195,.15)}.ffv-head button.ffv-close{width:40px;padding:0;font-size:22px;line-height:1}' +
      '.ffv-body{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:14px}' +
      '.ffv-layer{position:static !important;inset:auto !important;z-index:auto !important;display:block !important;overflow:visible !important;pointer-events:auto !important;visibility:visible !important;opacity:1 !important}' +
      '.ffv-layer .flight-veil,.ffv-layer .flight-sheen{display:none !important}' +
      '.ffv-layer .flight-card{position:relative !important;left:auto !important;top:auto !important;transform:none !important;opacity:1 !important;width:100% !important;height:auto !important;max-width:none !important;max-height:none !important;margin:0 !important;contain:none !important;box-shadow:0 2px 12px rgba(16,28,64,.12),0 0 0 1px rgba(16,28,64,.08) !important}' +
      '.ffv-layer .flight-sheet{overflow:auto !important;flex:none !important}' +
      '.ffv-layer .flight-page{position:relative !important;inset:auto !important;transform:none !important}' +
      '.ffv-layer .flight-excel table{width:max-content !important;min-width:100%;table-layout:auto !important}' +
      '.ffv-layer .flight-excel th,.ffv-layer .flight-excel td{white-space:nowrap !important;overflow:visible !important;max-width:none !important}' +
      '.ffv-layer *{animation:none !important;transition:none !important}' +
      '@media (max-width:640px){.ffv-ov{padding:0}.ffv-panel{width:100%;height:100%;border-radius:0}.ffv-body{padding:8px}.ffv-w{display:none}.ffv-m{display:inline}}';
    (document.head || document.documentElement).appendChild(css);

    var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    var DOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>';
    var label = function (b) { return ((b.getAttribute('aria-label') || b.textContent || '') + '').replace(/\s+/g, ' ').trim(); };
    var shown = function (el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
    var pres = function () { return document.querySelector('section.dialog.is-presentation'); };
    var stop = function (e) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); };
    var ACT_PLAY = '[data-action="playback-pause"],[data-action="playback-play"],[data-action="playback-skip"],[data-action="pause-run"],[data-action="resume-run"],[data-action="skip-to-results"]';
    var playing = function (d) {
      if (d.querySelector(ACT_PLAY)) return true;
      var bs = d.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) if (/^(Pause|Resume|Skip to (the End|Results))$/i.test(label(bs[i])) && shown(bs[i])) return true;
      return false;
    };
    var resultsUp = function (d) {
      if (!d || playing(d)) return false;
      if (d.querySelector('[data-action="review"],[data-action="evidence"]')) return true;
      var bs = d.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) if (/^(Review Figures|Replay)/i.test(label(bs[i])) && shown(bs[i])) return true;
      return false;
    };
    var docTitle = function (card) {
      var t = card && card.querySelector('.flight-label-text');
      var kind = t && t.querySelector('span') ? t.querySelector('span').textContent.trim() : '';
      var name = t && t.querySelector('strong') ? t.querySelector('strong').textContent.trim() : (t ? t.textContent.trim() : '');
      return { kind: kind, name: name || 'Document' };
    };
    var liveCard = function () {
      var cs = document.querySelectorAll('.flight-layer:not(.ffv-layer):not(.ff-dismissed) .flight-card');
      return cs.length ? cs[cs.length - 1] : null;
    };

    // ---- the close button on a document close-up ----
    var hideCard = function (card) {
      if (!card) return;
      dismissed = card;
      var layer = card.closest('.flight-layer');
      if (layer) layer.classList.add('ff-dismissed');
      if (btnX) btnX.classList.remove('is-on');
    };
    var track = function () {
      var card = past ? null : liveCard(), on = false;
      if (card) {
        var r = card.getBoundingClientRect(), op = 1;
        try { op = +getComputedStyle(card).opacity; } catch (e) { }
        if (r.width > 160 && r.height > 120 && op > 0.6 && r.top < innerHeight - 60) {
          if (!btnX) {
            btnX = document.createElement('button');
            btnX.type = 'button';
            btnX.className = 'ffv-x';
            btnX.setAttribute('aria-label', 'Close this document. The replay keeps playing.');
            btnX.title = 'Close this document';
            btnX.innerHTML = X;
            btnX.addEventListener('click', function (e) { stop(e); hideCard(liveCard()); });
            document.body.appendChild(btnX);
          }
          btnX.style.top = Math.max(8, r.top + 10) + 'px';
          btnX.style.left = Math.min(innerWidth - 48, r.right - 50) + 'px';
          on = true;
        }
      }
      if (btnX) btnX.classList.toggle('is-on', on);
      if (card) requestAnimationFrame(track); else loopOn = false;
    };
    var watchCard = function (card) {
      if (!card) return;
      var layer = card.closest('.flight-layer');
      if (layer && layer.classList.contains('ff-dismissed') && card !== dismissed) layer.classList.remove('ff-dismissed');
      if (!past) last = card; // after Skip the one that was on screen stays the one to reopen
      if (!loopOn) { loopOn = true; requestAnimationFrame(track); }
    };
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var a = ms[i].addedNodes;
        for (var j = 0; j < a.length; j++) {
          var n = a[j]; if (n.nodeType !== 1 || (n.closest && n.closest('.ffv-layer'))) continue;
          var c = n.classList && n.classList.contains('flight-card') ? n : (n.querySelector ? n.querySelector('.flight-card') : null);
          if (c) watchCard(c);
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });

    // ---- the viewer for the last close-up ----
    var closeViewer = function () {
      if (!viewer || viewer.hidden) return;
      viewer.hidden = true;
      viewer.querySelector('.ffv-body').innerHTML = '';
      if (lastFocus && lastFocus.focus && lastFocus.isConnected) { try { lastFocus.focus(); } catch (e) { } }
    };
    var openViewer = function () {
      if (!last) return;
      lastFocus = document.activeElement;
      var t = docTitle(last);
      if (!viewer) {
        viewer = document.createElement('div');
        viewer.className = 'ffv-ov';
        viewer.hidden = true;
        viewer.setAttribute('role', 'dialog');
        viewer.setAttribute('aria-modal', 'true');
        viewer.innerHTML = '<div class="ffv-panel"><div class="ffv-head"><span></span><button type="button" class="ffv-sys" hidden>' + DOC + '<span class="ffv-w">Open in client files</span><span class="ffv-m">Files</span></button><button type="button" class="ffv-close" aria-label="Close the document">×</button></div><div class="ffv-body"></div></div>';
        viewer.querySelector('.ffv-close').addEventListener('click', closeViewer);
        viewer.addEventListener('click', function (e) { if (e.target === viewer) closeViewer(); });
        viewer.querySelector('.ffv-sys').addEventListener('click', function () {
          var nm = viewer.getAttribute('data-name') || '';
          closeViewer();
          if (window.__ffSystems) window.__ffSystems.open('charterfold', '&file=' + encodeURIComponent(nm));
        });
        document.body.appendChild(viewer);
      }
      viewer.setAttribute('aria-label', t.name);
      viewer.setAttribute('data-name', t.name);
      viewer.querySelector('.ffv-head > span').textContent = (t.kind ? t.kind + ' · ' : '') + t.name;
      viewer.querySelector('.ffv-sys').hidden = !(window.__ffSystems && window.__ffSystems.ready());
      var layer = document.createElement('div');
      layer.className = 'flight-layer ffv-layer';
      var copy = last.cloneNode(true);
      copy.removeAttribute('style');
      [].slice.call(copy.querySelectorAll('.flight-sheet, .flight-page')).forEach(function (n) { n.removeAttribute('style'); });
      layer.appendChild(copy);
      var body = viewer.querySelector('.ffv-body');
      body.innerHTML = '';
      body.appendChild(layer);
      viewer.hidden = false;
      setTimeout(function () { var x = viewer.querySelector('.ffv-close'); if (x) x.focus(); }, 30);
    };

    // ---- "Reopen document" in the replay controls ----
    var placeChip = function () {
      var d = past && last ? pres() : null, ctl = d ? d.querySelector('.property-play-controls') : null;
      // it lives in the replay controls; views without them (the figures review) simply do not show it
      if (!ctl) { if (chip) { chip.remove(); chip = null; } return; }
      if (chip && chip.isConnected && chip.parentNode === ctl) return;
      if (chip) chip.remove();
      var ref = [].slice.call(ctl.querySelectorAll('button')).filter(function (x) { return /^Details$/i.test(label(x)); })[0];
      chip = document.createElement('button');
      chip.type = 'button';
      chip.className = (ref ? ref.className : 'button is-quiet') + ' ff-doc-reopen';
      var t = docTitle(last);
      chip.title = 'Reopen ' + t.name;
      chip.setAttribute('aria-label', 'Reopen the document ' + t.name);
      chip.innerHTML = DOC + '<span class="ffv-w">Reopen document</span><span class="ffv-m">Document</span>';
      chip.addEventListener('click', function (e) { e.stopPropagation(); openViewer(); });
      ctl.appendChild(chip);
    };
    var setPast = function (v) {
      if (v === past) { placeChip(); return; }
      past = v;
      de.classList.toggle('ff-past', v);
      if (v) { if (btnX) btnX.classList.remove('is-on'); }
      else { last = null; closeViewer(); }
      placeChip();
    };

    // the visitor's taps: Skip sends the close-ups away; a new run or Replay brings them back
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('button');
      if (!b || b.closest('.ffv-ov, .ffs-ov') || b.classList.contains('ff-doc-reopen') || b.classList.contains('ffv-x')) return;
      var act = b.getAttribute('data-action') || '', lb = label(b);
      if (/^(playback-skip|skip-to-results|replay-to-results)$/.test(act) || /^Skip to (the End|Results)/i.test(lb)) { setPast(true); return; }
      if ((b.matches('button.simple-primary, .simple-primary button') && !pres()) || /^(run-again|replay)$/.test(act) || (/^(Replay|Run Again)/i.test(lb) && pres())) { setPast(false); awaitRun = true; }
    }, true);
    // the results screen came up (or the replay window closed)
    setInterval(function () {
      try {
        var d = pres();
        if (!d) { if (past) setPast(false); awaitRun = false; if (viewer && !viewer.hidden && !document.querySelector('section.dialog')) closeViewer(); return; }
        if (awaitRun) { if (playing(d)) awaitRun = false; else return; }
        if (!past && resultsUp(d)) setPast(true); else if (past) placeChip();
      } catch (x) { }
    }, 300);

    // ---- Escape: only the topmost thing ----
    window.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      try {
        if (window.__ffSystems && window.__ffSystems.isOpen()) { stop(e); window.__ffSystems.close(); return; }
        if (window.__ffLive && window.__ffLive.isOpen()) { stop(e); window.__ffLive.close(); return; }
        if (viewer && !viewer.hidden) { stop(e); closeViewer(); return; }
        var card = past ? null : liveCard(), cop = 0;
        try { cop = card ? +getComputedStyle(card).opacity : 0; } catch (x) { }
        if (card && shown(card) && cop > 0.3) { stop(e); hideCard(card); return; }
        var ds = [].slice.call(document.querySelectorAll('section.dialog')).filter(shown);
        if (!ds.length) return;
        var top = ds[ds.length - 1];
        if (!top.classList.contains('is-presentation')) {
          if (ds.length < 2) return; // a single ordinary dialog closes as before
          stop(e);
          var c = top.querySelector('.dialog-close') || top.querySelector('.dialog-actions .is-quiet:not(:disabled)');
          if (c) c.click();
          return;
        }
        // the replay or its results is topmost: Escape folds an open menu inside it, or steps back from a view
        // opened inside it (the recorded steps, the figures review), and never closes the window
        stop(e);
        var open = [].slice.call(top.querySelectorAll('[aria-expanded="true"]')).filter(shown);
        if (open.length) { open[open.length - 1].click(); return; }
        var back = [].slice.call(top.querySelectorAll('button')).filter(function (b) { return shown(b) && /^(Back to Presentation|Back to Processing View)$/i.test(label(b)); })[0];
        if (back) back.click();
      } catch (x) { }
    }, true);
  } catch (e) { /* never block the demo */ }
})();

// ---- 7. "Try your own numbers" (demo/live/, by agent LIVE): the loader adds its buttons and panel on the demos it
//         supports and does nothing elsewhere. Escape closes its panel through window.__ffLive (section 6). ----
(function(){try{var s=document.createElement('script');s.src='../live/loader.js';s.async=true;(document.head||document.documentElement).appendChild(s);}catch(e){}})();

// ---- 8. never show a broken image or film (retry once, then a clean fallback) ----
(function () {
  var LOGO = /HANGS-Construction-(color|reverse)\.svg/i;
  var css = document.createElement('style');
  css.textContent = '.ff-logo-text{display:inline-flex;align-items:center;font:700 15px/1 system-ui,sans-serif;letter-spacing:.04em;color:currentColor;white-space:nowrap}';
  (document.head || document.documentElement).appendChild(css);
  document.addEventListener('error', function (e) {
    var el = e.target; if (!el || !el.tagName) return;
    var tag = el.tagName;
    if (tag === 'IMG') {
      var src = el.getAttribute('src') || '';
      if (!el.getAttribute('data-ff-retry') && src && src.indexOf('data:') !== 0) {
        el.setAttribute('data-ff-retry', '1');
        el.src = src.split('?')[0] + '?r=' + Date.now();
        return;
      }
      if (LOGO.test(src)) {
        var span = document.createElement('span'); span.className = 'ff-logo-text ' + (el.className || '');
        span.textContent = 'HANGS Construction'; span.style.height = (el.height || 28) + 'px';
        el.replaceWith(span); return;
      }
      if (!el.getAttribute('alt')) { el.hidden = true; return; }
      var t = document.createElement('span'); t.textContent = el.getAttribute('alt'); t.className = el.className; el.replaceWith(t);
    } else if (tag === 'VIDEO' || tag === 'SOURCE') {
      var v = tag === 'VIDEO' ? el : el.parentElement; if (!v) return;
      // keep the poster frame; drop the film so no broken player shows
      try { v.removeAttribute('src'); [].slice.call(v.querySelectorAll('source')).forEach(function (s) { s.remove(); }); v.load(); } catch (x) {}
      if (!v.getAttribute('poster')) v.style.visibility = 'hidden';
    }
  }, true);
})();

// Preload the recorded document page images (PDF pages) so a document close-up never opens blank.
(function () {
  try {
    if (!/\/demo\/[^/]+\/(index\.html)?$/.test(location.pathname)) return;
    // Accounting recordings use routes.json; only tax/audit recordings have this image manifest.
    if (!/^\/demo\/(?:tax-[^/]+|audit(?:-[^/]+)?)\//.test(location.pathname)) return;
    fetch('data/manifest.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (m) {
      Object.keys(m).forEach(function (k) { var v = m[k]; if (v && typeof v.f === 'string' && v.f.indexOf('img/') === 0) { var i = new Image(); i.decoding = 'async'; i.src = 'data/' + v.f; } });
    }).catch(function () {});
  } catch (e) { /* never block the demo */ }
})();

// Document close-ups: when a document flies up, show it twice as large (as far as the screen allows) and hold the
// replay for 5 seconds. "Pause to inspect" (or scrolling the document) keeps it up; "Continue" sends the run on.
// The voice keeps speaking during the hold.
(function () {
  try {
    if (!/\/demo\/[^/]+\/(index\.html)?$/.test(location.pathname)) return;
    var HOLD = 5000, holding = null;
    var css = document.createElement('style');
    css.textContent =
      '.ff-zoom-veil{position:fixed;inset:0;z-index:2147483000;background:rgba(14,22,34,.38);opacity:0;transition:opacity .35s;pointer-events:none}' +
      '.ff-zoom-veil.on{opacity:1}' +
      '.ff-zoom{position:fixed;z-index:2147483001;margin:0;transform-origin:0 0;transition:transform .55s cubic-bezier(.2,.9,.25,1),opacity .45s;background:#fff;box-shadow:0 40px 90px -30px rgba(10,20,40,.55);overflow:hidden}' +
      '.ff-zoom .flight-sheet{overflow:auto!important;overscroll-behavior:contain;pointer-events:auto!important;touch-action:pan-x pan-y;-webkit-overflow-scrolling:touch}' +
      '.ff-zoom .flight-page{right:auto!important;min-width:100%;width:max-content}' +
      '.ff-zoom .flight-excel table{width:max-content!important;min-width:100%}' +
      '.ff-zoom .flight-excel th,.ff-zoom .flight-excel td{max-width:none!important;text-overflow:clip!important}' +
      '.ff-zoom-ctl{position:fixed;z-index:2147483002;display:flex;align-items:center;gap:12px;opacity:0;transition:opacity .3s .3s}' +
      '.ff-zoom-ctl.on{opacity:1}' +
      '.ff-zoom-ctl button{font:600 15px/1 system-ui,"Segoe UI",sans-serif;padding:11px 18px;border-radius:999px;border:0;cursor:pointer;background:#fff;color:#0c3b43;box-shadow:0 6px 18px -8px rgba(0,0,0,.45)}' +
      '.ff-zoom-ctl button.go{background:linear-gradient(90deg,#0e9384,#0b8fb0);color:#fff}' +
      '.ff-zoom-ctl .ff-bar{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.35);overflow:hidden}' +
      '.ff-zoom-ctl .ff-bar i{display:block;height:100%;background:#5fd0c3;transform-origin:0 50%}' +
      '.ff-zoom-ctl small{color:#fff;font:500 13px system-ui,sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.4)}' +
      'body.ff-holding .flight-layer{visibility:hidden!important}' +
      '@media (max-width:640px){.ff-zoom-ctl{flex-wrap:wrap;gap:8px 10px}.ff-zoom-ctl small{width:100%}}';
    document.head.appendChild(css);
    var btn = function () { return document.querySelector('[data-action="playback-pause"],[data-action="pause-run"],[data-action="playback-play"],[data-action="resume-run"]'); };
    var isPaused = function () { var b = btn(); return !!(b && /^(Play|Resume|Continue)/i.test((b.textContent || '').trim())); };
    function end(resume) {
      var h = holding; if (!h) return; holding = null; clearTimeout(h.t);
      h.card.style.transform = h.from; h.card.style.opacity = '0'; h.card.style.pointerEvents = 'none'; h.veil.classList.remove('on'); h.ctl.remove();
      setTimeout(function () { h.card.remove(); h.veil.remove(); }, 500);
      document.body.classList.remove('ff-holding');
      if (resume && isPaused()) { var b = btn(); if (b) b.click(); }
      setTimeout(function () { window.__ffHold = false; }, 400);
    }
    function inspect() {
      var h = holding; if (!h || h.held) return; h.held = true; clearTimeout(h.t);
      var i = h.ctl.querySelector('.ff-bar i'); i.style.transform = getComputedStyle(i).transform; i.style.transition = 'none';
      var b = h.ctl.querySelector('button'); b.textContent = 'Continue \u25B6'; b.className = 'go';
      h.ctl.querySelector('small').textContent = 'Paused \u00B7 scroll the document, then continue';
    }
    function hold(card) {
      if (holding || isPaused() || !card.isConnected) return;
      var r = card.getBoundingClientRect(); if (r.width < 60) return;
      var w = card.offsetWidth || r.width, h0 = card.offsetHeight || r.height, s0 = r.width / w;
      // on a phone, leave room for the buttons and the caption bar under the document
      var dock = document.querySelector('.ffn-dock'), room = innerHeight - 70 - (innerWidth <= 640 && dock ? dock.offsetHeight : 0);
      var k = Math.min(2, (innerWidth * 0.94) / w, (innerWidth <= 640 ? room - 16 : innerHeight * 0.78) / h0); if (k < 1.05) k = Math.min(1.05, k);
      // the copy sits in a plain fixed frame, so none of the replay's own positioning can move it
      var inner = card.cloneNode(true);
      ['position', 'left', 'top', 'right', 'bottom', 'margin', 'transform', 'translate', 'scale', 'rotate', 'animation', 'transition', 'box-shadow'].forEach(function (p) { inner.style.setProperty(p, p === 'position' ? 'relative' : p === 'margin' ? '0' : p === 'left' || p === 'top' ? '0' : p === 'right' || p === 'bottom' ? 'auto' : 'none', 'important'); });
      inner.style.setProperty('opacity', '1', 'important'); inner.style.setProperty('width', w + 'px', 'important'); inner.style.setProperty('height', h0 + 'px', 'important');
      var frame = document.createElement('div'); frame.className = 'ff-zoom'; frame.appendChild(inner);
      frame.style.cssText = 'left:0;top:0;width:' + w + 'px;height:' + h0 + 'px;border-radius:14px;transform:translate(' + r.left + 'px,' + r.top + 'px) scale(' + s0 + ')';
      var veil = document.createElement('div'); veil.className = 'ff-zoom-veil';
      document.body.appendChild(veil); document.body.appendChild(frame);
      var fh = h0;
      var tx = (innerWidth - w * k) / 2, ty = innerWidth <= 640 ? Math.max(8, (room - fh * k) / 2) : Math.max(8, (innerHeight - fh * k) / 2 - 26);
      var ctl = document.createElement('div'); ctl.className = 'ff-zoom-ctl';
      ctl.style.cssText = 'left:' + tx + 'px;top:' + (ty + fh * k + 12) + 'px;width:' + (w * k) + 'px';
      ctl.innerHTML = '<button type="button">\u275A\u275A Pause to inspect</button><div class="ff-bar"><i></i></div><small>Continues in 5 seconds</small>';
      document.body.appendChild(ctl);
      window.__ffHold = true;
      var b = btn(); if (b && !isPaused()) b.click();
      document.body.classList.add('ff-holding');
      ctl.querySelector('button').addEventListener('click', function () { if (holding && holding.held) end(true); else inspect(); });
      ['wheel', 'touchmove'].forEach(function (ev) { frame.addEventListener(ev, inspect, {passive: true}); });
      var bar = ctl.querySelector('.ff-bar i');
      frame.getBoundingClientRect(); // commit the start position, then grow (a timer, since phones can hold back animation frames)
      setTimeout(function () {
        veil.classList.add('on'); ctl.classList.add('on');
        frame.style.height = fh + 'px'; frame.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')';
        bar.style.transition = 'transform ' + HOLD + 'ms linear'; bar.style.transform = 'scaleX(0)';
      }, 30);
      holding = {card: frame, veil: veil, ctl: ctl, held: false, from: 'translate(' + r.left + 'px,' + r.top + 'px) scale(' + s0 + ')', t: setTimeout(function () { end(true); }, HOLD + 550)};
    }
    document.addEventListener('ff:closeup-end', function (e) { end(!!e.detail); });
    // the replay's own Skip, Next, Stop, Pause or Resume ends the close-up at once
    document.addEventListener('click', function (e) {
      if (!holding || !e.isTrusted) return;
      var b = e.target && e.target.closest && e.target.closest('[data-action]'); if (!b) return;
      var a = b.getAttribute('data-action') || '';
      if (/^(playback-skip|skip-to-results|stop|confirm-stop|playback-next|next-document)$/.test(a)) { var wasPaused = isPaused(); end(false); if ((a === 'playback-next' || a === 'next-document') && wasPaused) { var p = btn(); if (p) p.click(); } }
      else if (/^(playback-pause|pause-run|playback-play|resume-run)$/.test(a)) end(false);
    }, true);
    new MutationObserver(function (ms) {
      if (holding) return;
      for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
        var n = ms[i].addedNodes[j]; if (n.nodeType !== 1) continue;
        var c = n.matches('.flight-card') ? n : (n.querySelector && n.querySelector('.flight-card'));
        if (c) { (function (c) { setTimeout(function () { hold(c); }, 380); })(c); return; }
      }
    }).observe(document.documentElement, {childList: true, subtree: true});
  } catch (e) { /* never block the demo */ }
})();

// Studio bar: the replay's own Pause / Next / Skip / Slower buttons become one slim video-player row
// (play · next · sound · timeline · speed · skip), pinned just above the caption bar. The row proxies clicks
// to the replay's buttons, so the replay keeps all its own logic.
(function () {
  try {
    if (!/\/demo\/[^/]+\/(index\.html)?$/.test(location.pathname)) return;
    var sv = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
    var I = {
      pause: sv('<rect x="6" y="4.5" width="4" height="15" rx="1.3"/><rect x="14" y="4.5" width="4" height="15" rx="1.3"/>'),
      play: sv('<path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.6-6.8c.6-.4.6-1.4 0-1.8L9.6 4.3C8.9 3.9 8 4.4 8 5.2z"/>'),
      next: sv('<path d="M5 6.2v11.6c0 .8.9 1.3 1.5.8l8.3-5.8c.6-.4.6-1.2 0-1.6L6.5 5.4C5.9 4.9 5 5.4 5 6.2z"/><rect x="16.5" y="5" width="3" height="14" rx="1"/>'),
      skip: sv('<path d="M2.5 6.6v10.8c0 .7.8 1.1 1.4.7l7.4-5.4c.5-.4.5-1.1 0-1.4L3.9 5.9c-.6-.4-1.4 0-1.4.7zM11.5 6.6v10.8c0 .7.8 1.1 1.4.7l7.4-5.4c.5-.4.5-1.1 0-1.4l-7.4-5.4c-.6-.4-1.4 0-1.4.7z"/>'),
      vol: sv('<path d="M4 9.5v5c0 .6.4 1 1 1h3l4.3 3.6c.6.5 1.7.1 1.7-.8V5.7c0-.9-1.1-1.3-1.7-.8L8 8.5H5c-.6 0-1 .4-1 1z"/><path class="w" d="M16.5 8.3a5 5 0 0 1 0 7.4M18.9 5.8a8.5 8.5 0 0 1 0 12.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="x" d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>')
    };
    var css = document.createElement('style');
    css.textContent =
      '.ffsb{position:fixed;left:10px;right:10px;bottom:calc(var(--ffsb-b,0px) + 8px);border-radius:18px;z-index:2147482990;display:flex;align-items:center;gap:8px;padding:8px 14px;background:none;color:#fff;box-shadow:none;font:700 12px/1 system-ui,-apple-system,"Segoe UI",sans-serif}' +
      '.ffsb button{flex:none;border:0;padding:0;color:#fff;cursor:pointer;display:grid;place-items:center;transition:transform .15s,background .2s;-webkit-tap-highlight-color:transparent}' +
      '.ffsb button:active{transform:scale(.94)}.ffsb svg{width:17px;height:17px;fill:currentColor;display:block}' +
      '.ffsb .i{width:34px;height:34px;border-radius:50%;background:rgba(12,59,67,.88);box-shadow:0 6px 16px -8px rgba(10,50,57,.7)}' +
      '.ffsb .p{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#0e9384,#0aa5c8);box-shadow:0 6px 16px -8px #0aa5c8}.ffsb .p svg{width:20px;height:20px}' +
      '.ffsb .s .x{display:none}.ffsb .s.off .x{display:inline}.ffsb .s.off .w{display:none}.ffsb .s.off{color:#8fc9c1}' +
      '.ffsb .t{position:relative;flex:1;min-width:60px;height:4px;margin:0 8px;border-radius:2px;background:rgba(12,59,67,.22)}' +
      '.ffsb .t i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:linear-gradient(90deg,#5fd0c3,#0aa5c8);transition:width .3s}' +
      '.ffsb .t span{position:absolute;top:-2px;width:8px;height:8px;border-radius:50%;background:#d2e3df;transform:translateX(-50%)}.ffsb .t span.on{background:#0e9384}' +
      '.ffsb .t b{position:absolute;top:-3px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #0e9384;transition:left .3s}' +
      '.ffsb .n{flex:none;color:#0c3b43;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}' +
      '.ffsb .c{height:30px;min-width:40px;padding:0 9px;border-radius:999px;background:rgba(12,59,67,.88);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3);font:700 12px/1 system-ui,sans-serif}.ffsb .c.on{color:#5fd0c3;box-shadow:inset 0 0 0 1.5px #5fd0c3}' +
      '.ffsb .e{width:34px;height:34px;border-radius:50%;background:#fff;color:#0c3b43;box-shadow:0 0 0 1.5px rgba(12,59,67,.25),0 6px 16px -8px rgba(10,50,57,.7)}.ffsb .e svg{width:16px;height:16px}' +
      '@media (max-width:420px){.ffsb{gap:6px;padding:7px 10px}.ffsb .n{display:none}.ffsb .t{margin:0 6px}}' +
      'html.ffsb-on .property-play-controls [data-action="playback-pause"],html.ffsb-on .property-play-controls [data-action="playback-play"],html.ffsb-on .property-play-controls [data-action="playback-next"],html.ffsb-on .property-play-controls [data-action="playback-skip"],html.ffsb-on .property-play-controls [data-action="playback-pace"]{display:none!important}' +
      'html.ffsb-on .dialog-backdrop{bottom:calc(var(--ffn-res,0px) + var(--ffsb-h,0px))!important}';
    document.head.appendChild(css);
    var slowClock = false, bar = null, q = function (s) { return document.querySelector(s); };
    var act = function (a) {
      var aliases = {'playback-pause':'pause-run', 'playback-play':'resume-run', 'playback-next':'next-document', 'playback-skip':'skip-to-results'};
      return q('.property-play-controls [data-action="' + a + '"]') || (aliases[a] ? q('[data-action="' + aliases[a] + '"]') : null);
    };
    function build() {
      bar = document.createElement('div'); bar.className = 'ffsb'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Playback controls');
      bar.innerHTML = '<button type="button" class="p" data-k="pause" aria-label="Pause">' + I.pause + '</button><button type="button" class="i" data-k="next" aria-label="Next step">' + I.next + '</button>' +
        '<button type="button" class="i s" data-k="snd" aria-label="Sound">' + I.vol + '</button><div class="t"><i></i><b></b></div><span class="n"></span>' +
        '<button type="button" class="c" data-k="pace" aria-label="Playback speed">1\u00D7</button><button type="button" class="e" data-k="skip" aria-label="Skip to the end">' + I.skip + '</button>';
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; var k = b.getAttribute('data-k');
        if (k === 'snd') { if (e.__ffSoundStarted) { sync(); return; } var t = [].slice.call(document.querySelectorAll('.ffn-ctl button')).filter(function (x) { return /narration/i.test(x.getAttribute('aria-label') || x.textContent || ''); })[0]; if (t) t.click(); sync(); return; }
        if (k === 'next' || k === 'skip' || k === 'pause') document.dispatchEvent(new CustomEvent('ff:closeup-end', {detail: k === 'next'}));
        var target = k === 'pause' ? (act('playback-pause') || act('playback-play')) : act('playback-' + k);
        if (k === 'pace' && !target) { slowClock = !slowClock; window.__ffPlayerRate = slowClock ? 0.6 : 1; }
        if (target) target.click(); setTimeout(sync, 60);
      });
      document.body.appendChild(bar);
    }
    function sync() {
      var ctl = q('.property-play-controls') || (act('playback-pause') || act('playback-play'));
      var live = ctl && ctl.offsetParent !== null && (act('playback-pause') || act('playback-play'));
      document.documentElement.classList.toggle('ffsb-on', !!live);
      if (!live) { if (bar) bar.style.display = 'none'; document.documentElement.style.setProperty('--ffsb-h', '0px'); return; }
      if (!bar) build();
      bar.style.display = '';
      var dock = q('.ffn-dock'); var db = dock && !dock.hidden && dock.classList.contains('is-bar') ? dock.offsetHeight : 0;
      document.documentElement.style.setProperty('--ffsb-b', db + 'px');
      document.documentElement.style.setProperty('--ffsb-h', (bar.offsetHeight + 16) + 'px');
      var pb = act('playback-pause') || act('playback-play'); var paused = /^(Resume|Play|Continue)/i.test((pb.textContent || '').trim());
      var p = bar.querySelector('.p'); if (p.getAttribute('data-s') !== String(paused)) { p.setAttribute('data-s', String(paused)); p.innerHTML = paused ? I.play : I.pause; p.setAttribute('aria-label', paused ? 'Resume' : 'Pause'); }
      var pace = act('playback-pace'), slow = pace ? (pace.getAttribute('aria-pressed') === 'true' || /normal|faster|quicker/i.test(pace.textContent || '')) : slowClock; var c = bar.querySelector('.c'); c.textContent = slow ? '0.6\u00D7' : '1\u00D7'; c.classList.toggle('on', !!slow);
      var st = q('.property-status'), m = st && /Step (\d+) of (\d+)/.exec(st.textContent || '');
      if (!m && window.__ffNarration && window.__ffNarration.active && window.__ffNarration.cues) { var nn = window.__ffNarration; var total = Math.max.apply(null, nn.cues.map(function(c){ var a = /^stage:(\d+)/.exec(c.trigger); return a ? +a[1] : 0; })); if (total) m = ['', Math.min(nn.stage || 1, total), total]; }
      var pct = m ? Math.min(100, (+m[1] / +m[2]) * 100) : (/complete|done|ready/i.test(st ? st.textContent : '') ? 100 : 0);
      var track = bar.querySelector('.t');
      if (!track.querySelector('span')) for (var k = 0; k <= 5; k++) { var tick = document.createElement('span'); tick.style.left = (k * 20) + '%'; track.appendChild(tick); }
      [].forEach.call(track.querySelectorAll('span'), function(t, k){ t.classList.toggle('on', pct >= k * 20); });
      bar.querySelector('.t i').style.width = pct + '%'; bar.querySelector('.t b').style.left = pct + '%';
      bar.querySelector('.n').textContent = m ? m[1] + ' / ' + m[2] : '';
      var N = window.__ffNarration; bar.querySelector('.s').classList.toggle('off', !!(N && !N.on));
    }
    setInterval(sync, 250);
  } catch (e) { /* never block the demo */ }
})();

(function () { addEventListener('DOMContentLoaded', function () { if (document.querySelector('.notice')) return; var n = document.createElement('p'); n.className = 'ff-workflow-notice'; n.textContent = 'Illustrative workflow only.'; n.style.cssText = 'margin:24px;padding:12px;color:#62777b;font:14px/1.5 system-ui'; document.body.appendChild(n); }); })();
