// Usage: node tools/pack_kit.mjs out.glb 'dir|prefix|colourSize|otherSize|name,name' ...   (empty names = every .gltf in dir)
// One root node per model (key = prefix + name). Textures become WebP at the sizes given.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { mergeDocuments, dedup, prune, unpartition, textureCompress, quantize, weld, simplify } from '@gltf-transform/functions';
import sharp from 'sharp';
import { MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs';
const [out, ...sets] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ sharp });
let main = null, count = 0;
for (const set of sets) {
  const [dir, prefix = '', cs = '1024', os = '512', nl = ''] = set.split('|');
  const names = nl ? nl.split(',') : fs.readdirSync(dir).filter(f => f.endsWith('.gltf')).map(f => f.slice(0, -5));
  let part = null;
  for (const n of names) {
    count++;
    const src = await io.read(`${dir}/${n}.gltf`);
    const sc = src.getRoot().getDefaultScene() || src.getRoot().listScenes()[0];
    const wrap = src.createNode(prefix + n);
    for (const c of sc.listChildren()) { sc.removeChild(c); wrap.addChild(c); }
    sc.addChild(wrap);
    src.getRoot().listAnimations().forEach(a => a.dispose());
    if (!part) { part = src; continue; }
    join(part, src, sc);
  }
  await part.transform(unpartition(), dedup({ keepUniqueNames: true }), weld(), prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^baseColor/, resize: [+cs, +cs], quality: 82 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^(?!baseColor)/, resize: [+os, +os], quality: 78 }));
  if (!main) main = part; else join(main, part, part.getRoot().getDefaultScene() || part.getRoot().listScenes()[0]);
}
function join(a, b, sc) {
  const ns = mergeDocuments(a, b).get(sc), s0 = a.getRoot().getDefaultScene() || a.getRoot().listScenes()[0];
  for (const c of ns.listChildren()) { ns.removeChild(c); s0.addChild(c); }
  ns.dispose();
}
// trim dense meshes a little: phones draw a whole town of these
await MeshoptSimplifier.ready; const tri = () => main.getRoot().listMeshes().reduce((t, m) => t + m.listPrimitives().reduce((a, p) => a + (p.getIndices()?.getCount() || 0) / 3, 0), 0), before = tri();
await main.transform(unpartition(), dedup({ keepUniqueNames: true }), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: +(process.env.RATIO || 0.4), error: +(process.env.ERR || 0.004) }), prune(), quantize());
console.log('triangles', before | 0, '->', tri() | 0);
await io.write(out, main);
console.log(out, (fs.statSync(out).size / 1e6).toFixed(1) + ' MB', count, 'models,', main.getRoot().listTextures().length, 'textures');
