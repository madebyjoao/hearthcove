// close pictures of the public places. node tools/shot_parks.mjs "pond,play" "2026-06-20T14:00" [zoom]   env ST=0,1,2 -> /tmp/pp_<id>_<style>.png
import { open } from './h.mjs';
const [ids = 'green,pond,play,hill,market,band', when = '2026-06-20T14:00', zoom = 0.27] = process.argv.slice(2), g = await open({ size: [640, 480], dpr: 1 });
await g.p.addStyleTag({ content: 'body>*:not(#town):not(#sky),#marks,#hud,#tchip,.roundb,#restoreAll,#goBoard,#ver{visibility:hidden!important}#town,#town *{visibility:visible!important}' });
await g.p.evaluate(w => { const S = __S(); for (const k in S.plots) S.plots[k] = 3; __hc.town().rebuild(); __hc.town().sky.fix(new Date(w)) }, when);
for (const id of ids.split(',')) for (const st of (process.env.ST || '0,1,2').split(',')) {
  await g.p.evaluate(async ([id, st, z]) => { const P = await import('./parks.js'), c = P.PARKS[id], S = __S(); (S.parks ||= {})[id] = st === 'x' ? {} : Object.fromEntries(Object.keys(c.spots).map((k, i) => [k, st === 'm' ? i % 3 : +st])); __hc.town().setPark(id); const T = __town, l = __hc.town().lot(id); window.D0 ||= T.goal.dist; T.goal.tx = l.x; T.goal.tz = l.z - 0.2; T.goal.dist = D0 * z }, [id, st, +zoom]);
  console.log(id, st, JSON.stringify(await g.shot(`/tmp/pp_${id}_${st}${process.env.SUF || ''}.png`, 3)), g.errs.slice(0, 3)) }
await g.close();
