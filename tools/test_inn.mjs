// the Grand Inn: every room, every style. node tools/test_inn.mjs [port|land] [building] 
import { open } from './h.mjs';
const n = process.argv[2] || 'port', b0 = process.argv[3] || 'tavern', styles = (process.env.STYLES || '0').split(',').map(Number);
const g = await open({ size: n === 'land' ? [852, 393] : [393, 852] }); const { p } = g;
await p.evaluate(b => { const S = __S(); S.coins = 999999; S.free = 1; S.plots[b] = 3; __hc.town().rebuild(); __hc.town().enter(b) }, b0);
await p.waitForFunction(() => __hc.town().inside(), null, { timeout: 120000 });
if (!process.env.NOEMPTY) console.log('empty', JSON.stringify(await g.shot(`/tmp/i_${n}_${b0}_empty.png`, 3)));
const rooms = await p.evaluate(async b => (await import('./rules.js')).buildingRooms(b).map(r => [r.id, r.spots]), b0);
for (let k = 0; k < rooms.length; k++) {
  await p.evaluate(k => __hc.town().room(k), k);
  for (const st of styles) {
    for (const s of rooms[k][1]) await p.evaluate(([s, st]) => { const T = __hc.town(); T.pick(s); document.querySelectorAll('#pickB .sty')[st].click(); document.getElementById('pickGo').click() }, [s, st]);
    await p.waitForTimeout(100); const r = await g.step(4); await p.evaluate(() => { document.querySelectorAll('#toast').forEach(e => e.style.display = 'none') }); const q = await g.shot(`/tmp/i_${n}_${rooms[k][0]}_${st}.png`, 1); console.log(rooms[k][0], st, JSON.stringify(q));
  }
}
console.log('trophy', JSON.stringify(await p.evaluate(() => __S().trophy)), 'errors', g.errs.slice(0, 8)); await g.close();
