#!/bin/sh
# sh tools/kitall.sh "['tavern']" level cols rotation "[[cam...]]" out-prefix : renders buildings with their yards
sed "s/IDS/$1/;s/LV/$2/g;s/COLS/$3/g;s/RY/$4/;s/CAMS/$5/" "$(dirname "$0")/kitall.js" > /tmp/kitall_run.js
timeout 300 node "$(dirname "$0")/kitshot.mjs" /tmp/kitall_run.js "$6"
