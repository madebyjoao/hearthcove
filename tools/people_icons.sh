#!/bin/sh
cd "$(dirname "$0")/.."; node tools/peopleshot.mjs tools/people_icons.js /tmp/pi.png 512 512 | grep -v "GL D"
python3 - <<'P'
from PIL import Image
a=Image.open('/tmp/pi.png')
for i,n in enumerate('bram fen aldo olaf marlo tansy tobin nell sable wren mirel pip'.split()): a.crop((i*512,0,i*512+512,512)).save(f'art/icons/v_{n}.png')
P
