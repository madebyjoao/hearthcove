// the town at a date and time. node tools/shot_sky.mjs name "2026-12-24T19:30" zoom tx tz [land]
import { open } from './h.mjs';
const [name, when, zoom = 1, tx, tz, land] = process.argv.slice(2);
const g = await open({ size: land ? [852, 393] : [393, 852] });
await g.p.evaluate(l => { const S = __S(); for (const k in S.plots) S.plots[k] = l; __hc.town().rebuild() }, 3);
for (const [i, w] of when.split(',').entries()) { await g.p.evaluate(([w, z, x, y, i]) => { const T = __town; __hc.town().sky.fix(new Date(w)); if (!i) { T.goal.dist *= +z; if (x != null) { T.goal.tx = +x; T.goal.tz = +y } } }, [w, zoom, tx, tz, i]);
  console.log(w, JSON.stringify(await g.shot(`/tmp/sky_${name}_${i}.png`, i ? 1 : 5)), g.errs.slice(0, 4)) } await g.close();
