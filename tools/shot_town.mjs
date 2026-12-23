import { open } from './h.mjs';
// node tools/shot_town.mjs name level(0-3 or 'new') zoom tx tz  -> /tmp/t_<name>_port.png, _land.png
const [name = 'now', lv = 'new', zoom, tx, tz] = process.argv.slice(2);
for (const [n, size] of [['port', [393, 852]], ['land', [852, 393]]]) {
  if (process.env.ONLY && process.env.ONLY !== n) continue;
  const g = await open({ size });
  if (lv !== 'new') await g.p.evaluate(l => { const S = __S(); for (const k in S.plots) S.plots[k] = l; __hc.town().rebuild() }, +lv);
  if (zoom) await g.p.evaluate(([z, x, y]) => { const T = __town; T.goal.dist *= +z; if (x != null) { T.goal.tx = +x; T.goal.tz = +y } }, [zoom, tx, tz]);
  const r = await g.shot(`/tmp/t_${name}_${n}.png`, 6); console.log(n, JSON.stringify(r), 'errors', g.errs.slice(0, 5)); await g.close();
}
