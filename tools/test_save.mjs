// an older save (before the Grand Inn) keeps its rooms open and decorated; and new players start clean
import { open } from './h.mjs';
let g = await open({}); const S0 = await g.p.evaluate(() => JSON.parse(JSON.stringify(__S()))); await g.close();
S0.coins = 5000; S0.lvl = 11; S0.hb = 1; S0.plots.tavern = 3; const R = await import('../src/rules.js'); S0.rooms = {};
for (const id of ['inn_common', 'inn_kitchen', 'inn_guest']) { const r = R.ROOMS.find(x => x.id === id); S0.rooms[id] = Object.fromEntries(r.spots.map(s => [s, 1])) } delete S0.rooms.inn_guest.lamp;
g = await open({ save: S0 }); const t0 = Date.now();
console.log(await g.p.evaluate(async () => { const R = await import('./rules.js'), S = __S(); return JSON.stringify({ lvl: S.lvl, coins: S.coins, open: R.buildingRooms('tavern').map(r => [r.id, R.roomOpen(S, r), R.roomDone(S, r)]) }) }));
await g.p.evaluate(() => { __hc.town().enter('tavern') }); await g.p.waitForFunction(() => __hc.town().inside(), null, { timeout: 60000 }); await g.shot('/tmp/save.png', 3); console.log('errors', g.errs); await g.close();
