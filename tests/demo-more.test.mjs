import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx = {window: {}, Intl};
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../engines/demo-more.js', import.meta.url), 'utf8'), ctx);
const h = {usd: n => (n / 100).toFixed(2), sum: a => a.reduce((s, n) => s + n, 0), cents: n => Math.round(Number(n) * 100),
  check: (label, left, right, reason = '') => ({label, left, right, pass: left === right && !reason}),
  pack: (labels, stats, cols, rows, checks, note) => ({labels, stats, cols, rows, checks, note})};
export function run() {
  let pass = 0;
  const test = f => { f(); pass++; };
  const expected = {consol: ['14385000.00','3856500.00','1'], lease: ['394452.19','291888.20','291888.20'], provision: ['1209208.00','24.18%','202926.40'], salestax: ['20048.50','4','2'], commissions: ['57600.00','42000.00','1240083.34'], stockcomp: ['39360.41','16250.00','1720622.92'], grants: ['385250.00','154750.00','2'], inventory: ['1115300.00','+5040.00','21250.00'], nssf: ['993,500 KHR','528,952 KHR','19,158,540 KHR']};
  for (const [slug, m] of Object.entries(ctx.window.F1_MORE)) {
    const v = Object.fromEntries(m.spec.inputs.map(x => [x[0], x[3]]));
    test(() => assert.deepEqual(Array.from(m.calc(v, h).stats), expected[slug]));
    for (const input of m.spec.inputs) test(() => {
      const changed = {...v, [input[0]]: input[2] === 'month' ? '2026-11' : String(Number(input[3]) * 1.2)};
      const d = m.calc(changed, h);
      assert(!/NaN|Infinity/.test(JSON.stringify(d)));
      assert(d.checks.every(c => Number.isFinite(c.left) && Number.isFinite(c.right)));
    });
  }
  const stock = ctx.window.F1_MORE.stockcomp;
  test(() => assert.equal(stock.calc({period:'2026-11',months:'48'},h).stats[1], '0.00'));
  test(() => assert.equal(stock.calc({period:'2031-11',months:'48'},h).stats[0], '0.00'));
  test(() => assert(!/NaN|Infinity/.test(JSON.stringify(ctx.window.F1_MORE.provision.calc({period:'2026-12',pretax:'0',state:'4'},h)))));
  return {pass, fail: 0};
}
