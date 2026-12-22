import { NodeIO, getBounds } from '@gltf-transform/core';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
const doc=await new NodeIO().registerExtensions([KHRMeshQuantization]).read(process.argv[2]);
for (const n of doc.getRoot().getDefaultScene().listChildren()) { if(process.argv[3]&&!new RegExp(process.argv[3]).test(n.getName()))continue; const b=getBounds(n); console.log(n.getName().padEnd(30), b.min.map(v=>v.toFixed(2)).join(','),' | ', b.max.map(v=>v.toFixed(2)).join(',')); }
