import {NodeIO} from '@gltf-transform/core';import {getBounds} from '@gltf-transform/core';
const io=new NodeIO();const dir=process.argv[2];
for(const n of process.argv.slice(3)){const d=await io.read(`${dir}/${n}.gltf`);const s=d.getRoot().getDefaultScene();const b=getBounds(s);
 console.log(n.padEnd(34),b.min.map(v=>v.toFixed(2)).join(','),'|',b.max.map(v=>v.toFixed(2)).join(','),'tris',d.getRoot().listMeshes().reduce((t,m)=>t+m.listPrimitives().reduce((a,p)=>a+(p.getIndices()?p.getIndices().getCount()/3:0),0),0),'mats',d.getRoot().listMaterials().map(m=>m.getName()).join('/'))}
