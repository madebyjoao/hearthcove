#!/bin/sh
# Build art/extra.glb: dragons (flying), the Roost tower and the villagers who walk around town.
set -e
cd "$(dirname "$0")/.."
M="assets/brain/assets/Ultimate Monsters/Flying/glTF"
C=assets/Character-Pack-Adventures/addons/kaykit_character_pack_adventures/Characters/gltf
H=assets/hex/addons/kaykit_medieval_hexagon_pack/Assets/gltf
node tools/trimanim.mjs "$M/Dragon.gltf" /tmp/dragon1.glb Flying_Idle,Fast_Flying,Yes >/dev/null
node tools/trimanim.mjs "$M/Dragon_Evolved.gltf" /tmp/dragon2.glb Flying_Idle,Fast_Flying,Yes >/dev/null
A="chr_dragon1=/tmp/dragon1.glb chr_dragon2=/tmp/dragon2.glb b_tower_B=$(find $H/buildings/red -name building_tower_B_red.gltf)"
for c in Knight Mage Barbarian Rogue_Hooded Rogue; do node tools/trimanim.mjs $C/$c.glb /tmp/w_$c.glb Idle,Walking_A,Cheer >/dev/null; A="$A chr_w_$c=/tmp/w_$c.glb"; done
node tools/pack.mjs art/extra.glb $A
ls -la art/extra.glb
