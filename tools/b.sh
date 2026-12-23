#!/bin/sh
# build and copy to the test server folders
cd "$(dirname "$0")/.." && node tools/build.mjs | tail -1 && rm -rf /tmp/srv/play /tmp/srv/art && mkdir -p /tmp/srv && cp -r dist /tmp/srv/play && cp -r dist /tmp/srv/art && rm -f /tmp/srv/art/assets/*.glb /tmp/srv/art/sw.js
pgrep -f "http.server 8770" >/dev/null || (nohup python3 -m http.server 8770 --directory /tmp/srv >/dev/null 2>&1 &)
sleep 1
