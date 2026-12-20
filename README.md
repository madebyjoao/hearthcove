# Hearthcove

Cozy fantasy merge-2 town builder (Three.js), played on iPhone in portrait and landscape.

- `src/index.html`, `src/main.js`: the game. Bump `VERSION` in `src/main.js` every release.
- `art/`: built assets (town.glb, item icons, fonts, app icon). All models are CC0 KayKit (Kay Lousberg).
- `tools/build.mjs`: builds `dist/` (hashed `app.js?v=`, `sw.js` for offline play, manifest, base64 `assets/town.js` for the claude.ai artifact).
- `tools/pages_push.sh`: build and push to the public `hearthcove-play` repo (GitHub Pages home-screen app).
- `tools/pack.mjs`, `tools/render.html`, `tools/shoot.mjs`: asset pipeline (raw kits in `assets/`, not in git).
- Tests: `tools/test*.mjs` (phone-size screenshots, board play, offline + update).

Build: `npm install && node tools/build.mjs`
