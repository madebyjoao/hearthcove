#!/bin/sh
# start the two local test servers if they are down
cd "$(dirname "$0")/.."; mkdir -p /tmp/srv
pgrep -f "http.server 8766" >/dev/null || (nohup python3 -m http.server 8766 --directory "$PWD" >/dev/null 2>&1 &)
pgrep -f "http.server 8770" >/dev/null || (nohup python3 -m http.server 8770 --directory /tmp/srv >/dev/null 2>&1 &)
sleep 1
