#!/bin/sh
# art/house.glb (Quaternius Medieval Village + Fantasy Props) and art/nature.glb (Quaternius Stylized Nature), all CC0.
set -e
cd "$(dirname "$0")/.."
Q=${QPACKS:-/home/claude/qpacks}
node tools/pack_kit.mjs art/house.glb "$Q/medieval_village_megakitstandard/glTF||1024|512|" "$Q/fantasy_props_megakitstandard/Exports/glTF|q_|768|256|" 2>/dev/null | tail -2
node tools/pack_kit.mjs art/nature.glb "$Q/stylized_nature_megakitstandard/glTF|n_|768|256|CommonTree_1,CommonTree_3,CommonTree_5,Pine_2,Pine_4,Pine_5,TwistedTree_2,DeadTree_2,Bush_Common,Bush_Common_Flowers,Fern_1,Flower_3_Group,Flower_4_Group,Plant_1,Plant_7,Clover_1,Mushroom_Common,Grass_Common_Short,Grass_Wispy_Short,Rock_Medium_1,Rock_Medium_2,Rock_Medium_3,RockPath_Round_Wide,RockPath_Round_Small_1" 2>/dev/null | tail -2
