#!/bin/sh
# Build and push dist/ to the public home-screen app repo (GitHub Pages).
set -e
cd "$(dirname "$0")/.."
node tools/build.mjs
V=$(grep -o "const VERSION='[^']*'" src/main.js | cut -d"'" -f2)
TMP=/tmp/hearthcove-play
rm -rf $TMP
git clone -q --depth 1 https://github.com/madebyjoao/hearthcove-play $TMP
find $TMP -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r dist/. $TMP/
rm -f $TMP/assets/town.js $TMP/assets/extra.js $TMP/assets/interior.js $TMP/assets/house.js $TMP/assets/nature.js
touch $TMP/.nojekyll
cd $TMP && git add -A && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "Hearthcove $V" && git -c push.negotiate=true push -q origin HEAD:main
echo "pushed $V"
