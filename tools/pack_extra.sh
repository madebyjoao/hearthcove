#!/bin/sh
# Build art/extra.glb: dragons (flying), the Roost tower and the villagers who walk around town.
set -e
cd "$(dirname "$0")/.."
M="assets/brain/assets/Ultimate Monsters/Flying/glTF"
C=assets/Character-Pack-Adventures/addons/kaykit_character_pack_adventures/Characters/gltf
H=assets/hex/addons/kaykit_medieval_hexagon_pack/Assets/gltf
node tools/trimanim.mjs "$M/Dragon.gltf" /tmp/dragon1.glb Flying_Idle,Death >/dev/null
node tools/trimanim.mjs "$M/Dragon_Evolved.gltf" /tmp/dragon2.glb Flying_Idle,Death >/dev/null
A="chr_dragon1=/tmp/dragon1.glb chr_dragon2=/tmp/dragon2.glb b_tower_B=$(find $H/buildings/red -name building_tower_B_red.gltf)"
for c in Knight Mage Barbarian Rogue_Hooded Rogue; do node tools/trimanim.mjs $C/$c.glb /tmp/w_$c.glb Idle,Walking_A,Cheer >/dev/null; A="$A chr_w_$c=/tmp/w_$c.glb"; done
# farm animals and pets (Quaternius, CC0): convert first with  node tools/animals.mjs tools/animals_convert.js
for n in Horse Cow Sheep Pig Llama Pug Dog Cat; do A="$A chr_a_$n=/tmp/animal_$n.glb"; done
# tools the villagers carry
T=assets/props/assets/kaykit; D=assets
for n in hammer lantern saw; do A="$A t_$n=$(find $T -name $n.gltf | head -1)"; done
A="$A d_keyring_hanging=$(find assets/Dungeon-Remastered assets/dr -name 'keyring_hanging.gltf*' | head -1)"
node tools/pack.mjs art/extra.glb $A
node -e "import('@gltf-transform/core').then(async({NodeIO})=>{const {resample,dedup,prune,weld}=await import('@gltf-transform/functions');const {ALL_EXTENSIONS}=await import('@gltf-transform/extensions');const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const d=await io.read('art/extra.glb');await d.transform(resample(),weld(),dedup({keepUniqueNames:true}),prune({keepAttributes:true}));await io.write('art/extra.glb',d)})"
ls -la art/extra.glb
