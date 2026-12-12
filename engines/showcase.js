/* F1 machine player. Each demo plays itself as a recorded run in the Tax Machine's look:
   step tabs, a big headline per step, 3D art with documents travelling between them, and a
   "Recorded calculations" panel filled from the page's own computed figures. At the end the page's
   real results are revealed below. Calculations stay in each page's own script.
   Used by engines/*.html and demo/asc606-hardware. */
(function () {
'use strict';
const STEP_MS = 3000, START_MS = 700, ART = n => '/demo/tax-941/brand/art/' + n + '.webp';
// Narration (Vesper voice). Sound is on from the start; if the browser wants a tap first, the first tap anywhere starts it.
const NARR = {"close":{"text":["Step one. The machine gathers the month’s evidence: the bank statement, receivables, inventory and payroll support.","Step two. Each subledger is tied to the general ledger, to the cent.","Step three. Warranty and freight accruals are tested against the threshold. Anything above it becomes a proposed journal.","Step four. Completed close tasks are counted. Proposed journals wait for a person to approve them."],"dur":[9.26,5.92,8.73,8.89],"done":"done","doneText":"Done. Every figure ties back to its source, and anything open is routed to a person for review. The machine approves and posts nothing on its own."},"workpaper":{"text":["Step one. Prior-year workpapers and the trial balance are pulled for the period end.","Step two. Assets and liabilities get their own lead schedules, with signed balances.","Step three. Each lead is tied back to the independent trial balance.","Step four. Adjustments above the threshold are proposed, never posted, until a reviewer approves them."],"dur":[6,7.14,5.27,7.34],"done":"done","doneText":"Done. Every figure ties back to its source, and anything open is routed to a person for review. The machine approves and posts nothing on its own."},"triangulate":{"text":["Step one. Five controls are selected for independent testing.","Step two. Three independent sources, the ERP, the general ledger and outside evidence, are lined up value by value.","Step three. Differences inside the variance policy pass. Anything beyond it is flagged for a person.","Step four. Every unresolved exception is reported, and one open exception holds the whole test for review."],"dur":[5.21,10.2,7.63,8.87],"done":"done","doneText":"Done. Every figure ties back to its source, and anything open is routed to a person for review. The machine approves and posts nothing on its own."},"investor":{"text":["Step one. The joint venture’s monthly income statement, balance sheet and distribution log are read in.","Step two. Net income and equity are recomputed from the source figures.","Step three. The investor’s ownership percentage is applied to income and to distributions.","Step four. The opening investment, plus the income share, less distributions, rolls forward to the ending investment."],"dur":[7.45,5.84,6.47,10.68],"done":"done","doneText":"Done. Every figure ties back to its source, and anything open is routed to a person for review. The machine approves and posts nothing on its own."},"rollforward":{"text":["Step one. The opening trial balance is loaded, account by account, with signed balances.","Step two. Dated debits and credits roll each account forward to its ending balance.","Step three. Large movements are held for a person to confirm the ERP account mapping.","Step four. Debits must equal credits, and every account must tie to an independent trial balance."],"dur":[7.3,6.14,6.08,8.41],"done":"done","doneText":"Done. Every figure ties back to its source, and anything open is routed to a person for review. The machine approves and posts nothing on its own."},"asc":{"text":["Step one. The signed contract is read. It bundles hardware, a twelve-month subscription and setup.","Step two. The price is split across the three promises by relative standalone selling price.","Step three. Revenue is recognized on the evidence: hardware on customer acceptance, the subscription over its term, and setup as it is completed.","Step four. Built units, shipped units and the cost variance roll through finished goods inventory.","Step five. Journal entries are drafted for approval. Nothing posts until a person approves."],"dur":[7.82,7.36,10.86,7.52,7.76],"done":"asc/done","doneText":"Done. The allocation foots to the contract price, and the proposed entries wait for the accounting owner to approve."},"budget":{"text":["Step one. The approved budget and the month’s actuals from the general ledger are read in, line by line.","Step two. Every variance is worked out, actual minus budget, in dollars and in percent.","Step three. Variances over both the percent and the dollar threshold need an explanation from the budget owner.","Step four. The variance report is built, and each open explanation is routed to its owner."],"dur":[8.02,8.77,7.63,6.79],"done":"done","doneText":"Done. Every figure ties back to its source, and anything open is routed to a person for review. The machine approves and posts nothing on its own."},"payroll941":{"text":["Step one. The quarter’s payroll register is read in: wages, federal withholding and headcount.","Step two. Social Security and Medicare are calculated. Social Security stops at the wage base, and Additional Medicare starts above $200,000.","Step three. Each month’s tax liability is recorded, and the three months must add up to the total on line 12.","Step four. The deposits are matched to the liability. Any shortfall is held for a person to check."],"dur":[7.21,11.89,9.46,8.06],"done":"done","doneText":"Done. Every figure ties back to its source, and anything open is routed to a person for review. The machine approves and posts nothing on its own."}};
const NARR_BASE = '/engines/narration/';
let soundOn = true; try { soundOn = localStorage.getItem('f1Sound') !== 'off'; } catch (e) {}
let blocked = false;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd = c => new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format((c || 0) / 100);

// ---- scrolling that follows the run until the visitor scrolls or taps ----
let touched = false, glideId = 0;
['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { touched = true; glideId++; }, {passive: true}));
function glide(to) { const id = ++glideId, from = scrollY, t0 = performance.now(), dur = reduce ? 0 : 800;
  (function f(t) { if (id !== glideId) return; const k = dur ? Math.min(1, (t - t0) / dur) : 1; scrollTo(0, from + (to - from) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); if (k < 1) requestAnimationFrame(f); })(t0);
  setTimeout(() => { if (id === glideId) scrollTo(0, to); }, dur + 60); }
function follow(el, top) { if (touched || !el) return; const r = el.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * (top ? .15 : .45)) glide(Math.max(0, scrollY + r.top - 16)); }

// ---- counting figures up to their exact final text ----
function countUp(node, delay) { // figures arrive final and exact; only the card pops in
  node.classList.remove('f1s-pop'); void node.offsetWidth; node.style.animationDelay = (delay || 0) + 'ms'; node.classList.add('f1s-pop');
}
function reveal(parts) {
  (parts.stats || []).forEach(n => countUp(n, 0));
  let d = 380;
  (parts.blocks || []).forEach(b => { if (!b) return; b.classList.remove('f1s-sweep'); void b.offsetWidth; b.classList.add('f1s-sweep'); });
  (parts.rows || []).forEach(r => { r.classList.remove('f1s-in'); void r.offsetWidth; r.style.animationDelay = (d += 60) + 'ms'; r.classList.add('f1s-in'); });
  (parts.ties || []).forEach(t => { t.classList.remove('f1s-pop'); void t.offsetWidth; t.style.animationDelay = (d += 90) + 'ms'; t.classList.add('f1s-pop'); });
}

// ---- the player ----
// On a phone the player sits below the page copy: bring it on screen before the run starts.
function startRun(go) {
  if (!touched && innerWidth <= 700) { const fx = document.querySelector('.fx'); if (fx) scrollTo({top: fx.getBoundingClientRect().top + scrollY - 8, behavior: 'instant'}); }
  setTimeout(go, 250);
}
const ICO = (() => { const sv = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  return {pause: sv('<rect x="6" y="4.5" width="4" height="15" rx="1.3"/><rect x="14" y="4.5" width="4" height="15" rx="1.3"/>'),
    play: sv('<path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.6-6.8c.6-.4.6-1.4 0-1.8L9.6 4.3C8.9 3.9 8 4.4 8 5.2z"/>'),
    next: sv('<path d="M5 6.2v11.6c0 .8.9 1.3 1.5.8l8.3-5.8c.6-.4.6-1.2 0-1.6L6.5 5.4C5.9 4.9 5 5.4 5 6.2z"/><rect x="16.5" y="5" width="3" height="14" rx="1"/>'),
    skip: sv('<path d="M2.5 6.6v10.8c0 .7.8 1.1 1.4.7l7.4-5.4c.5-.4.5-1.1 0-1.4L3.9 5.9c-.6-.4-1.4 0-1.4.7zM11.5 6.6v10.8c0 .7.8 1.1 1.4.7l7.4-5.4c.5-.4.5-1.1 0-1.4l-7.4-5.4c-.6-.4-1.4 0-1.4.7z"/>'),
    vol: sv('<path d="M4 9.5v5c0 .6.4 1 1 1h3l4.3 3.6c.6.5 1.7.1 1.7-.8V5.7c0-.9-1.1-1.3-1.7-.8L8 8.5H5c-.6 0-1 .4-1 1z"/><path class="w" d="M16.5 8.3a5 5 0 0 1 0 7.4M18.9 5.8a8.5 8.5 0 0 1 0 12.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="x" d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    replay: sv('<path d="M12 5a7 7 0 1 1-6.6 4.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M4 4.5v5.2h5.2z"/>')}; })();
function player(mount, o) {
  const el = document.createElement('section');
  el.className = 'fx'; el.setAttribute('aria-label', 'Recorded run of the ' + o.machine); const n0 = o.steps.length;
  const route = 'M150 238 C 220 318, 300 150, 352 172';
  const pk = d => '<g class="fx-pk"><rect x="-11" y="-14" width="22" height="28" rx="4" fill="#fff" stroke="#c4c9f2" stroke-width="1.5"/><rect x="-6" y="-8" width="12" height="3" rx="1.5" fill="#4f5bd5"/><rect x="-6" y="-2" width="10" height="2" rx="1" fill="#c9cdf3"/><rect x="-6" y="3" width="12" height="2" rx="1" fill="#c9cdf3"/><animateMotion dur="2.1s" begin="' + d + 's" repeatCount="indefinite" path="' + route + '"/></g>';
  el.innerHTML =
    '<div class="fx-prog"><i></i></div>' +
    '<header class="fx-top"><div class="fx-id"><span class="fx-mark">F1</span><div><b>F1 Finance · ' + esc(o.machine) + '</b><small>Recorded run, played back · <span class="fx-count"></span> · ' + esc(o.company) + '</small></div></div>' +
    '</header>' +
    '<div class="fx-body"><div class="fx-copy"><div class="fx-step"></div><h3 class="fx-h"></h3><p class="fx-p"></p><div class="fx-src"><small>Where this came from</small><ul></ul></div></div>' +
    '<div class="fx-scene"><svg viewBox="0 0 600 330" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path class="fx-route" d="' + route + '"/>' + pk(0) + pk(.7) + pk(1.4) + '</svg>' +
    '<img class="fx-a fx-from" alt=""><figure class="fx-dest"><img class="fx-a fx-to" alt=""><figcaption></figcaption></figure><div class="fx-stamp"></div></div>' +
    '<aside class="fx-calc"><small>Recorded calculations</small><ul class="fx-lines"><li class="fx-empty">The figures appear here as they are worked out.</li></ul><div class="fx-foot">Fixed calculations on the demo files, exact to the cent. A person reviews.</div></aside><div class="fx-doc" aria-hidden="true" inert></div></div>' +
    '<div class="fx-cc" aria-live="polite"><span></span></div>' +
    '<div class="fx-sb" role="group" aria-label="Playback controls"><div class="fx-sb-track"><div class="fx-prog"><i></i></div>' + o.steps.map((_, i) => '<span class="fx-tick" style="left:' + (i / n0 * 100) + '%"></span>').join('') + '<span class="fx-tick fx-tick-end" style="left:100%"></span></div>' +
    '<nav class="fx-tabs" aria-label="Steps">' + o.steps.map((s, i) => '<span class="fx-tab"><i>' + (i + 1) + '</i><span>' + esc(s.tab) + '</span></span>').join('') + '</nav>' +
    '<div class="fx-ctl"><button type="button" data-a="pause" class="fx-ic fx-play" aria-label="Pause">' + ICO.pause + '</button><button type="button" data-a="replay" class="fx-ic fx-play" aria-label="Watch again" hidden>' + ICO.replay + '</button>' +
    '<button type="button" data-a="next" class="fx-ic" aria-label="Next step">' + ICO.next + '</button><button type="button" data-a="sound" class="fx-ic fx-snd" aria-label="Sound">' + ICO.vol + '<span>Tap for sound</span></button>' +
    '<span class="fx-sp"></span><button type="button" data-a="slow" class="fx-chip" aria-label="Playback speed">1\u00D7</button><button type="button" data-a="skip" class="fx-end" aria-label="Skip to end">' + ICO.skip + '<span>Skip to end</span></button></div></div>' +
    '<footer class="fx-status"><span>Draft for review</span><span>Open items stay open</span><span>A person approves</span><span>Nothing is posted</span></footer>';
  mount.parentNode.insertBefore(el, mount);
  const q = s => el.querySelector(s), tabs = el.querySelectorAll('.fx-tab'), n = o.steps.length, lines = q('.fx-lines'), src = q('.fx-src ul'), svg = q('svg');
  new Set(o.steps.flatMap(s => [s.from, s.to]).concat(['approval-stamp', 'dest-review-package'])).forEach(a => { const i = new Image(); i.src = ART(a); });
  const btn = a => q('[data-a="' + a + '"]');
  q('.fx-count').textContent = 'Step 1 of ' + n; q('.fx-from').src = ART(o.steps[0].from); q('.fx-to').src = ART(o.steps[0].to); q('.fx-dest figcaption').textContent = o.steps[0].cap;
  q('.fx-step').textContent = 'Step 1 \u00B7 ' + o.steps[0].tab; q('.fx-h').textContent = o.steps[0].t; q('.fx-p').textContent = o.steps[0].s; tabs[0].className = 'fx-tab on';
  const nr = o.narr || null, au = new Audio(); au.preload = 'auto'; au.setAttribute('playsinline', '');
  // speaking: true from the moment a line starts until it has fully finished (plus a short breath).
  // Steps never move on while a line is still speaking, so no line is ever cut off by the timer.
  let speaking = false, fadeT = 0, breathT = 0, preloaded = false;
  const stopFade = () => { clearInterval(fadeT); fadeT = 0; try { au.volume = 1; } catch (e) {} };
  const say = f => { if (!soundOn || !nr || !f) return; stopFade(); clearTimeout(breathT);
    try { speaking = true; au.onended = () => { breathT = setTimeout(() => { speaking = false; }, 450); }; au.onerror = () => { speaking = false; };
      au.src = NARR_BASE + f + '.mp3'; au.currentTime = 0; au.volume = 1; const p = au.play(); if (p && p.then) p.then(() => setBlocked(false), err => { speaking = false; if (err && err.name === 'NotAllowedError') setBlocked(true); }); } catch (e) { speaking = false; } };
  const paintSnd = () => { const b = btn('sound'); b.classList.toggle('blk', blocked); b.classList.toggle('off', !soundOn && !blocked); b.classList.toggle('on', soundOn && !blocked); b.setAttribute('aria-label', blocked ? 'Tap for sound' : soundOn ? 'Sound on' : 'Sound off'); };
  const setPause = p => { const b = btn('pause'); b.innerHTML = p ? ICO.play : ICO.pause; b.setAttribute('aria-label', p ? 'Resume' : 'Pause'); };
  const ticks = [...el.querySelectorAll('.fx-tick')];
  const syncTicks = () => { tabs.forEach((t, k) => ticks[k].classList.toggle('on', /ok|on/.test(t.className))); ticks[ticks.length - 1].classList.toggle('on', el.classList.contains('fin')); };
  function setBlocked(v) { blocked = v; paintSnd(); }
  const lastFile = () => cur >= 0 ? stepFile(cur) : el.classList.contains('fin') ? nr.done : null;
  ['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, e => { if (!blocked || !soundOn || (e.target.closest && e.target.closest('.fx-snd'))) return; blocked = false; paintSnd(); const f = lastFile(); if (f) say(f); }, true));
  // a visitor's Next / Skip / Watch again: fade the voice out over a fifth of a second instead of chopping it
  const hush = () => { clearTimeout(breathT); speaking = false; if (au.paused) return; const src = au.src; clearInterval(fadeT);
    fadeT = setInterval(() => { try { if (au.src !== src) { stopFade(); return; } const v = au.volume - 0.25; if (v <= 0.05) { au.pause(); stopFade(); } else au.volume = v; } catch (e) { stopFade(); } }, 50); };
  const preload = () => { if (preloaded || !nr) return; preloaded = true; o.steps.forEach((_, i) => { const a = new Audio(); a.preload = 'auto'; a.src = NARR_BASE + o.narrKey + '/' + (i + 1) + '.mp3'; }); const d = new Audio(); d.preload = 'auto'; d.src = NARR_BASE + nr.done + '.mp3'; };
  const caption = t => { const c = q('.fx-cc span'); if (!t) { c.textContent = ''; return; } c.textContent = t; c.classList.remove('fx-cc-in'); void c.offsetWidth; c.classList.add('fx-cc-in'); };
  const stepFile = i => nr ? o.narrKey + '/' + (i + 1) : null;
  const DOC_HOLD = 5000, DOC_IN = 250 + 650, STEP_MIN = DOC_IN + DOC_HOLD + 900;
  const stepMs = i => { if (!nr) return STEP_MIN; const d = nr.dur[i] * 1000; return Math.max(STEP_MIN, soundOn && !blocked ? d + 700 : 0); };
  let cur = -1, paused = false, skip = false, preSkip = false, next = false, speed = 1, token = 0;
  function scene(s, label, title, text) {
    el.classList.remove('fx-swap'); void el.offsetWidth; el.classList.add('fx-swap');
    q('.fx-from').src = ART(s.from); q('.fx-to').src = ART(s.to); q('.fx-dest figcaption').textContent = s.cap;
    q('.fx-step').textContent = label; q('.fx-h').textContent = title; q('.fx-p').textContent = text;
  }
  function addLine(l, big) {
    const e = lines.querySelector('.fx-empty'); if (e) e.remove();
    const li = document.createElement('li'); if (big) li.className = 'big';
    li.innerHTML = '<span>' + esc(l[0]) + '</span><b class="' + (l[2] || '') + '">' + esc(l[1]) + '</b>';
    lines.appendChild(li); while (lines.children.length > (big ? 6 : 5)) lines.firstElementChild.remove();
    countUp(li.querySelector('b'), 0);
  }
  async function wait(msOf, i, my, at) { let done = 0, over = 0, t = 0; const bar = q('.fx-prog i'); next = false;
    while (true) { if (my !== token || skip || next) return; await sleep(100); if (!paused && !docHeld) { done += 100 / ((reduce ? 200 : msOf()) * speed); t += 100 / speed; } if (at && !paused) at(t); bar.style.width = ((i + Math.min(done, 1)) / n * 100) + '%'; syncTicks();
      if (done >= 1) { if (!(soundOn && speaking)) return; if (!paused) over += 100; if (over > 8000) return; } } }
  function showDoc(title, sub, rows) { const d = q('.fx-doc'); if (!title) return;
    docHeld = false; docGo = false;
    d.innerHTML = '<header><i></i><div><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></div><button type="button" class="fx-doc-btn">❚❚ Pause to inspect</button></header><div class="fx-doc-body" tabindex="0">' + rows.map(r => '<div class="r"><span>' + esc(r[0]) + '</span><em>' + esc(r[1]) + '</em></div>').join('') + '</div><div class="fx-doc-bar"><i></i></div>';
    d.classList.remove('show', 'out', 'held'); void d.offsetWidth; d.classList.add('show'); d.inert = false; d.setAttribute('aria-hidden', 'false'); }
  // the close-up can be paused (Pause, or by scrolling it) and sent on with Play when the viewer is ready
  let docHeld = false, docGo = false;
  const docHold = on => { const d = q('.fx-doc'), b = d.querySelector('.fx-doc-btn'); docHeld = on; d.classList.toggle('held', on); if (b) b.textContent = on ? 'Continue ▶' : '❚❚ Pause to inspect'; };
  q('.fx-doc').addEventListener('click', e => { if (!e.target.closest('.fx-doc-btn')) return; if (docHeld) { docHold(false); docGo = true; } else docHold(true); });
  ['wheel', 'touchmove'].forEach(ev => q('.fx-doc').addEventListener(ev, () => { if (!docHeld && !q('.fx-doc').classList.contains('out')) docHold(true); }, {passive: true}));
  const docOut = () => { const d = q('.fx-doc'); docHold(false); if (d.classList.contains('show')) d.classList.add('out'); d.inert = true; d.setAttribute('aria-hidden', 'true'); };
  async function play(lineFn, finish) {
    const my = ++token; hush(); caption(''); paused = false; skip = preSkip; preSkip = false;
    el.classList.remove('fin', 'fx-paused'); el.classList.add('go'); ['pause', 'next', 'slow', 'skip'].forEach(a => btn(a).hidden = false); btn('replay').hidden = true; setPause(false);
    svg.unpauseAnimations && svg.unpauseAnimations(); docOut();
    lines.innerHTML = '<li class="fx-empty">The figures appear here as they are worked out.</li>'; src.innerHTML = '';
    follow(el, true);
    for (let i = 0; i < n; i++) {
      if (my !== token) return; if (skip) break;
      const s = o.steps[i]; cur = i; const here = () => my === token && cur === i && !skip;
      tabs.forEach((t, k) => t.className = 'fx-tab' + (k < i ? ' ok' : k === i ? ' on' : ''));
      tabs[i].scrollIntoView && tabs[i].parentNode.scrollTo({left: tabs[i].offsetLeft - 20, behavior: 'smooth'});
      q('.fx-count').textContent = 'Step ' + (i + 1) + ' of ' + n;
      scene(s, 'Step ' + (i + 1) + ' · ' + s.tab, s.t, s.s);
      (s.docs || []).forEach((d, k) => setTimeout(() => { if (here()) { const li = document.createElement('li'); li.textContent = d; li.style.animationDelay = '0s'; src.appendChild(li); while (src.children.length > 4) src.firstElementChild.remove(); } }, 350 + k * 300));
      const ls = lineFn(i) || [];
      setTimeout(() => { if (here()) showDoc((s.docs || [])[0] || s.cap, o.company.split(' · ').pop() + ' · demo file', ls); }, 250);
      ls.forEach((l, k) => setTimeout(() => { if (here()) addLine(l); }, 900 + k * Math.min(650, 1800 / ls.length)));
      if (nr) { caption(nr.text[i]); say(stepFile(i)); }
      let out = false; await wait(() => stepMs(i), i, my, t => { const bar = q('.fx-doc-bar i'); if (bar && !out) bar.style.transform = 'scaleX(' + Math.max(0, 1 - Math.max(0, t - DOC_IN) / DOC_HOLD) + ')'; if (!out && (docGo || (!docHeld && t >= DOC_IN + DOC_HOLD))) { out = true; docOut(); } }); docOut();
    }
    if (my !== token) return; cur = -1;
    const res = await finish();
    if (my !== token) return;
    if (res) present(res, true); else idle();
  }
  function present(res, announce) {
    tabs.forEach(t => t.className = 'fx-tab ok'); q('.fx-count').textContent = 'Complete'; q('.fx-prog i').style.width = '100%'; setTimeout(syncTicks, 0);
    el.classList.remove('go'); el.classList.add('fin'); svg.pauseAnimations && svg.pauseAnimations();
    scene({from: o.deliverable || 'report-trial-balance', to: 'approval-stamp', cap: res.cap}, 'Complete', res.title, res.text);
    const st = q('.fx-stamp'); st.textContent = res.stamp; st.className = 'fx-stamp' + (res.warn ? ' warn' : '');
    if (nr && announce) { caption(nr.doneText); say(nr.done); }
    lines.innerHTML = ''; res.lines.forEach(l => addLine(l, true));
    ['pause', 'next', 'slow', 'skip'].forEach(a => btn(a).hidden = true); q('.fx-doc').classList.remove('show'); btn('replay').hidden = false;
  }
  function idle() {
    token++; cur = -1; hush(); caption(''); docOut();
    svg.pauseAnimations && svg.pauseAnimations();
    el.classList.remove('go', 'fin', 'fx-paused');
    tabs.forEach((t, i) => t.className = 'fx-tab' + (i === 0 ? ' on' : ''));
    q('.fx-count').textContent = 'Step 1 of ' + n;
    q('.fx-prog i').style.width = '0%';
    const s = o.steps[0]; scene(s, 'Step 1 · ' + s.tab, s.t, s.s);
    q('.fx-doc').classList.remove('show');
    lines.innerHTML = '<li class="fx-empty">The figures appear here as they are worked out.</li>';
    src.innerHTML = '';
    ['pause', 'next', 'slow', 'skip'].forEach(a => btn(a).hidden = true);
    btn('replay').hidden = false; syncTicks();
  }
  btn('pause').addEventListener('click', () => { paused = !paused; setPause(paused); el.classList.toggle('fx-paused', paused); if (paused) au.pause(); else if (soundOn && cur >= 0 && au.src) { const p = au.play(); if (p && p.catch) p.catch(() => {}); } svg[paused ? 'pauseAnimations' : 'unpauseAnimations'] && svg[paused ? 'pauseAnimations' : 'unpauseAnimations'](); });
  btn('next').addEventListener('click', () => { hush(); next = true; paused = false; el.classList.remove('fx-paused'); setPause(false); });
  btn('slow').addEventListener('click', () => { speed = speed === 1 ? 1.7 : 1; btn('slow').textContent = speed === 1 ? '1\u00D7' : '0.6\u00D7'; btn('slow').classList.toggle('on', speed !== 1); });
  btn('skip').addEventListener('click', () => { hush(); skip = true; paused = false; if (!el.classList.contains('go')) preSkip = true; });
  btn('sound').hidden = !nr;
  btn('sound').addEventListener('click', () => { if (blocked) { blocked = false; soundOn = true; } else soundOn = !soundOn; try { localStorage.setItem('f1Sound', soundOn ? 'on' : 'off'); } catch (e) {} paintSnd();
    if (!soundOn) { hush(); return; } preload(); const f = lastFile(); if (f) say(f); });
  paintSnd(); if (soundOn && nr) preload();
  return {el, play, idle, refresh: res => res ? present(res, false) : idle(), onReplay: f => btn('replay').addEventListener('click', f)};
}

/* ---------- engines/*.html ---------- */
const S = (tab, t, s, from, to, cap, docs) => ({tab, t, s, from, to, cap, docs});
const ENG = {
  close: {machine: 'Accounting Machine', company: 'Demo hardware company · October 2026', deliverable: 'folder-worksheets', steps: [
    S('Evidence', 'Gather the Month’s Evidence', 'Bank, receivables, inventory and payroll support for the month are read in.', 'folder-this-year', 'system-records', 'October evidence', ['Bank statement', 'AR subledger', 'Payroll register']),
    S('Subledgers', 'Tie Each Subledger to the Ledger', 'Every subledger balance is compared with the general ledger, to the cent.', 'system-accounting', 'reconciliation', 'Subledger vs GL', ['Inventory report', 'General ledger']),
    S('Accruals', 'Test the Accrual Threshold', 'Warranty and freight accruals above the threshold become proposed journals.', 'research-rulebook', 'dest-checks', 'Threshold test', ['Accrual support']),
    S('Checklist', 'Count What Is Done and Pending', 'Completed tasks close. Proposed journals wait for a person to approve.', 'report-trial-balance', 'folder-worksheets', 'Close checklist', ['Close checklist'])]},
  workpaper: {machine: 'Audit Machine', company: 'Demo hardware company · Oct 31, 2026', deliverable: 'folder-worksheets', steps: [
    S('Records', 'Read the Dated Source Records', 'Prior-year workpapers and the trial balance are pulled for the period end.', 'folder-last-year', 'system-records', 'Source records', ['Prior-year workpapers', 'Unadjusted trial balance']),
    S('Leads', 'Build the Account Leads', 'Assets and liabilities get separate lead schedules with signed balances.', 'system-records', 'folder-worksheets', 'Lead schedules', ['AR detail', 'Warranty reserve calc']),
    S('Tie-out', 'Compare Leads with the Trial Balance', 'Each lead is tied back to the independent trial balance.', 'folder-worksheets', 'report-trial-balance', 'Lead vs trial balance', ['Freight accrual']),
    S('Adjustments', 'Route Proposed Adjustments', 'Adjustments above the threshold are proposed, never posted, until approved.', 'dest-tax-changes', 'state-empty-inbox', 'Reviewer queue', ['Reviewer queue'])]},
  triangulate: {machine: 'Audit Machine', company: 'Demo hardware company · October 2026', deliverable: 'dest-checks', steps: [
    S('Controls', 'Select the Month’s Controls', 'Five controls are picked for independent testing.', 'system-records', 'folder-tax-details', 'Control set', ['Control register']),
    S('Three sources', 'Compare Three Independent Sources', 'ERP, general ledger and outside evidence are lined up value by value.', 'system-accounting', 'dest-checks', 'Source A · B · C', ['ERP extract', 'General ledger', 'Bank and vendor evidence']),
    S('Tolerance', 'Apply the Variance Tolerance', 'Differences inside policy pass. Anything beyond it is flagged for a person.', 'research-rulebook', 'research-verified', 'Tolerance test', ['Variance policy']),
    S('Exceptions', 'Report Every Unresolved Exception', 'One open exception holds the whole test for a person.', 'state-missing-document', 'state-empty-inbox', 'Exception queue', ['Journal approvals'])]},
  investor: {machine: 'Accounting Machine', company: 'Demo joint venture · October 2026', deliverable: 'dest-profit', steps: [
    S('Records', 'Read the Monthly JV Records', 'Income statement, balance sheet and distribution log for the month.', 'folder-this-year', 'system-accounting', 'JV records', ['JV income statement', 'JV balance sheet', 'Distribution log']),
    S('Statements', 'Calculate the Statement Totals', 'Net income and equity are recomputed from the source figures.', 'system-accounting', 'dest-profit', 'Statement totals', ['General ledger']),
    S('Ownership', 'Apply the Ownership Share', 'The investor’s percentage is applied to income and distributions.', 'ownership-tree', 'dest-owner-shares', 'Investor share', ['Operating agreement']),
    S('Investment', 'Roll the Investment Forward', 'Opening balance, plus the income share, less distributions, gives the ending investment.', 'reconciliation', 'dest-starting-figures', 'Investment roll-forward', ['Investment ledger'])]},
  rollforward: {machine: 'Accounting Machine', company: 'Demo hardware company · October 2026', deliverable: 'dest-starting-figures', steps: [
    S('Opening', 'Read the Opening Trial Balance', 'Signed opening balances are loaded account by account.', 'folder-last-year', 'report-trial-balance', 'Opening trial balance', ['Prior trial balance']),
    S('Activity', 'Apply the Debits and Credits', 'Dated activity rolls each account forward to its ending balance.', 'system-accounting', 'dest-starting-figures', 'Ending balances', ['GL activity']),
    S('Mapping', 'Check the ERP Mapping', 'Large movements are held for a person to confirm the account mapping.', 'system-records', 'ownership-tree', 'Account mapping', ['ERP chart of accounts']),
    S('Tie-out', 'Reconcile Every Account and Total', 'Debits equal credits, and every account ties to an independent trial balance.', 'reconciliation', 'dest-checks', 'Debits = credits', ['Independent TB'])]},
  expense: {machine: 'Accounting Machine', company: 'Demo hardware company · October 2026', deliverable: 'system-invoices', steps: [
    S('Statement', 'Read the Card Statement', 'Dated card transactions and receipts for the month.', 'system-email', 'folder-this-year', 'Card statement', ['Card statement', 'Receipts']),
    S('Foot', 'Foot the Statement', 'Coded rows are added up and tied to the statement total.', 'system-invoices', 'dest-checks', 'Statement total', ['Coding rules']),
    S('Policy', 'Apply the Meal Limit', 'Meals over the per-person limit are held.', 'research-rulebook', 'state-missing-document', 'Policy test', ['Expense policy']),
    S('Approvals', 'Separate Approved and Held', 'Approved spend moves on. Held items wait for the controller.', 'approval-stamp', 'state-empty-inbox', 'Held for the controller', ['Manager approvals'])]},
  budget: {machine: 'Accounting Machine', company: 'Demo hardware company · October 2026', deliverable: 'dest-profit', steps: [
    S('Budget', 'Read the Budget and the Actuals', 'The approved budget and the month’s actuals from the general ledger, line by line.', 'folder-this-year', 'system-accounting', 'Budget vs GL', ['Approved budget', 'GL income statement']),
    S('Variances', 'Compute Every Variance', 'Actual minus budget, in dollars and percent, favorable or unfavorable.', 'system-accounting', 'dest-checks', 'Line variances', ['Department reports']),
    S('Threshold', 'Apply the Explanation Threshold', 'Variances over both the percent and the dollar threshold need the owner’s explanation.', 'research-rulebook', 'state-missing-document', 'Needs an explanation', ['Variance policy']),
    S('Report', 'Build the Variance Report', 'Operating income against budget, with open explanations routed to their owners.', 'report-trial-balance', 'dest-review-package', 'Variance report', ['Owner commentary'])]},
  payroll941: {machine: 'Tax Machine', company: 'Demo hardware company · Q3 2026', deliverable: 'dest-review-package', steps: [
    S('Payroll', 'Read the Quarter’s Payroll', 'The payroll register for the three months: wages, withholding and headcount.', 'system-records', 'folder-this-year', 'Q3 payroll register', ['Payroll register', 'GL salaries']),
    S('Taxes', 'Calculate Social Security and Medicare', 'Social Security stops at the wage base. Additional Medicare starts above $200,000.', 'research-rulebook', 'dest-tax-changes', 'Lines 5a to 5e', ['Form 941 instructions', 'Wage base table']),
    S('Liability', 'Build the Monthly Liability', 'Each month’s tax liability is recorded, and the three months must total line 12.', 'report-trial-balance', 'dest-checks', 'Line 16 schedule', ['Pay-date schedule']),
    S('Deposits', 'Match the EFTPS Deposits', 'Deposits are matched to the liability. Any shortfall is held for a person.', 'system-invoices', 'state-empty-inbox', 'Deposits vs liability', ['EFTPS confirmations'])]}
};
// Demos defined in demo-more.js: their steps, and their narration when the clips exist.
Object.entries(window.F1_MORE || {}).forEach(([k, m]) => { ENG[k] = Object.assign({}, m.eng, {steps: m.eng.steps.map(a => S(...a))});
  if (m.dur) NARR[k] = {text: m.narr, dur: m.dur, done: 'done', doneText: NARR.close.doneText}; });
const slug = document.body.dataset.demo;
if (slug && ENG[slug] && document.getElementById('run') && typeof window.F1_CALC === 'function') {
  const $ = id => document.getElementById(id), run = $('run'), cfg = ENG[slug];
  document.body.classList.add('f1s-on');
  if (slug === 'payroll941' && $('period')) cfg.company = 'Demo hardware company · ' + ($('period').value.slice(5, 7) === '06' ? 'Q2' : 'Q3') + ' 2026';
  const p = player(document.querySelector('.grid'), Object.assign({}, cfg, NARR[slug] ? {narr: NARR[slug], narrKey: slug} : {}));
  let internal = false, data = null;
  const val = c => c.unit === 'USD' ? usd(c.left) : c.left + ' ' + c.unit;
  const short = l => l.replace(/ = .*$/, '').replace(/: source$/, '').replace(/:.*$/, '');
  // Lines shown for each step. Every figure is the page's own computed value, written in final.
  const CUSTOM = {
    budget(i) {
      const x = data.x, L = x.lines, top = [...L].sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
      return [
        [['Budget revenue', usd(x.revB)], ['Budget expenses', usd(x.expB)], ['Actual revenue (GL)', usd(x.revA), 'ok'], ['Actual expenses (GL)', usd(x.expA), 'ok']],
        top.slice(0, 5).map(l => [l.name, x.sd(l.d) + ' (' + x.pf(l.p) + ')', l.fav ? 'ok' : 'warn']),
        [...x.flags.map(l => [l.name, x.pf(l.p) + ' · ' + x.sd(l.d), 'warn']), ['Within threshold', (L.length - x.flags.length) + ' lines', 'ok']],
        [['Budget operating income', usd(x.oiB)], ['Actual operating income', usd(x.oiA)], ['Variance', x.sd(x.oiA - x.oiB), x.oiA >= x.oiB ? 'ok' : 'warn'], ['Owner explanations needed', String(x.flags.length), x.flags.length ? 'warn' : 'ok']]][i];
    },
    payroll941(i) {
      const x = data.x;
      return [
        [['Employees paid', '14'], ['Wages (line 2)', usd(x.wages)], ['Federal income tax withheld (line 3)', usd(x.fit)]],
        [['Social Security 12.4% × ' + usd(x.ssw), usd(x.ss)], ['Medicare 2.9% × ' + usd(x.wages), usd(x.med)], ['Additional Medicare 0.9% × ' + usd(x.addl), usd(x.am)], ['Line 5e total', usd(x.l5e), 'ok']],
        [...x.mo.map((m, k) => [x.months[k] + ' liability', usd(m.tax)]), ['Line 16 total = line 12', usd(x.l16), x.l16 === x.l10 ? 'ok' : 'warn']],
        [['Total tax (line 12)', usd(x.l10)], ['EFTPS deposits (line 13)', usd(x.dep)], [x.bal >= 0 ? 'Balance due (line 14)' : 'Overpayment (line 15)', usd(Math.abs(x.bal)), x.bal ? 'warn' : 'ok']]][i];
    },
    investor(i) {
      const r = k => (data.rows.find(x => x[0] === k) || []), pct = $('ownership').value;
      return [
        [['JV revenue', r('Revenue')[1]], ['JV operating expenses', r('Operating expenses')[1]], ['JV distributions paid', r('Investment · distributions')[1]]],
        [['JV net income', r('Net income')[1], 'ok'], ['JV ending equity', r('Ending equity')[1], 'ok']],
        [['Investor ownership', pct + '%'], ['Income share (' + pct + '% × ' + r('Net income')[1] + ')', r('Net income')[2], 'ok'], ['Distributions share (' + pct + '%)', r('Investment · distributions')[2], 'ok']],
        [['Opening investment', r('Investment · opening')[2]], ['Plus income share', r('Investment · income movement')[2]], ['Less distributions', r('Investment · distributions')[2]], ['Ending investment', r('Investment · ending')[2], 'ok']]][i];
    },
    triangulate(i) {
      const rows = data.rows, num = x => x[4] !== 'Consistent' && x[4] !== 'Mismatch', okr = x => x[6] === 'Passed';
      return [
        rows.map(x => [x[0], 'Selected']).slice(0, 5),
        rows.filter(num).map(x => [x[0] + ' (A · B · C)', x[1] === x[2] && x[2] === x[3] ? x[1] + ' in all three' : 'Variance ' + x[4]]),
        rows.map(x => [x[0], num(x) ? (x[5] === '0' ? (x[4] === '0' ? 'Exact match' : x[4] + ' off') : x[4] + ' within ' + x[5]) : (okr(x) ? 'Sources agree' : 'Sources disagree'), okr(x) ? 'ok' : 'warn']),
        [['Controls tested', String(rows.length)], ['Passed', String(rows.filter(okr).length), 'ok'], ...rows.filter(x => !okr(x)).map(x => [x[0], 'Needs review', 'warn'])]][i];
    }
  };
  const lineFn = i => { if (!data) return []; if (CUSTOM[slug]) return CUSTOM[slug](i); if (data.x && data.x.steps) return data.x.steps[i] || [];
    const per = Math.ceil(data.checks.length / cfg.steps.length);
    return data.checks.slice(i * per, i * per + per).map(c => [short(c.label), c.pass ? val(c) : 'Needs review', c.pass ? 'ok' : 'warn']); };
  const why = c => { const first = (c.reason || '').split(/\.\s|;\s/)[0].replace(/\.$/, '');
    if (c.unit === 'mismatches') return short(c.label) + ': sources disagree';
    if (/^Mapping review/.test(c.label)) return c.left + ' account' + (c.left === 1 ? ' needs' : 's need') + ' mapping approval';
    return first && first.length <= 60 ? first : short(c.label) + ': ' + c.left + ' ' + c.unit; };
  function summary(data) {
    if (!data) return null;
    const failed = data.checks.filter(c => !c.pass);
    return {title: failed.length ? 'Ready for a Person to Review' : 'Every Check Ties Out',
      text: failed.length ? 'Routed to the reviewer: ' + failed.map(why).join('; ') + '. Nothing is approved or posted.' : 'All tie-out checks passed. The package is ready for review.',
      cap: failed.length ? 'Awaiting approval' : 'Ready for review', stamp: failed.length ? 'Needs reviewer approval' : 'Ready for review', warn: !!failed.length,
      lines: data.labels.map((l, k) => [l, data.stats[k]])};
  }
  function finish() {
    const current = window.F1_RENDER();
    if (current) reveal({stats: [...document.querySelectorAll('#stats strong')], blocks: [document.querySelector('#result .table-wrap')], rows: [...document.querySelectorAll('#rows tr')], ties: [...document.querySelectorAll('#ties .tie')]});
    return summary(current);
  }
  let editedResult = false;
  function syncResult() {
    if (!p.el.classList.contains('fin') && !editedResult) return;
    const current = window.F1_CALC();
    editedResult = !current;
    p.refresh(summary(current));
  }
  $('inputs').addEventListener('input', syncResult);
  $('inputs').addEventListener('change', syncResult);
  $('reset').addEventListener('click', () => { editedResult = false; p.idle(); });
  const go = () => { editedResult = false; data = window.F1_CALC(); if (!data) { internal = true; run.click(); internal = false; return; }
    $('result').hidden = true; $('download').disabled = true; p.play(lineFn, finish); };
  document.addEventListener('click', e => { if (!internal && e.target.closest && e.target.closest('#run')) { e.preventDefault(); e.stopImmediatePropagation(); go(); } }, true);
  p.onReplay(go);
  startRun(go);
}

/* ---------- demo/asc606-hardware ---------- */
if (document.getElementById('allocationRows') && document.getElementById('run')) {
  const $ = id => document.getElementById(id), run = $('run');
  const steps = [
    S('Contract', 'Read the Signed Contract', 'Contract C-1042 bundles hardware, a 12-month subscription and setup.', 'folder-tax-details', 'dest-tax-changes', 'Contract C-1042', ['Signed contract', 'SSP price list']),
    S('Allocate', 'Allocate by Standalone Price', 'The price is split across the three promises by relative standalone selling price.', 'research-rulebook', 'dest-owner-shares', 'Relative SSP', ['SSP policy']),
    S('Recognize', 'Recognize Revenue on the Evidence', 'Hardware on acceptance, subscription over the term, setup as it is completed.', 'system-invoices', 'dest-profit', 'Revenue to date', ['Shipment record', 'Acceptance certificate']),
    S('Inventory', 'Roll Forward Finished Goods', 'Built units, shipped units and the cost variance move through inventory.', 'system-records', 'report-trial-balance', 'Finished goods', ['Build cost report']),
    S('Entries', 'Prepare Entries for Approval', 'Journal entries are drafted. Nothing posts until a person approves.', 'report-trial-balance', 'system-accounting', 'Proposed journal entries', ['Subscription log'])];
  const outs = ['outHardware', 'outRevenue', 'outLiability', 'outEnding'].map($);
  const view = $('view-workflow'), hideEls = () => [outs[0].closest('.stat-grid'), ...view.querySelectorAll('.section-title, .table-wrap'), $('journal')].filter(Boolean);
  const mount = document.querySelector('[role="tablist"]') || outs[0].closest('.card');
  const p = player(mount, {machine: 'Accounting Machine', company: 'Demo hardware company · Contract C-1042', deliverable: 'dest-profit', steps, narr: NARR.asc, narrKey: 'asc'});
  const cells = sel => [...document.querySelectorAll(sel)].map(tr => [...tr.children].map(td => td.textContent.trim()));
  const money = v => new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(Number(v) || 0);
  let L = [];
  function snapshotLines() { run.click(); // compute with the current inputs
    const alloc = cells('#allocationRows tr').filter(r => r.length >= 4), inv = cells('#inventoryRows tr').filter(r => r.length >= 3);
    L = [
      [['Transaction price', money($('price').value)], ['Hardware units', $('units').value], ['Subscription months delivered', $('months').value]],
      alloc.slice(0, 4).map(r => [r[0] + ' allocated', r[2], /total/i.test(r[0]) ? 'ok' : '']),
      alloc.slice(0, 4).map(r => [r[0] + ' recognized', r[3]]),
      inv.slice(0, 5).map(r => [r[0], r[2]]),
      [['Remaining contract liability', outs[2].textContent], ['Journal entries', 'Proposed · needs approval', 'warn']]];
  }
  function summary() {
    const finalLines = [...document.querySelectorAll('.stat')].slice(0, 4).map(s => [s.querySelector('label').textContent.replace('*', ''), s.querySelector('strong').textContent]);
    return {title: 'Ready for a Person to Review', text: 'The allocation foots to the contract price. Proposed entries wait for the accounting owner to approve.', cap: 'Awaiting approval', stamp: 'Proposed · needs approval', warn: false, lines: finalLines};
  }
  function finish() {
    run.click();
    hideEls().forEach(n => n.classList.remove('f1s-wait'));
    reveal({stats: outs, blocks: [...view.querySelectorAll('.table-wrap')], rows: [...document.querySelectorAll('#allocationRows tr, #inventoryRows tr')]});
    return summary();
  }
  const go = () => { snapshotLines(); hideEls().forEach(n => n.classList.add('f1s-wait')); p.play(i => L[i], finish); };
  p.onReplay(go);
  function editResult() {
    if (p.el.classList.contains('go')) p.idle();
    run.click();
    hideEls().forEach(n => n.classList.remove('f1s-wait'));
    p.refresh(summary());
  }
  view.addEventListener('input', editResult);
  $('reset').addEventListener('click', editResult);
  run.addEventListener('click', () => {
    if (p.el.classList.contains('fin')) p.refresh(summary());
  });
  startRun(go);
}
})();
