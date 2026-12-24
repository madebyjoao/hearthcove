// open every pop-up window: no picture may cover text, nothing may stick out of the screen. node tools/test_windows.mjs
import { open } from './h.mjs';
let bad = 0;
for (const [n, size] of [['port', [393, 852]], ['land', [852, 393]]]) {
  const g = await open({ size }); const { p } = g; await p.evaluate(() => { __hc.festDate(new Date('2026-12-24T20:00')); const S = __S(); S.lvl = 9; S.fest.fl = 500; S.fest.hi = 1; S.lvl = 9 });
  const check = async name => { await p.waitForTimeout(350); const r = await p.evaluate(() => { const c = document.querySelector('#modal .card'); if (!document.getElementById('modal').classList.contains('on')) return ['not open']; const o = [], b = c.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth + 1 || b.top < 0 || b.bottom > innerHeight + 1) o.push('sticks out');
      const T = [...c.querySelectorAll('h2,p,button.btn')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return [e, r.getBoundingClientRect()] }); for (const m of c.querySelectorAll('img')) { const a = m.getBoundingClientRect(); if (!a.width) continue; for (const [e, t] of T) if (!e.contains(m) && Math.min(a.right, t.right) - Math.max(a.left, t.left) > 2 && Math.min(a.bottom, t.bottom) - Math.max(a.top, t.top) > 2) o.push('picture over "' + e.textContent.slice(0, 25) + '"') } return o }); if (r.length) bad++; console.log(n, name, r.length ? r : 'ok'); await p.screenshot({ path: `/tmp/w_${n}_${name}.png` }); await p.evaluate(() => document.getElementById('modal').classList.remove('on')) };
  await p.evaluate(() => __hc.festHello()); await check('festival');
  await p.evaluate(() => { __hc.showView('board'); __hc.fest.open() });
  for (const t of [4, 6, 7, 9]) { await p.evaluate(t => { const f = __S().fest; f.best = t - 1; f.b[14] = t - 1; f.b[15] = t - 1; __hc.fest.draw(); __hc.fest.move(14, 15) }, t); await p.waitForTimeout(900); await check('prize' + t) }
  await p.evaluate(() => __hc.fest.close()); await p.evaluate(() => __hc.openDaily()); await check('daily'); await p.evaluate(() => __hc.openBook()); await check('book');
  await p.evaluate(() => document.getElementById('ava').parentElement.click()); await check('settings'); await p.evaluate(() => { __S().energy = 0; document.getElementById('pE').click() }); await check('energy'); console.log('errors', g.errs); await g.close();
}
console.log(bad ? 'FAIL ' + bad : 'PASS'); process.exitCode = bad ? 1 : 0;
