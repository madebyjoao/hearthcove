// pictures of a public place in its three styles. node tools/shot_park.mjs green "2026-06-20T14:00" [zoom] [land]
import { open } from './h.mjs';
const [id, when, zoom = 0.3, land] = process.argv.slice(2), g = await open({ size: land ? [852, 393] : [393, 852] });
await g.p.evaluate(w => { const S = __S(); for (const k in S.plots) S.plots[k] = 3; __hc.town().rebuild(); __hc.town().sky.fix(new Date(w)) }, when);
for (const st of (process.env.ST || '0,1,2').split(',')) { await g.p.evaluate(async ([id, st, z]) => { const P = await import('./parks.js'), c = P.PARKS[id], S = __S(); S.parks = { [id]: st === 'x' ? {} : Object.fromEntries(Object.keys(c.spots).map(k => [k, +st])) }; __hc.town().setPark(id); const T = __town; window.D0 ||= T.goal.dist; T.goal.tx = c.at[0]; T.goal.tz = c.at[1] + 0.3; T.goal.dist = D0 * z }, [id, st, +zoom]); console.log(st, JSON.stringify(await g.shot(`/tmp/pk_${id}_${st}${process.env.SUF || ''}.png`, 3)), g.errs.slice(0, 3)) } await g.close();
