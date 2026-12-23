#!/bin/sh
# Build art/town.glb: hex tiles, roads, buildings, ruins, nature, props and festive decorations (all CC0 KayKit).
set -e
cd "$(dirname "$0")/.."
H=assets/hex/addons/kaykit_medieval_hexagon_pack/Assets/gltf
D=assets/Dungeon-Remastered
K=assets/props/assets/kaykit
f(){ p=$(find "$1" -path '*fbx*' -prune -o \( -name "$2.gltf" -o -name "$2.gltf.glb" -o -name "$2.glb" \) -print | head -1); [ -z "$p" ] && { echo "MISSING $2" >&2; exit 1; }; echo "$p"; }
A=""
for n in hex_grass hex_water hex_coast_A hex_coast_B hex_coast_C hex_coast_D hex_coast_E; do A="$A $n=$(f $H/tiles $n)"; done
for L in A B C D E F G H I J K L M; do A="$A road_$L=$(f $H/tiles/roads hex_road_$L)"; done
for n in tavern market blacksmith windmill church home_A home_B tower_A tower_B well castle lumbermill watermill mine; do A="$A b_$n=$(f $H/buildings/red building_${n}_red)"; done
for n in building_destroyed building_stage_A building_stage_B building_stage_C building_scaffolding; do A="$A $n=$(f $H/buildings $n)"; done
for n in trees_A_small trees_A_medium trees_A_large trees_B_small trees_B_medium trees_B_large tree_single_A tree_single_B tree_single_A_cut trees_A_cut rock_single_A rock_single_B rock_single_C rock_single_D rock_single_E hills_A_trees hills_B_trees hills_C_trees hill_single_A hill_single_B mountain_A_grass_trees mountain_B_grass_trees mountain_C_grass_trees cloud_big cloud_small waterlily_A waterlily_B waterplant_A waterplant_B waterplant_C; do A="$A $n=$(f $H/decoration/nature $n)"; done
for n in barrel crate_A_small crate_A_big crate_B_big crate_long_A crate_open sack flag_red flag_blue flag_yellow flag_green resource_lumber resource_stone wheelbarrow tent pallet bucket_water bucket_empty weaponrack target ladder bucket_arrows; do A="$A $n=$(f $H/decoration/props $n)"; done
for n in floor_wood_large barrel_large crates_stacked keg keg_decorated rubble_large rubble_half table_small_decorated_A banner_thin_red banner_patternA_blue torch_lit barrel_small_stack stool box_stacked; do A="$A d_$n=$(f $D $n)"; done
for n in christmas_tree_decorated lantern_mini lantern_decorated present_A_red present_B_blue present_C_yellow snowman_A candycane_large wreath train_locomotive train_tender_presents_A train_wagon tracks_curve snowman_B snowball_pile gingerbread_house_decorated present_D_green present_E_red present_B_red; do A="$A h_$n=$(f $K/holiday-bits-1.0 $n)"; done
for n in Wood_Log_Stack Food_Crate_Large_Apples Food_Barrel_Fish Textiles_Stack_Large_Colored Food_Flour Iron_Bars_Stack_Small; do A="$A r_$n=$(f $K/resource-bits-1.0 $n)"; done
for n in anvil rope_bundle_A fishing_rod; do A="$A t_$n=$(f $K/rpg-tools-bits-1.0 $n)"; done
node tools/pack.mjs /tmp/town_raw.glb $A
npx gltf-transform quantize /tmp/town_raw.glb art/town.glb >/dev/null
ls -la art/town.glb
