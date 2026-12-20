// keep only some animations: node trimanim.mjs in out Anim1,Anim2
import { NodeIO } from '@gltf-transform/core';
import { prune, dedup } from '@gltf-transform/functions';
const [i,o,keep]=process.argv.slice(2);const K=keep.split(',');
const io=new NodeIO();const d=await io.read(i);
for(const a of d.getRoot().listAnimations()){if(!K.includes(a.getName())){a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(s=>s.dispose());a.dispose()}}
await d.transform(dedup(),prune());await io.write(o,d);console.log(o,'ok');
