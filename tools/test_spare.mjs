// a spare level I generator dropped on its level III twin becomes a treasure chest. node tools/test_spare.mjs
import { open } from './h.mjs';
const g = await open({}); const { p } = g;
await p.evaluate(() => { __hc.showView('board'); const S = __S(); S.lvl = 14; S.board = S.board.map(() => null); const c = 'dr_e'; const put = (i, x) => S.board[i] = x;
  put(10, { g: 'coin', l: 1 }); put(62, { g: 'coin', l: 3 }); for (let t = 0; t < 8; t++) put(21 + t, { k: 'coin', t }); put(30, { k: 'hearth', t: 0 }); put(31, { k: 'hearth', t: 2 }); put(32, { k: 'cloth', t: 3 }); put(33, { k: 'gem', t: 3 }); put(34, { k: 'bake', t: 1 }); put(0, { k: 'gold', t: 3 }); __hc.drawBoard(); __hc.after() });
await p.waitForTimeout(500);
const at = i => p.evaluate(i => { const r = document.querySelectorAll('#grid .cell')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, i);
const a = await at(10), b = await at(62); await p.mouse.click(...a); await p.waitForTimeout(300); console.log('info:', await p.textContent('#infTx')); await p.screenshot({ path: '/tmp/sp_0.png' });
await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(a[0] + 15, a[1] + 15, { steps: 3 }); await p.mouse.move(...b, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/sp_1.png' });
const r = await p.evaluate(() => [__S().board[10], __S().board[62]]); console.log(JSON.stringify(r), r[0].t === 6 && r[1].l === 3 ? 'PASS' : 'FAIL', 'errors', g.errs); await g.close();
