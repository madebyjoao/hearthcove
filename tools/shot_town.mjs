import { open } from './h.mjs';
// node tools/shot_town.mjs name level(0-3 or 'new') zoom tx tz  -> /tmp/t_<name>_port.png, _land.png
const [name = 'now', lv = 'new', zoom, tx, tz] = process.argv.slice(2);
for (const [n, size] of [['port', [393, 852]], ['land', [852, 393]]]) {
  if (process.env.ONLY && process.env.ONLY !== n) continue;
  const g = await open({ size });
  if (lv !== 'new') await g.p.evaluate(l => { const S = __S(); for (const k in S.plots) S.plots[k] = l; __hc.town().rebuild() }, +lv);
  if (zoom) await g.p.evaluate(([z, x, y]) => { const T = __town; T.goal.dist *= +z; if (x != null) { T.goal.tx = +x; T.goal.tz = +y } }, [zoom, tx, tz]);
  if (process.env.HIDE) await g.p.addStyleTag({ content: '#marks,#hud,#tside,#tchip,.side,#restoreAll{display:none!important}' });
  if (process.env.WHEN) await g.p.evaluate(w => __hc.town().sky.fix(new Date(w)), process.env.WHEN);
  if (process.env.SPLIT) console.log(await g.p.evaluate(() => { const o = {}; __town.scene.traverse(m => { if (!m.isMesh) return; const t = (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1), k = (m.isInstancedMesh ? 'inst ' : m.isSkinnedMesh ? 'skin ' : '') + (m.isInstancedMesh ? m.material.name || 'x' : m.name.split('_')[0]); o[k] = (o[k] || 0) + t }); return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 14).map(e => e[0] + ':' + (e[1] / 1000 | 0) + 'k').join(' ') }));
  const r = await g.shot(`/tmp/t_${name}_${n}.png`, 6); console.log(n, JSON.stringify(r), 'errors', g.errs.slice(0, 5)); await g.close();
}
