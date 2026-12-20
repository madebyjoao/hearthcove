import { NodeIO } from '@gltf-transform/core';
const doc=await new NodeIO().read('town.glb');
for (const n of doc.getRoot().getDefaultScene().listChildren()) {
  if(!['hex_water','hex_coast_B','hex_grass'].includes(n.getName()))continue;
  n.traverse(nd=>{const m=nd.getMesh();if(!m)return;for(const p of m.listPrimitives()){const uv=p.getAttribute('TEXCOORD_0');const pos=p.getAttribute('POSITION');const set={};
    for(let i=0;i<uv.getCount();i++){const u=uv.getElement(i,[]),y=pos.getElement(i,[])[1];const k=u.map(v=>v.toFixed(3)).join(',')+' y'+y.toFixed(2);set[k]=(set[k]||0)+1}
    console.log(n.getName(),Object.entries(set).sort((a,b)=>b[1]-a[1]).slice(0,10))}})
}
