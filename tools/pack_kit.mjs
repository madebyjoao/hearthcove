// Usage: node tools/pack_kit.mjs out.glb dir [prefix] [names...]   (no names = every .gltf in dir)
// One root node per model (key = prefix + name). Textures become WebP: colour 1024, others 512.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { mergeDocuments, dedup, prune, unpartition, textureCompress, quantize, weld } from '@gltf-transform/functions';
import sharp from 'sharp';
import fs from 'fs';
const [out, dir, prefix = '', ...names0] = process.argv.slice(2);
const names = names0.length ? names0 : fs.readdirSync(dir).filter(f => f.endsWith('.gltf')).map(f => f.slice(0, -5));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'sharp': sharp });
let main = null;
for (const n of names) {
  const src = await io.read(`${dir}/${n}.gltf`);
  const sc = src.getRoot().getDefaultScene() || src.getRoot().listScenes()[0];
  const wrap = src.createNode(prefix + n);
  for (const c of sc.listChildren()) { sc.removeChild(c); wrap.addChild(c); }
  sc.addChild(wrap);
  src.getRoot().listAnimations().forEach(a => a.dispose());
  if (!main) { main = src; continue; }
  const map = mergeDocuments(main, src);
  const ns = map.get(sc);
  const s0 = main.getRoot().getDefaultScene() || main.getRoot().listScenes()[0];
  for (const c of ns.listChildren()) { ns.removeChild(c); s0.addChild(c); }
  ns.dispose();
}
await main.transform(unpartition(), dedup(), weld(), prune(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^baseColor/, resize: [1024, 1024], quality: 82 }),
  textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^(?!baseColor)/, resize: [512, 512], quality: 80 }),
  quantize());
await io.write(out, main);
console.log(out, (fs.statSync(out).size / 1e6).toFixed(1) + ' MB', names.length, 'models,', main.getRoot().listTextures().length, 'textures');
