/* F1 auto-run stage. The demo starts by itself, source files move into the machine step by step,
   then the computed results count up and slide in. Used by engines/*.html and demo/asc606-hardware.
   Calculations stay in each page's own script; this file only stages and reveals them. */
(function () {
'use strict';
const STEP_MS = 1250, START_MS = 900;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 150) : ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let touched = false, glideId = 0;
['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, () => { touched = true; glideId++; }, {passive: true}));
function glide(to) { const id = ++glideId, from = scrollY, t0 = performance.now(), dur = reduce ? 0 : 750;
  (function f(t) { if (id !== glideId) return; const k = dur ? Math.min(1, (t - t0) / dur) : 1; scrollTo(0, from + (to - from) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); if (k < 1) requestAnimationFrame(f); })(t0); }
function follow(el) { if (touched || !el) return; const r = el.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * 0.45) glide(Math.max(0, scrollY + r.top - 70)); }

function stage(mount, o) {
  const el = document.createElement('section');
  el.className = 'f1s'; el.setAttribute('aria-label', 'Automated run');
  el.innerHTML = '<div class="f1s-head"><span class="f1s-live"><i></i>Auto run</span><span class="f1s-msg" aria-live="polite">Loading the source files…</span><button class="f1s-replay" type="button" hidden>&#8635; Watch again</button></div>' +
    '<div class="f1s-floor"><div class="f1s-src">' + o.docs.map(d => '<div class="f1s-doc"><div><b>' + esc(d[0]) + '</b><span>' + esc(d[1]) + '</span></div></div>').join('') + '</div>' +
    '<div class="f1s-pipe f1s-p1"><span></span><span></span><span></span></div><div class="f1s-core"><div class="f1s-ring"></div><div class="f1s-ring2"></div><div class="f1s-chip">F1<small>0%</small></div></div><div class="f1s-pipe f1s-p2"><span></span><span></span><span></span></div>' +
    '<div class="f1s-out"><div class="f1s-sheet"><h4>' + esc(o.sheet) + '</h4>' + '<div class="f1s-line"><i></i><i></i></div>'.repeat(5) + '</div><div class="f1s-stamp">' + esc(o.stamp || 'Ready for review') + '</div></div></div>' +
    '<div class="f1s-steps" style="--n:' + o.steps.length + '">' + o.steps.map((s, i) => '<div class="f1s-step"><b>STEP ' + (i + 1) + '</b>' + esc(s) + '</div>').join('') + '</div><div class="f1s-bar"><i></i></div>';
  mount.parentNode.insertBefore(el, mount);
  const q = s => el.querySelectorAll(s), msg = el.querySelector('.f1s-msg'), pct = el.querySelector('.f1s-chip small'), bar = el.querySelector('.f1s-bar i'), replay = el.querySelector('.f1s-replay');
  const docs = q('.f1s-doc'), lines = q('.f1s-line'), steps = q('.f1s-step'), n = o.steps.length;
  return {
    el, replay,
    reset() { el.classList.remove('f1s-go', 'f1s-fin'); replay.hidden = true; docs.forEach(d => d.className = 'f1s-doc'); lines.forEach(l => l.classList.remove('fill')); steps.forEach(s => s.className = 'f1s-step'); bar.style.width = '0'; pct.textContent = '0%'; msg.textContent = 'Loading the source files…'; },
    step(i) {
      el.classList.add('f1s-go'); el.classList.remove('f1s-fin');
      steps.forEach((s, k) => s.className = 'f1s-step' + (k < i ? ' ok' : k === i ? ' on' : ''));
      msg.textContent = 'Step ' + (i + 1) + ' of ' + n + ' · ' + o.steps[i];
      docs.forEach((d, k) => { const at = Math.floor(k * n / docs.length); d.className = 'f1s-doc' + (at < i ? ' eaten' : at === i ? ' on' : ''); });
      setTimeout(() => docs.forEach((d, k) => { if (Math.floor(k * n / docs.length) === i) d.className = 'f1s-doc eaten'; }), reduce ? 0 : STEP_MS * 0.55);
      lines.forEach((l, k) => l.classList.toggle('fill', k < Math.ceil((i + 1) * lines.length / n)));
      const p = Math.round((i + 1) / n * 100); bar.style.width = p + '%'; pct.textContent = p + '%';
    },
    done(text) { el.classList.remove('f1s-go'); el.classList.add('f1s-fin'); steps.forEach(s => s.className = 'f1s-step ok'); docs.forEach(d => d.className = 'f1s-doc filed'); lines.forEach(l => l.classList.add('fill')); bar.style.width = '100%'; pct.textContent = '100%'; msg.textContent = text; replay.hidden = false; }
  };
}

// Count a figure up from zero to the exact computed text, then leave the exact text in place.
function countUp(node, delay) {
  const final = node.textContent, m = final.match(/-?\$?\d[\d,]*(?:\.\d+)?/);
  node.classList.remove('f1s-pop'); void node.offsetWidth; node.style.animationDelay = delay + 'ms'; node.classList.add('f1s-pop');
  if (!m || reduce) return;
  const tok = m[0], neg = tok[0] === '-', dollar = tok.includes('$'), target = Math.abs(parseFloat(tok.replace(/[^\d.]/g, ''))), dec = (tok.split('.')[1] || '').length;
  if (!isFinite(target) || target === 0) return;
  const fmt = v => (neg ? '-' : '') + (dollar ? '$' : '') + v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec});
  const t0 = performance.now() + delay, dur = 1100;
  node.textContent = final.replace(tok, fmt(0));
  setTimeout(() => { node.textContent = final; }, delay + dur + 120); // exact figure even if animation frames are paused
  (function tick(t) { const k = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
    if (node.textContent === final && k > 0) return; node.textContent = k < 1 ? final.replace(tok, fmt(target * e)) : final; if (k < 1) requestAnimationFrame(tick); })(performance.now());
}
function reveal(parts) {
  (parts.stats || []).forEach((n, i) => countUp(n, i * 140));
  let d = 380;
  (parts.blocks || []).forEach(b => { b.classList.remove('f1s-sweep'); void b.offsetWidth; b.classList.add('f1s-sweep'); });
  (parts.rows || []).forEach(r => { r.classList.remove('f1s-in'); void r.offsetWidth; r.style.animationDelay = (d += 70) + 'ms'; r.classList.add('f1s-in'); });
  (parts.ties || []).forEach(t => { t.classList.remove('f1s-pop'); void t.offsetWidth; t.style.animationDelay = (d += 110) + 'ms'; t.classList.add('f1s-pop'); });
}

/* ---------- engines/*.html (demo.js drives the steps and fires f1:step / f1:done) ---------- */
const DOCS = {
  close: {sheet: 'Close checklist', docs: [['Bank statement', 'Oct 2026 · operating'], ['AR subledger', 'Aging detail'], ['Inventory report', 'Finished goods'], ['Accrual support', 'Warranty · freight RNI'], ['Payroll register', 'Benefits included'], ['General ledger', 'Trial balance']]},
  workpaper: {sheet: 'Lead schedules', docs: [['Prior-year workpapers', 'Carry-down source'], ['Trial balance', 'Unadjusted'], ['AR detail', 'Open invoices'], ['Warranty reserve calc', 'Liability lead'], ['Freight accrual', 'Received not invoiced']]},
  triangulate: {sheet: 'Control test results', docs: [['ERP extract', 'Source A'], ['General ledger', 'Source B'], ['Bank / vendor evidence', 'Source C'], ['Serial count sheet', 'Lot 6C'], ['Journal approvals', 'JE-1087']]},
  investor: {sheet: 'Investor package', docs: [['JV income statement', 'Monthly'], ['JV balance sheet', 'Month-end'], ['Operating agreement', 'Ownership %'], ['Distribution log', 'Cash paid'], ['Investment ledger', 'Opening balance']]},
  rollforward: {sheet: 'Mapped trial balance', docs: [['Prior trial balance', 'Opening balances'], ['GL activity', 'Debits and credits'], ['ERP chart of accounts', 'Mapping table'], ['Independent TB', 'Source tie-out']]},
  expense: {sheet: 'Coded card statement', docs: [['Card statement', 'Monthly feed'], ['Receipts', 'Matched images'], ['Expense policy', 'Meal limit'], ['Approvals', 'Manager sign-off']]}
};
const slug = document.body.dataset.demo;
if (slug && DOCS[slug] && document.getElementById('run') && document.getElementById('process')) {
  const $ = id => document.getElementById(id), run = $('run');
  const steps = [...document.querySelectorAll('#process .step b')].map(b => b.textContent);
  window.F1_STEP_MS = STEP_MS;
  document.body.classList.add('f1s-on');
  const ctl = stage($('process'), {steps, docs: DOCS[slug].docs, sheet: DOCS[slug].sheet});
  document.addEventListener('f1:step', e => { if (e.detail === 0) ctl.reset(); ctl.step(e.detail); follow(ctl.el); });
  document.addEventListener('f1:done', () => {
    const failed = !!document.querySelector('#ties .tie.failed');
    ctl.done(failed ? 'Done · exceptions routed to a reviewer' : 'Done · every tie-out check passed');
    ctl.el.querySelector('.f1s-stamp').textContent = failed ? 'Needs reviewer approval' : 'Ready for review';
    reveal({stats: [...document.querySelectorAll('#stats strong')], blocks: [document.querySelector('#result .table-wrap')], rows: [...document.querySelectorAll('#rows tr')], ties: [...document.querySelectorAll('#ties .tie')]});
    setTimeout(() => follow($('result')), reduce ? 0 : 2200);
  });
  ctl.replay.addEventListener('click', () => { touched = false; run.click(); });
  setTimeout(() => { if (!run.disabled && run.textContent === 'Run') run.click(); }, START_MS);
}

/* ---------- demo/asc606-hardware (runs its own steps, then the page's calculate) ---------- */
if (document.getElementById('allocationRows') && document.getElementById('run')) {
  const $ = id => document.getElementById(id), run = $('run');
  const steps = ['Read contract C-1042 and SSP list', 'Allocate price by relative SSP', 'Recognize on acceptance and over the term', 'Roll forward finished goods and COGS', 'Prepare journal entries for approval'];
  const outs = ['outHardware', 'outRevenue', 'outLiability', 'outEnding'].map($);
  const blocks = [...document.querySelectorAll('#view-workflow .table-wrap'), $('journal')];
  const mount = outs[0].closest('.stat-grid');
  const ctl = stage(mount, {steps, sheet: 'Revenue schedule', stamp: 'Proposed · needs approval', docs: [['Signed contract', 'C-1042 · 3 obligations'], ['SSP price list', 'Approved policy'], ['Shipment record', 'Hardware units'], ['Acceptance certificate', 'Control transfer'], ['Build cost report', 'Standard vs actual'], ['Subscription log', 'Service months']]});
  let token = 0;
  async function play() {
    const my = ++token; ctl.reset();
    [...outs, ...blocks].forEach(n => n.classList.add('f1s-wait'));
    follow(ctl.el);
    for (let i = 0; i < steps.length; i++) { if (my !== token) return; ctl.step(i); follow(ctl.el); await sleep(STEP_MS); }
    if (my !== token) return;
    run.click();
    [...outs, ...blocks].forEach(n => n.classList.remove('f1s-wait'));
    const status = $('runStatus').textContent || '';
    ctl.done(/review|flag|hold|missing/i.test(status) ? 'Done · flags routed to a reviewer' : 'Done · allocation foots to the contract price');
    reveal({stats: outs, blocks, rows: [...document.querySelectorAll('#allocationRows tr, #inventoryRows tr')]});
    setTimeout(() => follow(outs[0].closest('.card')), reduce ? 0 : 2400);
  }
  ctl.replay.addEventListener('click', () => { touched = false; play(); });
  // A visitor who edits an input or presses Recalculate takes over; the auto run stops.
  document.querySelectorAll('#view-workflow input').forEach(i => i.addEventListener('input', () => { token++; [...outs, ...blocks].forEach(n => n.classList.remove('f1s-wait')); }));
  setTimeout(play, START_MS);
}
})();
