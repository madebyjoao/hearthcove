// daily gifts and tasks: real play counts, claiming, 8 day changes, a missed week, clock set back. node tools/test_daily.mjs [port|land]
import { open } from './h.mjs';
const n = process.argv[2] || 'port', g = await open({ size: n === 'land' ? [852, 393] : [393, 852] }), { p } = g;
// a tap where the button is (some of them pulse, so p.click would wait forever)
const tap = async sel => { const q = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, hit: !!h && (h === e || e.contains(h)) } }, sel); if (!q || !q.hit) throw Error('cannot tap ' + sel + ' ' + JSON.stringify(q)); await p.mouse.click(q.x, q.y) };
const st = () => p.evaluate(() => { const S = __S(); return { e: S.energy, c: S.coins, gm: S.gems, gifts: S.gifts.length, d: JSON.parse(JSON.stringify(S.daily)) } });
await p.evaluate(() => { const N = Date.now; let off = 0; Date.now = () => N() + off; window.__off = d => { off = d * 864e5; __hc.checkDay() }; const S = __S(); S.lvl = 6; S.coins = 3000; for (const k of ['tavern', 'home1', 'market']) S.plots[k] = 2; S.plots.roost = 1; __hc.town().rebuild() });
await p.evaluate(() => { const S = __S(); S.daily.tasks = [{ id: 'serve', goal: 1, have: 0, got: 0 }, { id: 'merge', goal: 2, have: 0, got: 0 }, { id: 'pet', goal: 1, have: 0, got: 0 }] });
await g.shot(`/tmp/dy_${n}_town.png`, 2);
await p.evaluate(() => __hc.openDaily()); await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/dy_${n}_1.png` });
const a = await st(); await tap('#gNow'); await p.waitForTimeout(900); const b = await st(); console.log('gift 1: energy', a.e, '->', b.e, 'opened', b.d.giftN, 'again?', await p.evaluate(() => !!document.getElementById('gNow'))); await tap('#modal .mx');
await p.waitForTimeout(700); await p.evaluate(() => { const T = __town; T.goal.tx = -4; T.goal.tz = innerWidth > innerHeight ? -8.4 : -6.5; T.goal.dist *= innerWidth > innerHeight ? 1 : .7; T.step(2) }); // pet an animal with a real tap
const pos = await p.evaluate(() => { const T = __town, A = __hc.town().animalScreen(); return A }); console.log('animals on screen', pos.length);
if (pos.length) { await p.mouse.click(pos[0].x, pos[0].y); await p.waitForTimeout(350); await p.screenshot({ path: `/tmp/dy_${n}_pet.png` }); console.log('pet', pos[0].kind, 'counted', (await st()).d.tasks[2].have) }
// merge and serve for real on the board
await p.evaluate(() => { __hc.showView('board'); const S = __S(); S.board = S.board.map(c => c && c.g ? c : null); for (let i = 21; i < 25; i++) S.board[i] = { k: 'hearth', t: 0 }; const o = S.orders[2]; o.wants.forEach((w, i) => S.board[40 + i] = { k: w.k, t: w.t }); __hc.drawBoard(); __hc.after() }); await p.waitForTimeout(500);
const c = i => p.evaluate(i => { const g = document.getElementById('grid').getBoundingClientRect(), cs = (g.width - 12) / 7; return { x: g.left + 6 + (i % 7 + .5) * cs, y: g.top + 6 + ((i / 7 | 0) + .5) * cs } }, i);
for (const [f, t] of [[21, 22], [23, 24]]) { const A = await c(f), B = await c(t); await p.mouse.move(A.x, A.y); await p.mouse.down(); await p.mouse.move(A.x + 14, A.y, { steps: 3 }); await p.mouse.move(B.x, B.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(250) }
await tap('.ord.ready .serve'); await p.waitForTimeout(3200); await p.screenshot({ path: `/tmp/dy_${n}_board.png` });
console.log('tasks', (await st()).d.tasks.map(t => t.id + ' ' + t.have + '/' + t.goal).join(', '), 'card on board', await p.evaluate(() => !!document.getElementById('dailyP')));
await tap('#dailyP'); await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/dy_${n}_2.png` });
for (let k = 0; k < 3; k++) { await tap('.dt .claim[data-i]'); await p.waitForTimeout(200) } const e1 = await st(); await tap('#dChest'); await p.waitForTimeout(900); const e2 = await st(); console.log('chest: energy +' + (e2.e - e1.e), 'gems +' + (e2.gm - e1.gm), 'coins +' + (e2.c - e1.c), 'only once', !(await p.evaluate(() => document.getElementById('dChest')))); await p.waitForTimeout(1600); await p.screenshot({ path: `/tmp/dy_${n}_3.png` });
await tap('#modal .mx');
// days go by: open each gift; skip 5 days before day 5
const log = []; for (const d of [1, 2, 3, 9, 10, 11, 12]) { await p.evaluate(d => { __off(d); __hc.openDaily() }, d); await tap('#gNow'); await p.waitForTimeout(100); const s = await st(); log.push(`d${d}:gift${s.d.giftN}`); if (s.d.giftN === 6) { await p.evaluate(() => { __off(11); __hc.openDaily() }); await p.waitForTimeout(2600); await p.screenshot({ path: `/tmp/dy_${n}_7.png` }) } }
console.log(log.join(' '));
const y = await p.evaluate(() => { const S = __S(); S.daily.tasks[0].have = S.daily.tasks[0].goal; const e = S.energy; __off(13); return [S.energy - e, S.daily.tasks.map(t => t.id)] }); console.log('unclaimed task paid next day', y[0], 'new tasks', y[1].join());
console.log('clock back 1 day gives nothing:', await p.evaluate(() => { const S = __S(), q = S.daily.day; __off(12); return S.daily.day === q })); console.log('clock far back recovers:', await p.evaluate(() => { const S = __S(); __off(0); return S.daily.day + ' ' + S.daily.giftDay }));
const J = await p.evaluate(() => JSON.parse(localStorage.getItem('hearthcove-preview-v1')).daily.giftN); console.log('saved giftN', J, 'errors', g.errs); await g.close();
