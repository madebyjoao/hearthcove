#!/bin/sh
# Build art/interior.glb: furniture, kitchen, holiday and dungeon pieces for the rooms, plus villagers (CC0 KayKit).
set -e
cd "$(dirname "$0")/.."
D=assets/Dungeon-Remastered; K=assets/props/assets/kaykit; RB=assets/Restaurant-Bits
f(){ p=$(find "$1" -path '*fbx*' -prune -o \( -name "$2.gltf" -o -name "$2.gltf.glb" -o -name "$2.glb" \) -print | head -1); [ -z "$p" ] && { echo "MISSING $2" >&2; exit 1; }; echo "$p"; }
A=""
for n in table_long table_long_tablecloth table_long_decorated_A table_medium table_medium_tablecloth_decorated_B table_small_decorated_A chair keg barrel_small_stack bottle_A_brown bottle_A_green bottle_B_brown torch_mounted shelves shelf_small_candles candle_triple bed_decorated stool plate_food_A trunk_large_A trunk_large_B trunk_medium_A trunk_small_A box_stacked crates_stacked bed_frame bed_floor banner_patternA_blue banner_patternB_red banner_triple_yellow barrel_large table_small candle_lit shelf_small; do A="$A d_$n=$(f $D $n)"; done
for n in table_round_A_decorated chair_stool stove_single stove_multi stove_multi_decorated extractorhood kitchentable_A kitchentable_B_large kitchentable_A_large_decorated cuttingboard knife shelf_papertowel_decorated kitchencabinet jar_A_large jar_B_medium jar_C_small pot_large pot_A_stew pot_B_stew pan_A pan_B bowl crate_potatoes crate_carrots crate_lettuce crate_buns crate_onions; do A="$A k_$n=$(f $RB $n)"; done
for n in bed_single_A bed_double_A bed_double_B rug_rectangle_A rug_oval_B cabinet_medium cabinet_medium_decorated shelf_B_large_decorated lamp_standing lamp_table table_small pillow_A pillow_B couch couch_pillows armchair armchair_pillows table_low table_low_decorated rug_oval_A rug_rectangle_B rug_rectangle_stripes_A rug_rectangle_stripes_B bed_single_B shelf_A_big chair_A_wood book_set pictureframe_large_A pictureframe_medium; do A="$A f_$n=$(f $K/furniture-bits-1.0 $n)"; done
for n in hot_chocolate_decorated candycane_small candycane_large chair_large_red christmas_tree_decorated present_A_red present_B_green present_D_yellow wreath mistletoe_A lantern_mini cookie gingerbread_man plate_decorated_A carpet_round_large chair_large_blue chair_large_green carpet_round_small footstool_red; do A="$A h_$n=$(f $K/holiday-bits-1.0 $n)"; done
for n in Food_Barrel_Fish Food_Flour Textiles_A Textiles_B Textiles_C Textiles_Stack_Small Textiles_Stack_Large Textiles_Stack_Large_Colored Food_Basket_A_Empty Food_Basket_B_Empty Containers_Crate_Medium_Wood Containers_Crate_Large Containers_Pile_Medium Containers_Box_Medium; do A="$A r_$n=$(f $K/resource-bits-1.0 $n)"; done
for n in lantern rope_bundle_A rope_bundle_B fishing_rod fishing_tacklebox fishing_rod_base fishing_floater saw hammer mallet journal_open map compass_base bucket_metal scissors; do A="$A t_$n=$(f $K/rpg-tools-bits-1.0 $n)"; done
for n in anvil grindstone tongs chisel handplane wrench_A file handdrill pickaxe shovel; do A="$A t_$n=$(f $K/rpg-tools-bits-1.0 $n)"; done
for n in sword_A sword_C sword_E axe_B shield_A shield_B shield_C shield_D halberd spear_A hammer_B bow_A_withString; do A="$A w_$n=$(f $K/fantasy-weapons-bits-1.0 $n)"; done
for n in banner_shield_blue banner_shield_red banner_shield_green sword_shield sword_shield_gold; do A="$A d_$n=$(f $D $n)"; done
for n in weaponrack target bucket_arrows sack barrel wheelbarrow crate_A_big crate_open bucket_water; do A="$A x_$n=$(f assets/hex $n)"; done
for n in Wood_Log_A Wood_Log_Stack Wood_Planks_Stack_Small Wood_Planks_Stack_Medium Wood_Plank_A Pallet_Wood_Covered_A Pallet_Wood; do A="$A r_$n=$(f $K/resource-bits-1.0 $n)"; done
for n in desk desk_decorated cabinet_small_decorated shelf_B_small_decorated chair_desk_A shelf_A_small; do A="$A f_$n=$(f $K/furniture-bits-1.0 $n)"; done
for n in kitchencounter_straight_A kitchencounter_straight_A_decorated kitchencounter_straight_B food_ingredient_bun; do A="$A k_$n=$(f $RB $n)"; done
# temple, roost, tower and keep
for n in pillar pillar_decorated chest_gold table_long_tablecloth_decorated_A table_long_decorated_C keyring_hanging; do A="$A d_$n=$(f $D $n)"; done
for n in Gold_Bars_Stack_Large Gold_Bars_Stack_Medium Silver_Bars_Stack_Medium Gems_Pile_Large Gems_Chest Gems_Sack Gold_Nuggets; do A="$A r_$n=$(f $K/resource-bits-1.0 $n)"; done
for n in staff_C; do A="$A w_$n=$(f $K/fantasy-weapons-bits-1.0 $n)"; done
C=assets/Character-Pack-Adventures/addons/kaykit_character_pack_adventures/Characters/gltf
node tools/trimanim.mjs $C/Barbarian.glb /tmp/bram.glb Idle,Cheer >/dev/null
node tools/trimanim.mjs $C/Rogue_Hooded.glb /tmp/fen.glb Idle,Cheer >/dev/null
node tools/trimanim.mjs $C/Knight.glb /tmp/aldo.glb Idle,Cheer >/dev/null
A="$A chr_bram=/tmp/bram.glb chr_fen=/tmp/fen.glb chr_aldo=/tmp/aldo.glb"
node tools/pack.mjs /tmp/interior_raw.glb $A
npx gltf-transform quantize /tmp/interior_raw.glb art/interior.glb >/dev/null
ls -la art/interior.glb
