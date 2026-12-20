// Usage: node pack.mjs out.glb key=path.gltf ...  -> one GLB, one root node per key
import { NodeIO } from '@gltf-transform/core';
import { mergeDocuments, dedup, prune, unpartition } from '@gltf-transform/functions';
const [out, ...pairs] = process.argv.slice(2);
const io = new NodeIO();
const target = (await io.read(pairs[0].split('=')[1]));
// reset target to empty: easier to start from first doc then merge others
const docs = [];
let main = null;
for (const p of pairs) {
  const [key, path] = p.split('=');
  const src = await io.read(path);
  // wrap scene children in a node named key
  const sc = src.getRoot().getDefaultScene() || src.getRoot().listScenes()[0];
  const wrap = src.createNode(key);
  for (const c of sc.listChildren()) { sc.removeChild(c); wrap.addChild(c); }
  sc.addChild(wrap);
  // drop animations to save space (unless key starts with 'chr_')
  if (!key.startsWith('chr_')) src.getRoot().listAnimations().forEach(a => a.dispose());
  if (!main) { main = src; continue; }
  const map = mergeDocuments(main, src);
  const ns = map.get(sc);
  const s0 = main.getRoot().getDefaultScene() || main.getRoot().listScenes()[0];
  for (const c of ns.listChildren()) { ns.removeChild(c); s0.addChild(c); }
  ns.dispose();
}
await main.transform(unpartition(), dedup(), prune());
await io.write(out, main);
console.log(out, 'ok');
