// dragons asleep in the hatchery. node tools/test_dragons.mjs [port|land]
import { open } from './h.mjs';
const n = process.argv[2] || 'port', g = await open({ size: n === 'land' ? [852, 393] : [393, 852] }); const { p } = g;
await p.evaluate(D => { const S = __S(); S.coins = 999999; S.free = 1; S.plots.roost = 3; S.roost = D; S.rooms ||= {}; const st = [0, 1, 2]; S.rooms.roost_hatch = { floor: 0, walls: 0, nests: 0, warmer: 0, bowls: 0, lanterns: 0 }; __hc.town().rebuild(); __hc.town().dragons(); __hc.town().enter('roost') }, JSON.parse(process.env.D || '[{"c":"dragon","t":5,"k":"ember"},{"c":"dragon","t":3,"k":"frost"},{"c":"dragon","t":4,"k":"leaf"}]'));
await p.waitForFunction(() => __hc.town().inside(), null, { timeout: 120000 });
for (const st of [0, 1, 2]) { await p.evaluate(st => { const T = __hc.town(); for (const s of ['floor', 'walls', 'nests', 'lanterns', 'warmer', 'bowls']) { T.pick(s); document.querySelectorAll('#pickB .sty')[st].click(); document.getElementById('pickGo').click() } }, st); await g.step(6); console.log(st, JSON.stringify(await g.shot(`/tmp/dg_${n}_${st}.png`, 1))) }
console.log('errors', g.errs.slice(0, 6)); await g.close();
