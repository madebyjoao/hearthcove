import { NodeIO } from '@gltf-transform/core';
import { getBounds } from '@gltf-transform/core';
const doc=await new NodeIO().read('town.glb');
for (const n of doc.getRoot().getDefaultScene().listChildren()) { const b=getBounds(n); console.log(n.getName(), b.min.map(v=>v.toFixed(2)).join(','), b.max.map(v=>v.toFixed(2)).join(',')); }
