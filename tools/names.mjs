// node tools/names.mjs file.glb  -> names of the models packed in it
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
const d=await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(process.argv[2]);
console.log((d.getRoot().getDefaultScene()||d.getRoot().listScenes()[0]).listChildren().map(n=>n.getName()).sort().join(' '));
