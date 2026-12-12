/* F1 Finance · more machine demos (Dec 12). Each entry: spec (page copy and inputs), calc (the real
   calculation, integer cents), eng (the recorded-run steps), narr (spoken lines). Loaded before demo.js
   and showcase.js, which pick these up by the page's data-demo slug. All records are fictional. */
(function () {
'use strict';
const M = window.F1_MORE = {};
const pctf = (p, d) => (p * 100).toFixed(d == null ? 1 : d) + '%';
const sd = (usd, d) => (d > 0 ? '+' : d < 0 ? '−' : '') + usd(Math.abs(d));
const near = (a, b) => Math.abs(a - b) <= 2 ? b : a; // cent rounding

/* ---------------- 1. Consolidation and intercompany ---------------- */
M.consol = {
  dur: [12.79,7.44,11.62,9.62],
  spec: {title: 'Multi-Entity Consolidation', eyebrow: 'Close · consolidation and intercompany', lede: 'Translate three entities into USD, match every intercompany balance, eliminate what agrees and route what does not.', badge: 'Three entities · Demo',
    inputs: [['period', 'Consolidation month', 'month', '2026-10'], ['gbp', 'GBP → USD closing rate', 'number', '1.27'], ['cad', 'CAD → USD closing rate', 'number', '0.73'], ['tol', 'Intercompany tolerance (USD)', 'number', '500']],
    steps: ['Read the entity trial balances', 'Translate to USD', 'Match intercompany balances', 'Eliminate and consolidate']},
  calc(v, h) {
    const {usd, sum, cents, check, pack} = h, g = Number(v.gbp), c = Number(v.cad), tol = cents(v.tol);
    const L = [['Revenue · third party', 8400000, 3100000, 2600000, 'pl'], ['Intercompany revenue', 1420000, 0, 0, 'ic-rev'], ['Operating expenses', -6900000, -1650000, -1900000, 'pl'],
      ['Intercompany expense', 0, -1000000, -200000, 'ic-exp'], ['Cash', 2100000, 620000, 480000, 'bs'], ['Intercompany receivable', 873000, 0, 0, 'ic-ar'],
      ['Other assets', 9400000, 2800000, 1950000, 'bs'], ['Intercompany payable', 0, -400000, -500000, 'ic-ap'], ['Liabilities', -3200000, -900000, -700000, 'bs']];
    const tr = r => [cents(r[1]), Math.round(r[2] * g * 100), Math.round(r[3] * c * 100)];
    const pairs = [['UK Ltd · management fees', cents(1270000), Math.round(1000000 * g * 100), 'P&L'], ['Canada Inc · management fees', cents(150000), Math.round(200000 * c * 100), 'P&L'],
      ['UK Ltd · receivable / payable', cents(508000), Math.round(400000 * g * 100), 'Balance sheet'], ['Canada Inc · receivable / payable', cents(365000), Math.round(500000 * c * 100), 'Balance sheet']];
    const res = pairs.map(p => ({n: p[0], parent: p[1], sub: p[2], kind: p[3], diff: p[1] - p[2], ok: Math.abs(p[1] - p[2]) <= tol}));
    const elimPL = sum(res.filter(r => r.kind === 'P&L' && r.ok).map(r => r.parent)), elimBS = sum(res.filter(r => r.kind !== 'P&L' && r.ok).map(r => r.parent));
    const rows = [], cons = {}, isPL = r => r[4] === 'pl' || r[4] === 'ic-rev' || r[4] === 'ic-exp';
    L.forEach(r => { const t = tr(r); let e = 0;
      if (r[4] === 'ic-rev') e = -elimPL; if (r[4] === 'ic-exp') e = elimPL; if (r[4] === 'ic-ar') e = -elimBS; if (r[4] === 'ic-ap') e = elimBS;
      const tot = sum(t) + e; cons[r[0]] = tot; rows.push([r[0], usd(t[0]), usd(t[1]), usd(t[2]), e ? usd(e) : '—', usd(tot)]); });
    const ni = sum(L.filter(isPL).map(r => cons[r[0]])), ent = i => sum(L.filter(isPL).map(r => tr(r)[i]));
    rows.push(['Net income', usd(ent(0)), usd(ent(1)), usd(ent(2)), '—', usd(ni)]);
    const bad = res.filter(r => !r.ok), rev = cons['Revenue · third party'] + cons['Intercompany revenue'];
    const checks = [...res.map(r => check('Intercompany ' + r.n + ' agrees', r.ok ? 0 : Math.abs(r.diff), 0, r.ok ? '' : 'Difference ' + usd(Math.abs(r.diff)) + ' held for the entity controllers', 'USD')),
      check('Consolidated net income = entity total less eliminations', ni, ent(0) + ent(1) + ent(2))];
    const r = pack(['Consolidated revenue', 'Consolidated net income', 'Intercompany exceptions'], [usd(rev), usd(ni), String(bad.length)], ['Line', 'US Parent (USD)', 'UK Ltd (USD)', 'Canada Inc (USD)', 'Eliminations', 'Consolidated'], rows, checks,
      'Period ' + v.period + '. UK at ' + g + ' and Canada at ' + c + ' USD per unit. Matched intercompany balances are eliminated; anything outside the ' + usd(tol) + ' tolerance is held, not forced. Eliminations are proposed for approval.');
    r.x = {steps: [
      [['US Parent', 'USD trial balance'], ['UK Ltd', 'GBP trial balance'], ['Canada Inc', 'CAD trial balance'], ['Accounts read', String(L.length * 3)]],
      [['GBP → USD', String(g)], ['CAD → USD', String(c)], ['UK revenue in USD', usd(Math.round(3100000 * g * 100))], ['Canada revenue in USD', usd(Math.round(2600000 * c * 100))]],
      res.map(x => [x.n, x.ok ? 'Agrees · ' + usd(x.parent) : 'Off by ' + usd(Math.abs(x.diff)), x.ok ? 'ok' : 'warn']),
      [['Revenue / expense eliminated', usd(elimPL)], ['Receivable / payable eliminated', usd(elimBS)], ['Consolidated net income', usd(ni), 'ok'], ['Held for review', String(bad.length), bad.length ? 'warn' : 'ok']]]};
    return r;
  },
  eng: {machine: 'Accounting Machine', company: 'Demo group · three entities · October 2026', deliverable: 'dest-profit', steps: [
    ['Entities', 'Read the Entity Trial Balances', 'US Parent in dollars, UK Ltd in pounds and Canada Inc in Canadian dollars.', 'folder-this-year', 'system-accounting', 'Three trial balances', ['US Parent TB', 'UK Ltd TB', 'Canada Inc TB']],
    ['Translate', 'Translate Everything to USD', 'Each entity is translated at the month’s closing rate.', 'system-accounting', 'dest-starting-figures', 'USD figures', ['FX rate table']],
    ['Match', 'Match Every Intercompany Balance', 'Both sides of every intercompany balance must agree within tolerance.', 'reconciliation', 'dest-checks', 'Intercompany match', ['Intercompany register']],
    ['Eliminate', 'Eliminate and Consolidate', 'Matched balances are eliminated. Differences are held for the entity controllers.', 'report-trial-balance', 'dest-review-package', 'Consolidated statements', ['Elimination entries']]]},
  narr: ['Step one. The machine reads three trial balances: the US parent in dollars, the UK company in pounds, and the Canadian company in Canadian dollars.',
    'Step two. Each entity is translated into US dollars at the month’s closing rate.',
    'Step three. Every intercompany balance is matched, both sides, within tolerance. One management fee is four thousand dollars apart.',
    'Step four. Matched balances are eliminated and the group consolidates. The difference is held for the entity controllers.']
};

/* ---------------- 2. Lease accounting, ASC 842 ---------------- */
M.lease = {
  dur: [9.62,12.00,13.13,12.26],
  spec: {title: 'Lease Accounting · ASC 842', eyebrow: 'Leases · right-of-use asset and liability', lede: 'Classify the lease, measure the liability at the present value of the payments, and build the monthly schedule to the reporting date.', badge: 'Warehouse lease · Demo',
    inputs: [['period', 'Reporting month', 'month', '2026-10'], ['rate', 'Incremental borrowing rate (%)', 'number', '6'], ['pay', 'Monthly payment (USD)', 'number', '12000'], ['term', 'Lease term (months)', 'number', '36']],
    steps: ['Read the lease agreement', 'Classify the lease', 'Measure the liability and ROU asset', 'Build the schedule to period end']},
  calc(v, h) {
    const {usd, sum, cents, check, pack} = h, r = Number(v.rate) / 1200, pay = cents(v.pay), n = Math.max(1, Math.min(1200, Math.round(Number(v.term))));
    const start = [2026, 1], [py, pm] = v.period.split('-').map(Number), k = Math.max(0, Math.min(n, (py - start[0]) * 12 + pm - start[1] + 1));
    const pv = Math.round(r ? pay * (1 - Math.pow(1 + r, -n)) / r : pay * n), fv = 400000000, life = 120;
    const sched = []; let bal = pv, rou = pv;
    for (let i = 1; i <= n; i++) { const int = i === n ? pay - bal : Math.round(bal * r), prin = pay - int; bal -= prin; const amort = pay - int; rou -= amort; sched.push({i, int, prin, bal, amort, rou}); }
    const ym = i => { const t = start[1] - 1 + i - 1; return (start[0] + Math.floor(t / 12)) + '-' + String(t % 12 + 1).padStart(2, '0'); };
    const now = k ? sched[k - 1] : {bal: pv, rou: pv}, cur = Math.min(now.bal, sum(sched.slice(k, k + 12).map(s => s.prin)));
    const pvPct = pv / fv, termPct = n / life, finance = pvPct >= 0.9 || termPct >= 0.75;
    const rows = sched.slice(0, Math.max(k, 1)).map(s => [ym(s.i), usd(pay), usd(s.int), usd(s.prin), usd(s.bal), usd(s.amort), usd(s.rou)]);
    const checks = [check('Principal over the full term = initial liability', sum(sched.map(s => s.prin)), pv), check('Liability is zero at the end of the term', sched[n - 1].bal, 0),
      check('Straight-line lease cost = total payments', sum(sched.map(s => s.int + s.amort)), pay * n), check('Current + noncurrent = lease liability', cur + (now.bal - cur), now.bal),
      check('Classification and discount rate signed off', 1, 0, 'Needs the controller’s sign-off', 'items')];
    const res = pack(['Initial lease liability', 'Liability at ' + v.period, 'ROU asset at ' + v.period], [usd(pv), usd(now.bal), usd(now.rou)], ['Month', 'Payment', 'Interest', 'Principal', 'Lease liability', 'ROU amortization', 'ROU asset'], rows, checks,
      'Commenced 2026-01, payments in arrears. ' + (finance ? 'Finance' : 'Operating') + ' lease: present value is ' + pctf(pvPct) + ' of fair value and the term is ' + pctf(termPct) + ' of the economic life. Current portion ' + usd(cur) + ', noncurrent ' + usd(now.bal - cur) + '.');
    res.x = {steps: [
      [['Monthly payment', usd(pay)], ['Term', n + ' months'], ['Commencement', '2026-01'], ['Fair value of the space', usd(fv)]],
      [['PV ÷ fair value', pctf(pvPct), pvPct < 0.9 ? 'ok' : 'warn'], ['Term ÷ economic life', pctf(termPct), termPct < 0.75 ? 'ok' : 'warn'], ['Ownership transfer or purchase option', 'None', 'ok'], ['Classification', finance ? 'Finance lease' : 'Operating lease', 'ok']],
      [['Discount rate', v.rate + '% a year'], ['Lease liability (PV of ' + n + ' payments)', usd(pv), 'ok'], ['Right-of-use asset', usd(pv), 'ok']],
      [['Months elapsed', String(k)], ['Lease liability', usd(now.bal)], ['Current portion', usd(cur)], ['ROU asset', usd(now.rou)], ['Controller sign-off', 'Needed', 'warn']]]};
    return res;
  },
  eng: {machine: 'Accounting Machine', company: 'Demo hardware company · warehouse lease', deliverable: 'dest-starting-figures', steps: [
    ['Lease', 'Read the Lease Agreement', 'Payments, term, options and the commencement date.', 'folder-tax-details', 'system-records', 'Lease abstract', ['Signed lease', 'Lease abstract']],
    ['Classify', 'Classify the Lease', 'The classification tests decide operating or finance.', 'research-rulebook', 'research-verified', 'Classification tests', ['ASC 842-10-25-2']],
    ['Measure', 'Measure the Liability and ROU Asset', 'Present value of the payments at the incremental borrowing rate.', 'system-accounting', 'dest-starting-figures', 'Initial measurement', ['Borrowing rate memo']],
    ['Schedule', 'Build the Schedule to Period End', 'Interest, principal and ROU amortization, month by month.', 'report-trial-balance', 'dest-review-package', 'Lease schedule', ['GL lease accounts']]]},
  narr: ['Step one. The machine reads the warehouse lease: thirty-six monthly payments of twelve thousand dollars, starting in January.',
    'Step two. The classification tests run. No ownership transfer, and the term and present value are below the thresholds, so it is an operating lease.',
    'Step three. The liability is measured at the present value of the payments, at the incremental borrowing rate. The right-of-use asset starts at the same amount.',
    'Step four. The schedule rolls forward month by month to October, with the current portion split out. The classification waits for the controller’s sign-off.']
};

/* ---------------- 3. Income tax provision, ASC 740 ---------------- */
M.provision = {
  dur: [8.69,9.19,8.74,13.13],
  spec: {title: 'Income Tax Provision · ASC 740', eyebrow: 'Tax · current and deferred provision', lede: 'Build current and deferred tax from book income, then prove the effective rate with a full rate reconciliation.', badge: 'Hardware company · Demo',
    inputs: [['period', 'Year end', 'month', '2026-12'], ['pretax', 'Pretax book income (USD)', 'number', '5000000'], ['state', 'Blended state rate (%)', 'number', '4']],
    steps: ['Read book income and adjustments', 'Compute current tax', 'Compute deferred tax', 'Reconcile the effective rate']},
  calc(v, h) {
    const {usd, sum, cents, check, pack} = h, pre = cents(v.pretax), st = Number(v.state) / 100, fed = 0.21, bl = fed + st * (1 - fed);
    const perm = [['Meals · 50% not deductible', 3000000], ['Penalties and fines', 1500000], ['Tax-exempt interest', -4000000]];
    const temp = [['Depreciation · tax over book', -42000000], ['Warranty reserve increase', 12400000], ['Stock compensation', 18000000], ['Deferred revenue', 9000000]];
    const P = sum(perm.map(x => x[1])), T = sum(temp.map(x => x[1])), taxable = pre + P + T;
    const curFed = Math.round(taxable * fed), curSt = Math.round(taxable * st), curFedNet = Math.round(taxable * st * fed), current = curFed + curSt - curFedNet;
    const deferred = -Math.round(T * bl), total = current + deferred, etr = pre ? total / pre : 0, paid = 100000000, rp = x => pre ? pctf(x / pre, 2) : '—';
    const rec = [['Federal statutory rate 21%', Math.round(pre * fed)], ['State tax, net of federal benefit', Math.round(pre * st * (1 - fed))], ...perm.map(x => [x[0], Math.round(x[1] * bl)])];
    const recTot = sum(rec.map(x => x[1])), roundAdj = total - recTot;
    const rows = [...rec.map(x => [x[0], usd(x[1]), rp(x[1])]), ...(roundAdj ? [['Rounding', usd(roundAdj), rp(roundAdj)]] : []), ['Total provision', usd(total), rp(total)],
      ['Current tax', usd(current), ''], ['Deferred tax (benefit)', usd(deferred), ''], ...temp.map(x => ['Deferred · ' + x[0], usd(-Math.round(x[1] * bl)), ''])];
    const checks = [check('Rate reconciliation = total provision', recTot + roundAdj, total), check('Current + deferred = (pretax + permanent items) × blended rate', near(total, Math.round((pre + P) * bl)), Math.round((pre + P) * bl)),
      check('Estimated payments cover the current tax', Math.max(0, current - paid), 0, current > paid ? 'Balance due of ' + usd(current - paid) + ' for the tax manager' : '', 'USD')];
    const r = pack(['Total provision', 'Effective tax rate', 'Current tax still due'], [usd(total), rp(total), usd(Math.max(0, current - paid))], ['Rate reconciliation item', 'Amount', 'Rate'], rows, checks,
      'Year ending ' + v.period + '. Federal 21% and a blended state rate of ' + v.state + '%, state deductible for federal. Estimated payments of ' + usd(paid) + ' were made. The provision is prepared for review by the tax manager.');
    r.x = {steps: [
      [['Pretax book income', usd(pre)], ['Permanent differences', usd(P)], ['Temporary differences', usd(T)], ['Taxable income', usd(taxable), 'ok']],
      [['Federal 21%', usd(curFed)], ['State ' + v.state + '%', usd(curSt)], ['Federal benefit of state', '−' + usd(curFedNet)], ['Current tax', usd(current), 'ok']],
      [...temp.map(x => [x[0], usd(-Math.round(x[1] * bl))]), ['Deferred tax', usd(deferred), 'ok']],
      [['Statutory rate', '21.00%'], ['Effective rate', rp(total), 'ok'], ['Rate reconciliation ties', usd(total), 'ok'], ['Balance due', usd(Math.max(0, current - paid)), current > paid ? 'warn' : 'ok']]]};
    return r;
  },
  eng: {machine: 'Tax Machine', company: 'Demo hardware company · tax year 2026', deliverable: 'dest-tax-changes', steps: [
    ['Book income', 'Read Book Income and Adjustments', 'Pretax income, permanent items and temporary differences.', 'folder-this-year', 'system-accounting', 'Book-to-tax schedule', ['Income statement', 'Fixed asset tax report']],
    ['Current', 'Compute the Current Tax', 'Federal and state tax on taxable income.', 'research-rulebook', 'dest-tax-changes', 'Current provision', ['Tax rate table']],
    ['Deferred', 'Compute the Deferred Tax', 'Each temporary difference times the blended rate.', 'system-records', 'dest-starting-figures', 'Deferred roll', ['Deferred tax inventory']],
    ['Rate rec', 'Reconcile the Effective Rate', 'Statutory rate to effective rate, line by line.', 'reconciliation', 'dest-review-package', 'Rate reconciliation', ['Prior-year provision']]]},
  narr: ['Step one. The machine reads pretax book income, then the permanent and temporary differences, to reach taxable income.',
    'Step two. Current tax is computed: federal at twenty-one percent, plus state, net of the federal benefit.',
    'Step three. Each temporary difference is multiplied by the blended rate to build the deferred tax.',
    'Step four. The statutory rate is reconciled to the effective rate, line by line. A balance due on the estimates is flagged for the tax manager.']
};

/* ---------------- 4. Multi-state sales tax ---------------- */
M.salestax = {
  dur: [9.19,11.86,7.30,12.70],
  spec: {title: 'Multi-State Sales Tax · Nexus & Returns', eyebrow: 'Tax · economic nexus and monthly returns', lede: 'Test economic nexus state by state, compute the month’s tax due and reconcile it to what the billing system collected.', badge: 'Online seller · Demo',
    inputs: [['period', 'Return month', 'month', '2026-10'], ['warn', 'Nexus early warning (% of threshold)', 'number', '80'], ['tol', 'Collection tolerance (USD)', 'number', '25']],
    steps: ['Read sales by state', 'Test economic nexus', 'Compute tax due', 'Reconcile to the billing system']},
  calc(v, h) {
    const {usd, sum, cents, check, pack} = h, w = Number(v.warn) / 100, tol = cents(v.tol);
    // [state, trailing-12 sales, threshold (demo), registered, month taxable sales, rate %, collected USD]
    const S = [['Washington', 182000000, 10000000, true, 15800000, 9.2, 14536], ['California', 61000000, 50000000, true, 5200000, 8.75, 4550], ['Texas', 44000000, 50000000, false, 3600000, 8.25, 0],
      ['Colorado', 14200000, 10000000, true, 1250000, 7.7, 900], ['Florida', 10400000, 10000000, false, 900000, 7.0, 0], ['Oregon', 22000000, 0, false, 1800000, 0, 0]];
    const R = S.map(s => { const none = s[2] === 0, nexus = !none && s[1] >= s[2], warnS = !none && !nexus && s[1] >= s[2] * w, due = s[3] ? Math.round(s[4] * s[5] / 100) : 0, coll = cents(s[6]);
      return {n: s[0], t12: s[1], thr: s[2], reg: s[3], sales: s[4], rate: s[5], due, coll, diff: coll - due, none, nexus, warnS, act: nexus && !s[3]}; });
    const rows = R.map(x => [x.n, usd(x.t12), x.none ? 'No sales tax' : usd(x.thr), x.none ? '—' : x.nexus ? 'Nexus' : x.warnS ? 'Approaching' : 'Below', x.reg ? 'Registered' : x.act ? 'Register now' : 'Not required',
      usd(x.sales), x.rate ? x.rate + '%' : '—', usd(x.due), usd(x.coll), x.reg ? sd(usd, x.diff) : '—']);
    const due = sum(R.map(x => x.due)), act = R.filter(x => x.act), off = R.filter(x => x.reg && Math.abs(x.diff) > tol);
    const checks = [...R.filter(x => x.reg).map(x => check(x.n + ' collected = tax due', Math.abs(x.diff) > tol ? Math.abs(x.diff) : 0, 0, Math.abs(x.diff) > tol ? 'Under-collected ' + usd(Math.abs(x.diff)) + ', held for review' : '', 'USD')),
      check('States over threshold are registered', act.length, 0, act.length ? act.map(x => x.n).join(', ') + ' must register before the next filing' : '', 'states'),
      check('Month sales = GL revenue by ship-to state', sum(R.map(x => x.sales)), 28550000)];
    const r = pack(['Tax due this month', 'States with nexus', 'Action items'], [usd(due), String(R.filter(x => x.nexus).length), String(act.length + off.length)], ['State', 'Trailing 12-month sales', 'Threshold', 'Nexus', 'Registration', 'Month taxable sales', 'Rate', 'Tax due', 'Collected', 'Difference'], rows, checks,
      'Return month ' + v.period + '. Thresholds and rates are simplified demo values; real filings use each state’s current rules and local rates. States at ' + v.warn + '% of their threshold are watched. Returns are prepared, not filed.');
    r.x = {steps: [
      R.map(x => [x.n + ' · 12 months', usd(x.t12)]),
      R.filter(x => !x.none).map(x => [x.n, x.nexus ? (x.reg ? 'Nexus · registered' : 'Nexus · not registered') : x.warnS ? 'Approaching threshold' : 'Below threshold', x.act ? 'warn' : 'ok']),
      R.filter(x => x.reg).map(x => [x.n + ' ' + x.rate + '% × ' + usd(x.sales), usd(x.due)]),
      [['Tax due', usd(due)], ...R.filter(x => x.reg).map(x => [x.n + ' collected vs due', Math.abs(x.diff) > tol ? 'Short ' + usd(Math.abs(x.diff)) : 'Agrees', Math.abs(x.diff) > tol ? 'warn' : 'ok'])]]};
    return r;
  },
  eng: {machine: 'Tax Machine', company: 'Demo online seller · October 2026', deliverable: 'dest-review-package', steps: [
    ['Sales', 'Read Sales by Ship-To State', 'Twelve months of sales and this month’s taxable sales, state by state.', 'system-invoices', 'folder-this-year', 'Sales by state', ['Billing system export', 'GL revenue']],
    ['Nexus', 'Test Economic Nexus', 'Each state’s trailing sales against its threshold.', 'research-rulebook', 'research-verified', 'Nexus study', ['State threshold table']],
    ['Tax due', 'Compute the Tax Due', 'Taxable sales times the rate for every registered state.', 'system-accounting', 'dest-tax-changes', 'Return worksheets', ['Rate table']],
    ['Reconcile', 'Reconcile to the Billing System', 'Tax collected must equal tax due. Shortfalls and new registrations go to a person.', 'reconciliation', 'state-empty-inbox', 'Collected vs due', ['Billing tax report']]]},
  narr: ['Step one. The machine reads twelve months of sales by ship-to state, and this month’s taxable sales.',
    'Step two. Each state’s trailing sales are tested against its economic nexus threshold. Florida has just crossed it, and is not registered yet.',
    'Step three. Tax due is computed for every registered state: taxable sales times the rate.',
    'Step four. Tax collected by the billing system is reconciled to tax due. Colorado is short, and Florida needs registering. Both go to a person.']
};

/* ---------------- 5. Sales commissions, ASC 340-40 ---------------- */
M.commissions = {
  dur: [9.77,7.56,11.06,10.01],
  spec: {title: 'Sales Commissions · ASC 340-40', eyebrow: 'Revenue · costs to obtain a contract', lede: 'Calculate the month’s commissions, capitalize the incremental costs, expense the short contracts and roll the asset forward.', badge: 'Software company · Demo',
    inputs: [['period', 'Commission month', 'month', '2026-10'], ['rate', 'Commission rate (% of first-year value)', 'number', '10'], ['life', 'Amortization period (months)', 'number', '36']],
    steps: ['Read closed deals', 'Calculate commissions', 'Capitalize or expense', 'Roll the asset forward']},
  calc(v, h) {
    const {usd, sum, check, pack} = h, rate = Number(v.rate) / 100, life = Math.max(1, Math.round(Number(v.life)));
    const D = [['D-3101', 'Northwind Robotics', 'J. Ortiz', 24000000, 36, true], ['D-3102', 'Harbor Freight Labs', 'K. Lee', 9600000, 12, true], ['D-3103', 'Pinecrest Health', 'J. Ortiz', 18000000, 24, true],
      ['D-3104', 'Atlas Logistics', 'M. Chen', 31200000, 36, false], ['D-3105', 'Bluewater Schools', 'K. Lee', 6000000, 12, true]];
    const R = D.map(d => ({id: d[0], cust: d[1], rep: d[2], acv: d[3], term: d[4], com: Math.round(d[3] * rate), cap: d[4] > 12, ok: d[5]}));
    const opening = 124000000, openAmort = Math.round(opening / 30), adds = sum(R.filter(x => x.cap && x.ok).map(x => x.com)), exp = sum(R.filter(x => !x.cap && x.ok).map(x => x.com));
    const amort = openAmort + Math.round(adds / life / 2), ending = opening + adds - amort, held = R.filter(x => !x.ok), payable = sum(R.filter(x => x.ok).map(x => x.com));
    const rows = R.map(x => [x.id, x.cust, x.rep, usd(x.acv), x.term + ' months', usd(x.com), !x.ok ? 'Held · contract not countersigned' : x.cap ? 'Capitalize' : 'Expense · 12 months or less']);
    rows.push(['Asset roll-forward', '', '', '', '', '', 'Opening ' + usd(opening) + ' + additions ' + usd(adds) + ' − amortization ' + usd(amort) + ' = ' + usd(ending)]);
    const checks = [check('Capitalized + expensed = commissions payable', adds + exp, payable), check('Asset roll-forward foots', opening + adds - amort, ending),
      check('Every deal has a countersigned contract', held.length, 0, held.length ? held.map(x => x.id).join(', ') + ' held until the contract is countersigned' : '', 'deals')];
    const r = pack(['Commissions payable', 'Capitalized this month', 'Ending contract-cost asset'], [usd(payable), usd(adds), usd(ending)], ['Deal', 'Customer', 'Rep', 'First-year value', 'Term', 'Commission', 'Treatment'], rows, checks,
      'Month ' + v.period + '. Commission ' + v.rate + '% of first-year value. Contracts of 12 months or less use the practical expedient and are expensed. New costs amortize over ' + life + ' months, half a month in the month added. Prepared for approval.');
    r.x = {steps: [
      R.map(x => [x.id + ' · ' + x.cust, usd(x.acv)]),
      R.map(x => [x.rep + ' · ' + x.id, usd(x.com), x.ok ? '' : 'warn']),
      [['Capitalize (term over 12 months)', usd(adds), 'ok'], ['Expense (practical expedient)', usd(exp), 'ok'], ['Held', held.length + (held.length === 1 ? ' deal' : ' deals'), held.length ? 'warn' : 'ok']],
      [['Opening asset', usd(opening)], ['Additions', usd(adds)], ['Amortization', '−' + usd(amort)], ['Ending asset', usd(ending), 'ok']]]};
    return r;
  },
  eng: {machine: 'Accounting Machine', company: 'Demo software company · October 2026', deliverable: 'dest-starting-figures', steps: [
    ['Deals', 'Read the Month’s Closed Deals', 'Five deals from the CRM, with value, term and contract status.', 'system-records', 'folder-this-year', 'Closed deals', ['CRM export', 'Signed contracts']],
    ['Commissions', 'Calculate Each Rep’s Commission', 'The plan rate times first-year contract value.', 'research-rulebook', 'system-accounting', 'Commission calc', ['Commission plan']],
    ['Treatment', 'Capitalize or Expense', 'Over 12 months is capitalized. 12 months or less is expensed.', 'research-verified', 'dest-owner-shares', 'ASC 340-40 test', ['Accounting policy']],
    ['Roll-forward', 'Roll the Asset Forward', 'Opening plus additions less amortization.', 'report-trial-balance', 'dest-review-package', 'Contract-cost asset', ['GL contract costs']]]},
  narr: ['Step one. The machine reads the month’s five closed deals from the CRM, with their value, term and contract status.',
    'Step two. Each rep’s commission is calculated from the plan: the rate times first-year contract value.',
    'Step three. Contracts longer than twelve months are capitalized. Shorter ones are expensed. One deal is held, because its contract is not countersigned.',
    'Step four. The contract-cost asset rolls forward: opening balance, plus additions, less amortization.']
};

/* ---------------- 6. Stock compensation, ASC 718 ---------------- */
M.stockcomp = {
  dur: [10.01,9.60,10.56,9.26],
  spec: {title: 'Stock Compensation · ASC 718', eyebrow: 'Equity · RSU expense and forfeitures', lede: 'Recognize each grant’s fair value straight-line over its service period, and reverse expense when an employee leaves before vesting.', badge: 'Tech company · Demo',
    inputs: [['period', 'Expense month', 'month', '2026-10'], ['months', 'Service period (months)', 'number', '48']],
    steps: ['Read the grant register', 'Compute cumulative expense', 'Process forfeitures', 'Book the month’s entry']},
  calc(v, h) {
    const {usd, sum, check, pack} = h, n = Math.max(1, Math.round(Number(v.months))), [py, pm] = v.period.split('-').map(Number);
    const G = [['RSU-101', 'A. Novak', 40000, 1850, '2024-03', null], ['RSU-114', 'B. Haddad', 24000, 2240, '2025-01', null], ['RSU-122', 'C. Park', 3000, 2600, '2025-12', '2026-10'],
      ['RSU-130', 'D. Moreno', 30000, 2975, '2026-02', null], ['RSU-138', 'E. Singh', 16000, 3120, '2026-07', null]];
    const el = ym => { const [y, m] = ym.split('-').map(Number); return (py - y) * 12 + pm - m + 1; };
    const R = G.filter(g => el(g[4]) > 0).map(g => { const val = g[2] * g[3], mo = Math.max(0, Math.min(n, el(g[4]))), left = !!(g[5] && g[5] <= v.period), cum = Math.round(val * mo / n), prev = Math.round(val * Math.max(0, mo - 1) / n);
      return {id: g[0], who: g[1], sh: g[2], fv: g[3], val, mo, left, cum: left ? 0 : cum, month: left ? -prev : cum - prev, rev: left ? prev : 0}; });
    const exp = sum(R.map(x => x.month)), gross = sum(R.filter(x => !x.left).map(x => x.month)), rev = sum(R.map(x => x.rev)), unrec = sum(R.filter(x => !x.left).map(x => x.val - x.cum));
    const rows = R.map(x => [x.id, x.who, x.sh.toLocaleString('en-US'), usd(x.fv), usd(x.val), x.left ? 'Left before the cliff' : x.mo + ' of ' + n, usd(x.cum), sd(usd, x.month)]);
    const lv = R.filter(x => x.left);
    const checks = [check('Month expense = gross expense less forfeitures', exp, gross - rev), check('No grant expensed above its value', R.filter(x => x.cum > x.val).length, 0, '', 'grants'),
      check('Forfeiture confirmed by HR', lv.length, 0, lv.length ? 'Reversal of ' + usd(rev) + ' waits for HR’s termination record' : '', 'grants')];
    const r = pack(['Net expense this month', 'Forfeiture reversal', 'Unrecognized compensation'], [usd(exp), usd(rev), usd(unrec)], ['Grant', 'Employee', 'Units', 'Grant-date fair value', 'Total value', 'Months of service', 'Cumulative expense', 'This month'], rows, checks,
      'Month ' + v.period + '. Straight-line over ' + n + ' months with a one-year cliff; forfeitures are accounted for as they occur. Entry: Dr stock compensation expense, Cr additional paid-in capital. Proposed for approval.');
    r.x = {steps: [
      R.map(x => [x.id + ' · ' + x.who, x.sh.toLocaleString('en-US') + ' units × ' + usd(x.fv)]),
      R.filter(x => !x.left).map(x => [x.id + ' · ' + x.mo + ' of ' + n + ' months', usd(x.cum)]),
      lv.map(x => [x.id + ' · ' + x.who + ' left before the cliff', 'Reverse ' + usd(x.rev), 'warn']).concat([['Other grants', 'Active', 'ok']]),
      [['Gross expense', usd(gross)], ['Forfeiture reversal', '−' + usd(rev)], ['Dr expense / Cr paid-in capital', usd(exp), 'ok'], ['Unrecognized', usd(unrec)]]]};
    return r;
  },
  eng: {machine: 'Accounting Machine', company: 'Demo tech company · October 2026', deliverable: 'dest-owner-shares', steps: [
    ['Grants', 'Read the Grant Register', 'Units, grant-date fair value and grant date for every award.', 'folder-owners', 'system-records', 'Grant register', ['Equity platform export', 'Board approvals']],
    ['Expense', 'Compute Cumulative Expense', 'Fair value times months of service over the service period.', 'system-accounting', 'dest-starting-figures', 'Cumulative expense', ['Vesting schedules']],
    ['Forfeitures', 'Process Forfeitures', 'An employee who leaves before the cliff reverses expense already booked.', 'state-missing-document', 'state-empty-inbox', 'Forfeiture reversal', ['HR termination report']],
    ['Entry', 'Book the Month’s Entry', 'Debit expense, credit additional paid-in capital.', 'report-trial-balance', 'dest-review-package', 'Proposed entry', ['GL equity accounts']]]},
  narr: ['Step one. The machine reads the grant register: units, grant-date fair value and grant date for every award.',
    'Step two. Each grant’s cumulative expense is its fair value times months of service, over the service period.',
    'Step three. One employee left before the cliff, so expense already booked for that grant is reversed. It waits for HR’s termination record.',
    'Step four. The month’s entry is proposed: debit stock compensation expense, credit additional paid-in capital.']
};

/* ---------------- 7. Grant and fund accounting ---------------- */
M.grants = {
  dur: [7.82,12.05,11.38,9.62],
  spec: {title: 'Grant & Fund Accounting', eyebrow: 'Nonprofit · restricted funds', lede: 'Track every grant against its budget, release restrictions as qualifying costs are spent and stop unallowable costs before they are charged.', badge: 'Nonprofit · Demo',
    inputs: [['period', 'Reporting month', 'month', '2026-10'], ['warn', 'Budget warning (% spent)', 'number', '90']],
    steps: ['Read grant budgets', 'Test costs for allowability', 'Compare spend to budget', 'Release restrictions']},
  calc(v, h) {
    const {usd, sum, check, pack} = h, w = Number(v.warn) / 100;
    const B = [['Literacy Foundation grant', 'Program staff', 18000000, 12600000, 0], ['Literacy Foundation grant', 'Books and materials', 4000000, 3880000, 0], ['Literacy Foundation grant', 'Travel', 1200000, 540000, 48000],
      ['County health grant', 'Nurse salaries', 22000000, 15400000, 0], ['County health grant', 'Medical supplies', 6000000, 4150000, 0], ['County health grant', 'Indirect costs (10%)', 2800000, 1955000, 0]];
    const R = B.map(b => { const p = b[3] / b[2]; return {g: b[0], c: b[1], bud: b[2], sp: b[3], un: b[4], p, rem: b[2] - b[3], warn: p >= w}; });
    const released = sum(R.map(x => x.sp)), remain = sum(R.map(x => x.rem)), un = R.filter(x => x.un), nr = R.filter(x => x.warn);
    const rows = R.map(x => [x.g, x.c, usd(x.bud), usd(x.sp), usd(x.rem), pctf(x.p), x.un ? 'Unallowable ' + usd(x.un) + ' moved to unrestricted' : x.warn ? 'Near budget' : 'On track']);
    const checks = [check('Grant spend = GL functional expenses', released, 38525000), check('Indirect costs within the 10% cap', R[5].sp, Math.round(sum(R.slice(3, 5).map(x => x.sp)) * 0.1)),
      check('No unallowable costs charged to grants', un.length, 0, un.length ? 'Unallowable ' + usd(sum(un.map(x => x.un))) + ' moved to unrestricted' : '', 'items'),
      check('Budget lines under the warning level', nr.length, 0, nr.length ? nr.map(x => x.c).join(', ') + ' at ' + nr.map(x => pctf(x.p)).join(', ') + ' of budget' : '', 'lines')];
    const r = pack(['Released from restriction', 'Remaining restricted', 'Items to review'], [usd(released), usd(remain), String(un.length + nr.length)], ['Grant', 'Budget category', 'Budget', 'Spent to date', 'Remaining', '% spent', 'Status'], rows, checks,
      'Month ' + v.period + '. Net assets are released from restriction as qualifying costs are incurred. Categories at ' + v.warn + '% of budget are flagged early. Drawdown requests and funder reports are prepared, not submitted.');
    r.x = {steps: [
      [['Literacy Foundation grant', usd(sum(R.slice(0, 3).map(x => x.bud)))], ['County health grant', usd(sum(R.slice(3).map(x => x.bud)))], ['Budget lines', String(R.length)]],
      [['Costs coded this month', '214 lines'], ...un.map(x => [x.c + ' · alcohol on a travel claim', 'Unallowable ' + usd(x.un), 'warn']), ['Remaining lines', 'Allowable', 'ok']],
      R.map(x => [x.g.split(' ')[0] + ' · ' + x.c, pctf(x.p) + ' spent', x.warn ? 'warn' : 'ok']),
      [['Released from restriction', usd(released), 'ok'], ['Remaining restricted', usd(remain)], ['Indirect cost rate', '10.0%', 'ok']]]};
    return r;
  },
  eng: {machine: 'Accounting Machine', company: 'Demo nonprofit · October 2026', deliverable: 'dest-review-package', steps: [
    ['Budgets', 'Read the Grant Budgets', 'Two restricted grants with approved budgets by category.', 'folder-tax-details', 'system-records', 'Grant budgets', ['Grant agreements', 'Approved budgets']],
    ['Allowable', 'Test Every Cost for Allowability', 'Each coded cost is tested against the grant terms.', 'research-rulebook', 'state-missing-document', 'Allowability test', ['Grant terms', 'Uniform Guidance']],
    ['Budget', 'Compare Spend to Budget', 'Spend to date against each budget line, with early warnings.', 'system-accounting', 'dest-checks', 'Budget vs actual', ['GL by grant']],
    ['Release', 'Release the Restrictions', 'Qualifying spend releases net assets from restriction.', 'report-trial-balance', 'dest-review-package', 'Net asset release', ['Funder reports']]]},
  narr: ['Step one. The machine reads two restricted grants and their approved budgets, category by category.',
    'Step two. Every coded cost is tested against the grant terms. Alcohol on a travel claim is not allowable, so it moves to unrestricted.',
    'Step three. Spend to date is compared with each budget line. Books and materials are near their budget, and flagged early.',
    'Step four. Qualifying spend releases net assets from restriction. The funder reports are prepared for the grants manager.']
};

/* ---------------- 8. Inventory and standard costing ---------------- */
M.inventory = {
  dur: [8.52,10.63,11.40,5.69],
  spec: {title: 'Inventory & Standard Costing', eyebrow: 'Cost accounting · valuation', lede: 'Value inventory at standard, book purchase price variances and test every item for lower of cost and net realizable value.', badge: 'Manufacturer · Demo',
    inputs: [['period', 'Month end', 'month', '2026-10'], ['ppv', 'PPV review threshold (USD)', 'number', '5000']],
    steps: ['Read the perpetual inventory', 'Price receipts at standard', 'Test net realizable value', 'Tie inventory to the GL']},
  calc(v, h) {
    const {usd, sum, cents, check, pack} = h, thr = cents(v.ppv);
    const I = [['FG-208', 'Drone frame · finished', 1200, 41500, 68000, 0, 0], ['FG-310', 'Controller · finished', 850, 22000, 19500, 0, 0], ['RM-041', 'Carbon tube · raw', 9400, 1250, 1600, 6000, 1340],
      ['RM-077', 'Brushless motor · raw', 5200, 3800, 4400, 2400, 3710], ['RM-090', 'Battery cell · raw', 18000, 640, 700, 12000, 655]];
    const R = I.map(i => { const ext = i[2] * i[3], nrv = i[2] * i[4]; return {sku: i[0], n: i[1], q: i[2], std: i[3], ext, nrv, wd: Math.max(0, ext - nrv), ppv: i[5] * (i[6] - i[3]), rec: i[5]}; });
    const total = sum(R.map(x => x.ext)), wd = sum(R.map(x => x.wd)), ppv = sum(R.map(x => x.ppv)), big = R.filter(x => x.rec && Math.abs(x.ppv) >= thr), wds = R.filter(x => x.wd);
    const rows = R.map(x => [x.sku, x.n, x.q.toLocaleString('en-US'), usd(x.std), usd(x.ext), usd(x.nrv), x.wd ? usd(x.wd) : '—', x.rec ? sd(usd, x.ppv) : '—']);
    rows.push(['Total', '', '', '', usd(total), '', usd(wd), sd(usd, ppv)]);
    const checks = [check('Perpetual at standard = GL inventory', total, 111530000), check('PPV booked = receipts × (invoice − standard)', ppv, 504000),
      check('Lower of cost and NRV', wds.length, 0, wd ? 'Write-down of ' + usd(wd) + ' proposed for ' + wds.map(x => x.sku).join(', ') : '', 'items'),
      check('Large purchase price variances explained', big.length, 0, big.length ? big.map(x => x.sku + ' ' + sd(usd, x.ppv)).join(', ') + ' needs purchasing’s explanation' : '', 'items')];
    const r = pack(['Inventory at standard', 'Purchase price variance', 'NRV write-down'], [usd(total), sd(usd, ppv), usd(wd)], ['SKU', 'Item', 'On hand', 'Standard cost', 'At standard', 'Net realizable value', 'Write-down', 'PPV on receipts'], rows, checks,
      'Month end ' + v.period + '. Inventory is carried at standard cost; receipts book purchase price variance to the income statement. PPV of ' + usd(thr) + ' or more needs an explanation. Write-downs are proposed, not posted.');
    r.x = {steps: [
      R.map(x => [x.sku + ' · ' + x.n, x.q.toLocaleString('en-US') + ' on hand']),
      R.filter(x => x.rec).map(x => [x.sku + ' · ' + x.rec.toLocaleString('en-US') + ' received', sd(usd, x.ppv), Math.abs(x.ppv) >= thr ? 'warn' : 'ok']),
      R.map(x => [x.sku + ' cost vs NRV', x.wd ? 'Write down ' + usd(x.wd) : 'Cost below NRV', x.wd ? 'warn' : 'ok']),
      [['Inventory at standard', usd(total), 'ok'], ['GL inventory', usd(111530000), 'ok'], ['PPV to income statement', sd(usd, ppv)], ['Proposed write-down', usd(wd), wd ? 'warn' : 'ok']]]};
    return r;
  },
  eng: {machine: 'Accounting Machine', company: 'Demo manufacturer · October 2026', deliverable: 'dest-checks', steps: [
    ['Perpetual', 'Read the Perpetual Inventory', 'Quantities on hand and standard costs for every SKU.', 'system-records', 'folder-this-year', 'Perpetual listing', ['Inventory system export', 'Standard cost file']],
    ['Receipts', 'Price the Receipts at Standard', 'The gap between invoice price and standard is the purchase price variance.', 'system-invoices', 'dest-tax-changes', 'PPV', ['Receiving log', 'Vendor invoices']],
    ['NRV', 'Test Net Realizable Value', 'Each item’s cost is compared with what it can be sold for.', 'research-rulebook', 'state-missing-document', 'Lower of cost and NRV', ['Price list']],
    ['Tie-out', 'Tie Inventory to the GL', 'The extended perpetual must equal the general ledger.', 'reconciliation', 'dest-review-package', 'Inventory tie-out', ['GL inventory']]]},
  narr: ['Step one. The machine reads the perpetual inventory: quantities on hand and the standard cost of every item.',
    'Step two. Receipts are priced at standard, and the gap to the invoice price is booked as purchase price variance. Carbon tube is over the threshold.',
    'Step three. Each item’s cost is compared with its net realizable value. Controllers are selling below cost, so a write-down is proposed.',
    'Step four. Inventory at standard is tied to the general ledger, to the cent.']
};

/* ---------------- 9. Cambodia payroll: Tax on Salary and NSSF ---------------- */
M.nssf = {
  dur: [9.19,6.94,10.46,16.32],
  spec: {title: 'Cambodia Payroll · Tax on Salary & NSSF', eyebrow: 'Cambodia · monthly payroll taxes', lede: 'Convert salaries to riel, apply the Tax on Salary brackets and dependant allowance, and compute NSSF contributions for the monthly filings.', badge: 'Phnom Penh employer · Demo',
    inputs: [['period', 'Payroll month', 'month', '2026-10'], ['fx', 'Exchange rate (KHR per USD)', 'number', '4100'], ['dep', 'Allowance per dependant (KHR)', 'number', '150000']],
    steps: ['Read the payroll register', 'Convert to riel', 'Calculate Tax on Salary', 'Calculate NSSF and tie out']},
  calc(v, h) {
    const {sum, check, pack} = h, fx = Number(v.fx), da = Number(v.dep);
    const khr = n => Math.round(n).toLocaleString('en-US') + ' KHR';
    const BR = [[1500000, 0], [2000000, 0.05], [8500000, 0.10], [12500000, 0.15], [Infinity, 0.20]];
    const tos = b => { let t = 0, lo = 0; for (const [hi, rt] of BR) { if (b > lo) t += (Math.min(b, hi) - lo) * rt; lo = hi; } return Math.round(t / 100) * 100; };
    const E = [['Sok Dara', 'Finance manager', 1800, 2, 'N-55102'], ['Chan Sreymom', 'Accountant', 750, 1, 'N-55188'], ['Keo Vuthy', 'Sales lead', 1200, 0, 'N-55231'], ['Lim Sophea', 'HR officer', 600, 3, 'N-55276'],
      ['Meas Rithy', 'Driver', 320, 2, ''], ['Phan Bopha', 'Office assistant', 280, 0, 'N-55340']];
    const CAP = 1200000, FLOOR = 400000;
    const R = E.map(e => { const k = e[2] * fx, base = Math.max(0, k - e[3] * da), t = tos(base), nb = Math.min(CAP, Math.max(FLOOR, k)), penE = Math.round(nb * 0.02);
      return {n: e[0], role: e[1], usdS: e[2], dep: e[3], id: e[4], k, base, t, penE, er: penE + Math.round(nb * 0.026) + Math.round(nb * 0.008), net: k - t - penE}; });
    const T = k => sum(R.map(x => x[k])), miss = R.filter(x => !x.id);
    const rows = R.map(x => [x.n, x.role, '$' + x.usdS.toLocaleString('en-US'), khr(x.k), String(x.dep), khr(x.base), khr(x.t), khr(x.penE), khr(x.er), khr(x.net)]);
    rows.push(['Total', '', '$' + T('usdS').toLocaleString('en-US'), khr(T('k')), String(T('dep')), khr(T('base')), khr(T('t')), khr(T('penE')), khr(T('er')), khr(T('net'))]);
    const checks = [check('Register gross = GL salaries', T('k'), 4950 * fx, '', 'KHR'), check('Net pay + Tax on Salary + employee pension = gross', T('net') + T('t') + T('penE'), T('k'), '', 'KHR'),
      check('Every employee has an NSSF number', miss.length, 0, miss.length ? miss.map(x => x.n).join(', ') + ' has no NSSF number: register before filing' : '', 'employees')];
    const r = pack(['Tax on Salary due to GDT', 'NSSF due (both shares)', 'Net pay'], [khr(T('t')), khr(T('er') + T('penE')), khr(T('net'))], ['Employee', 'Role', 'Salary (USD)', 'Salary (KHR)', 'Dependants', 'Taxable base', 'Tax on Salary', 'NSSF pension 2% (employee)', 'NSSF employer', 'Net pay'], rows, checks,
      'Month ' + v.period + ' at ' + fx.toLocaleString('en-US') + ' KHR per USD. Monthly brackets: 0% to 1.5M, 5% to 2M, 10% to 8.5M, 15% to 12.5M, 20% above; ' + da.toLocaleString('en-US') + ' KHR off per dependant. NSSF on wages between 400,000 and 1,200,000 KHR: pension 2% + 2%, health 2.6% and occupational risk 0.8% from the employer. Demo rates, to confirm against current GDT and NSSF notices. Prepared for e-filing, not filed.');
    r.x = {steps: [
      R.map(x => [x.n + ' · ' + x.role, '$' + x.usdS.toLocaleString('en-US')]),
      [['Exchange rate', fx.toLocaleString('en-US') + ' KHR per USD'], ['Gross payroll', khr(T('k')), 'ok'], ['Dependants claimed', String(T('dep'))]],
      R.map(x => [x.n + ' · base ' + khr(x.base), khr(x.t)]),
      [['NSSF employee pension', khr(T('penE'))], ['NSSF employer', khr(T('er'))], ['Tax on Salary due', khr(T('t')), 'ok'], ...miss.map(x => [x.n, 'No NSSF number', 'warn'])]]};
    return r;
  },
  eng: {machine: 'Tax Machine', company: 'Demo Phnom Penh employer · October 2026', deliverable: 'dest-review-package', steps: [
    ['Payroll', 'Read the Payroll Register', 'Six employees, salaries in dollars, dependants and NSSF numbers.', 'system-records', 'folder-this-year', 'Payroll register', ['Payroll register', 'Employee files']],
    ['Riel', 'Convert Salaries to Riel', 'Each salary at the month’s exchange rate.', 'system-accounting', 'dest-starting-figures', 'Salaries in KHR', ['GDT exchange rate']],
    ['Tax on Salary', 'Apply the Tax on Salary Brackets', 'Dependant allowance first, then the progressive monthly brackets.', 'research-rulebook', 'dest-tax-changes', 'ToS by employee', ['ToS rate table']],
    ['NSSF', 'Calculate NSSF and Tie Out', 'Pension, health and occupational risk contributions, then the tie-out.', 'reconciliation', 'state-empty-inbox', 'NSSF and ToS filings', ['NSSF rate notice']]]},
  narr: ['Step one. The machine reads the payroll register: six employees, salaries in dollars, dependants and NSSF numbers.',
    'Step two. Each salary is converted to riel at the month’s exchange rate.',
    'Step three. The dependant allowance comes off first, then the progressive Tax on Salary brackets are applied, employee by employee.',
    'Step four. NSSF pension, health and occupational risk contributions are calculated. One employee has no NSSF number, and is flagged before filing.']
};

/* ---------------- 10. Cambodia monthly tax review on a live QuickBooks Online file ---------------- */
// Snapshot pulled read-only from a QuickBooks Online test company (Hangs Construction Co., Ltd.) through the
// QuickBooks Online API on 2026-12-12. Every document number, amount and rate below is what QuickBooks returned.
const QBO = {pulled: '2026-12-12', company: 'Hangs Construction Co., Ltd.', revenue: 51180000, bookRate: 0.000246,
  // [doc, date, customer, net USD, VAT USD, NBC rate printed on the tax invoice]
  inv: [['INV-2610-01', '2026-10-09', 'Phsar Kandal Dental Supplies', 300000, 30000, 4069], ['INV-2610-02', '2026-10-12', 'Tonle Krom Basin Drainage Works Authority', 3850000, 385000, 4069],
    ['INV-2610-03', '2026-10-15', 'Meanchey Crest Properties', 16170000, 1617000, 4070], ['INV-2610-04', '2026-10-20', 'Veal Phkay Hotel & Resort', 7870000, 787000, 4070],
    ['INV-2610-05', '2026-10-20', 'Meanchey Crest Properties', 1740000, 174000, 4070], ['INV-2610-06', '2026-10-22', 'Stueng Saen Cold Chain Logistics', 3740000, 374000, 4077],
    ['INV-2610-07', '2026-10-25', 'Tonle Krom Basin Drainage Works Authority', 6110000, 611000, 4079], ['INV-2610-08', '2026-10-27', 'Veal Phkay Hotel & Resort', 2980000, 298000, 4084],
    ['INV-2610-09', '2026-10-28', 'Meanchey Crest Properties', 8420000, 842000, 4083]],
  // [doc, date, supplier, VAT USD cents (or KHR for a riel bill), currency, supplier VAT TIN]
  bills: [['KRM-2610-902', '2026-10-03', 'Kirirom Ready-Mix & Cement Supply', 382000, 'USD', 'L001-902601201'], ['KLF-2610-304', '2026-10-05', 'KhmerLink Fibre', 6800, 'USD', 'L001-902601214'],
    ['DST-2610-132', '2026-10-06', 'Dangrek Steel Trading', 439000, 'USD', 'L001-902601202'], ['MKP-2610-751', '2026-10-08', 'Mekong Krong Power Distribution', 1285000, 'KHR', 'L001-902601213'],
    ['SRQ-2610-249', '2026-10-10', 'Sen River Quarry & Aggregates', 112000, 'USD', 'K009-902601203'], ['RTI-2610-998', '2026-10-14', 'Rumduol Timber & Interiors', 315000, 'USD', 'K009-902601205'],
    ['PSA-2610-242', '2026-10-15', 'Pich & Seng Advisory', 35000, 'USD', 'L001-902601218'], ['MSP-2610-719', '2026-10-16', 'Moha Stationery & Print', 6000, 'USD', 'L001-902601219'],
    ['KRM-2610-656', '2026-10-17', 'Kirirom Ready-Mix & Cement Supply', 156000, 'USD', 'L001-902601201'], ['TMT-2610-956', '2026-10-18', 'Tep Machinery Tools & Safety', 39000, 'USD', 'L001-902601220'],
    ['AVE-2610-117', '2026-10-21', 'Apsara Volt Electrical Supply', 201000, 'USD', 'L001-902601206'], ['KHE-2610-594', '2026-10-25', 'Kouprey Heavy Equipment Rental', 137000, 'USD', 'L001-902601207'],
    ['BPE-2610-910', '2026-10-26', 'Banteay Piling & Earthworks', 661000, 'USD', 'K009-902601208'], ['STM-2610-626', '2026-10-27', 'Samnang Thmey M&E Contractors', 462000, 'USD', 'L001-902601209'],
    ['GSS-2610-656', '2026-10-28', 'Garuda Shield Security Services', 24000, 'USD', 'L001-902601215'], ['PDF-2610-586', '2026-10-28', 'Phnom Dek Fuel Station', 62000, 'USD', 'K009-902601210']],
  // [doc, date, payee, payment, base USD cents, rate, WHT booked USD cents]
  wht: [['WHT-RENT-2610-809', '2026-10-05', 'Site office landlord, Siem Reap', 'Rent', 220000, 0.10, 22000], ['WHT-KD-2610-845', '2026-10-16', 'Truck owner-operator', 'Haulage with driver', 200000, 0.15, 30000]],
  // general-ledger balances QuickBooks returned for October (USD cents)
  gl: {vatOut: 5118000, vatIn: 3069411, wht: 52000, prepay: 511800, tos: 497340, fbt: 30000, nssf: 262138, gdt: 3150754},
  // payroll entry PAY-2610: amounts withheld in riel
  pay: {tosKhr: 20241796, fbtKhr: 1221000, nssfKhr: 10656000},
  // the October return as booked in TAXSET-2610 (riel)
  filed: {vatOut: 208865580, vatIn: 125257618, prepay: 20886558, wht: 2122120, tos: 20241796, fbt: 1221000, total: 128079436}};
M.qbotax = {
  spec: {title: 'Cambodia Tax Review · Live QuickBooks Online', eyebrow: 'Tax · monthly GDT return on a real QuickBooks file', lede: 'Pull the month from QuickBooks Online, rebuild the GDT monthly return from the invoices, bills and payroll behind it, and tie every line to what the books declared.', badge: 'QuickBooks Online · read-only',
    foot: 'Data pulled read-only from a QuickBooks Online test company on ' + QBO.pulled + ' for October 2026. Change the rate or the tolerance and the review recalculates.',
    inputs: [['period', 'Return month', 'month', '2026-10'], ['rate', 'Return exchange rate (KHR per USD)', 'number', '4081'], ['prepay', 'Prepayment of income tax (% of turnover)', 'number', '1'], ['tol', 'Tolerance per tax line (KHR)', 'number', '1000']],
    steps: ['Pull the month from QuickBooks Online', 'Rebuild output VAT from the tax invoices', 'Test input VAT and withholding', 'Tie the return to the books']},
  calc(v, h) {
    const {usd, sum, check, pack} = h, R = Number(v.rate), tol = Math.round(Number(v.tol)), pp = Number(v.prepay) / 100;
    const khr = n => Math.round(n).toLocaleString('en-US') + ' KHR', sk = d => (d > 0 ? '+' : d < 0 ? '−' : '') + khr(Math.abs(d));
    if (v.period !== '2026-10') return pack(['Period', 'QuickBooks snapshot', 'Status'], [v.period, 'None', 'No data pulled'], ['Period', 'Status'], [[v.period, 'Only October 2026 was pulled from QuickBooks Online for this demo']],
      [check('Source availability', 0, 1, 'Choose October 2026, the month pulled from QuickBooks Online.', 'records')], 'No figures have been made up for a month that was not pulled.');
    const toKhr = c => Math.round(c / 100 * R);
    const net = sum(QBO.inv.map(i => i[3])), outVat = sum(QBO.inv.map(i => i[4])), outKhr = sum(QBO.inv.map(i => Math.round(i[4] / 100 * i[5])));
    const usdBills = QBO.bills.filter(b => b[4] === 'USD'), khrBills = QBO.bills.filter(b => b[4] === 'KHR');
    const inUsd = sum(usdBills.map(b => b[3])) + sum(khrBills.map(b => Math.round(b[3] * QBO.bookRate * 100))), inKhr = toKhr(sum(usdBills.map(b => b[3]))) + sum(khrBills.map(b => b[3]));
    const noTin = QBO.bills.filter(b => !b[5]), whtCalc = sum(QBO.wht.map(w => Math.round(w[4] * w[5]))), prepay = Math.round(QBO.revenue * pp);
    const L = [
      ['Output VAT', QBO.inv.length + ' tax invoices · NBC rate of each invoice', outVat, outKhr, QBO.filed.vatOut],
      ['Input VAT (credit)', QBO.bills.length + ' supplier bills · return rate', -inUsd, -inKhr, -QBO.filed.vatIn],
      ['Prepayment of income tax', v.prepay + '% × turnover ' + usd(QBO.revenue), prepay, toKhr(prepay), QBO.filed.prepay],
      ['Withholding tax', QBO.wht.length + ' payments · rent 10%, services 15%', whtCalc, toKhr(whtCalc), QBO.filed.wht],
      ['Tax on Salary', 'Payroll entry PAY-2610 (riel)', QBO.gl.tos, QBO.pay.tosKhr, QBO.filed.tos],
      ['Fringe benefit tax', 'Payroll entry PAY-2610 (riel)', QBO.gl.fbt, QBO.pay.fbtKhr, QBO.filed.fbt]];
    const due = sum(L.map(l => l[3])), filedSum = sum(L.map(l => l[4])), off = L.filter(l => Math.abs(l[3] - l[4]) > tol);
    const rows = L.map(l => [l[0], l[1], usd(l[2]), khr(l[3]), khr(l[4]), sk(l[4] - l[3]), Math.abs(l[3] - l[4]) > tol ? 'Review · declared differs' : 'Ties']);
    rows.push(['Total due to the GDT', 'Monthly return, October 2026', usd(sum(L.map(l => l[2]))), khr(due), khr(filedSum), sk(filedSum - due), off.length ? off.length + ' line' + (off.length === 1 ? '' : 's') + ' to review' : 'Ties']);
    const checks = [check('Invoice VAT = QuickBooks VAT output account', outVat, QBO.gl.vatOut), check('Invoice net sales = QuickBooks P&L revenue', net, QBO.revenue),
      check('Bill VAT = QuickBooks VAT input claimed', inUsd, QBO.gl.vatIn), check('Every supplier bill carries a VAT TIN', noTin.length, 0, noTin.length ? noTin.map(b => b[0]).join(', ') + ' has no supplier VAT TIN' : '', 'bills'),
      check('Withholding recomputed = QuickBooks withholding account', whtCalc, QBO.gl.wht), check('Prepayment recomputed = QuickBooks prepayment account', prepay, QBO.gl.prepay),
      ...L.map(l => check(l[0] + ': rebuilt = declared in QuickBooks (KHR)', Math.abs(l[3] - l[4]) > tol ? Math.abs(l[4] - l[3]) : 0, 0, Math.abs(l[3] - l[4]) > tol ? 'Declared ' + khr(l[4]) + ', the sources give ' + khr(l[3]) + (l[0] === 'Output VAT' ? ': QuickBooks converted all output VAT at one rate; the tax invoices carry each day’s NBC rate' : '') + '. Held for the tax manager.' : '', 'KHR')),
      check('Declared lines add to the return booked in TAXSET-2610', filedSum, QBO.filed.total, '', 'KHR')];
    const r = pack(['Due to the GDT (rebuilt from sources)', 'Declared in QuickBooks', 'Lines to review'], [khr(due), khr(QBO.filed.total), String(off.length)], ['Tax line', 'QuickBooks source', 'USD per QuickBooks', 'Rebuilt (KHR)', 'Declared in QuickBooks (KHR)', 'Difference', 'Status'], rows, checks,
      'Pulled read-only from QuickBooks Online on ' + QBO.pulled + ': ' + QBO.inv.length + ' tax invoices, ' + QBO.bills.length + ' supplier bills, ' + QBO.wht.length + ' withholding entries, the October payroll entry and the October profit and loss. Output VAT is rebuilt at the NBC rate printed on each tax invoice; other USD lines at ' + R.toLocaleString('en-US') + ' KHR per USD. Rates and rules are demo settings to confirm against current GDT guidance. Nothing is written back to QuickBooks and nothing is filed.');
    r.x = {steps: [
      [['Company file', QBO.company], ['Tax invoices read', String(QBO.inv.length)], ['Supplier bills read', String(QBO.bills.length)], ['October revenue (P&L)', usd(QBO.revenue), 'ok']],
      [...QBO.inv.slice(-3).map(i => [i[0] + ' · NBC ' + i[5].toLocaleString('en-US'), khr(Math.round(i[4] / 100 * i[5]))]), ['Output VAT rebuilt', khr(outKhr), 'ok'], ['Declared in QuickBooks', khr(QBO.filed.vatOut), Math.abs(outKhr - QBO.filed.vatOut) > tol ? 'warn' : 'ok']],
      [['Input VAT on ' + QBO.bills.length + ' bills', usd(inUsd), 'ok'], ['Bills with a supplier VAT TIN', (QBO.bills.length - noTin.length) + ' of ' + QBO.bills.length, noTin.length ? 'warn' : 'ok'], ...QBO.wht.map(w => [w[3] + ' ' + (w[5] * 100) + '% × ' + usd(w[4]), usd(Math.round(w[4] * w[5]))])],
      [['Rebuilt from sources', khr(due)], ['Declared in TAXSET-2610', khr(QBO.filed.total)], ['Difference', sk(QBO.filed.total - due), off.length ? 'warn' : 'ok'], ['Written to QuickBooks', 'Nothing · read-only', 'ok']]]};
    return r;
  },
  eng: {machine: 'Tax Machine', company: 'Hangs Construction · QuickBooks Online · Oct 2026', docSub: 'Pulled from QuickBooks Online', deliverable: 'dest-review-package', steps: [
    ['QuickBooks', 'Pull the Month from QuickBooks Online', 'Invoices, bills, journal entries and the profit and loss, read through the QuickBooks Online API.', 'system-accounting', 'folder-this-year', 'QuickBooks Online pull', ['QuickBooks Online API', 'Profit and loss · October 2026']],
    ['Output VAT', 'Rebuild Output VAT from the Tax Invoices', 'Each tax invoice in riel at the NBC rate printed on it, then compared with what was declared.', 'system-invoices', 'dest-tax-changes', 'Output VAT in riel', ['October tax invoices']],
    ['Input & WHT', 'Test Input VAT and Withholding', 'Every bill needs a supplier VAT TIN. Withholding is recomputed on rent and services.', 'research-rulebook', 'research-verified', 'Input VAT and WHT', ['Supplier bills', 'Withholding entries']],
    ['Return', 'Tie the Return to the Books', 'Line by line against the return booked in QuickBooks. Differences go to the tax manager.', 'reconciliation', 'dest-review-package', 'GDT monthly return', ['TAXSET-2610 return entry', 'Payroll entry PAY-2610']]]}
};
})();
