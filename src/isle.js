// The Misty Isle: pure rules (no DOM), shared by the game and tools/sim_isle.mjs.
// You merge on the land itself: three alike side by side become one better, five become two. No energy here.
// Flowers give light, light clears the mist. S.isle is made when you first sail over.
const SQ = Math.sqrt(3);
export const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const key = (q, r) => q + ',' + r;
export const pos = k => { const [q, r] = k.split(',').map(Number); return { x: 2 * q + r, z: r * SQ } };
// coast tiles exist for 1 to 4 neighbouring sides of water (edges at rotation 0)
export const COAST = [['hex_coast_A', [1]], ['hex_coast_B', [1, 2]], ['hex_coast_C', [0, 1, 2]], ['hex_coast_D', [5, 0, 1, 2]]];
export const fitCoast = m => { for (const [n, b] of COAST) for (let k = 0; k < 6; k++) { const w = b.map(i => ((i - k) % 6 + 6) % 6); if (m.every((v, i) => v === w.includes(i))) return [n, k] } return null };
// ---------- the land ----------
// The shape is a formula. Saves store tile keys, so NEVER change it: new areas only add patches.
export const CELLS = new Map();
for (let r = -22; r <= 12; r++) for (let q = -26; q <= 26; q++) {
  const x = 2 * q + r, z = r * SQ, k = (z + 7) / 25, a = 1 - k * k; if (a <= 0) continue;
  const cx = Math.sin(z * 0.15) * 1.8, w = 9.4 * Math.pow(a, 0.34) + Math.sin(z * 0.42) * 0.9 + (z > 9 ? 0.4 : 0); if (Math.abs(x - cx) < w) CELLS.set(key(q, r), { q, r, x, z, cx });
}
export const waterMask = c => DIRS.map(([a, b]) => !CELLS.has(key(c.q + a, c.r + b)));
for (let go = 1; go;) { go = 0; for (const [k, c] of CELLS) { const m = waterMask(c); if (m.some(Boolean) && !fitCoast(m)) { CELLS.delete(k); go = 1 } } }
for (const c of CELLS.values()) { c.coast = waterMask(c).some(Boolean); c.area = c.r >= 5 ? 1 : c.r >= 0 ? 2 : c.r >= -5 ? (c.x > c.cx ? 4 : 3) : c.r >= -11 ? 5 : 6 }
export const near = k => { const [q, r] = k.split(',').map(Number); return DIRS.map(([a, b]) => key(q + a, r + b)).filter(n => CELLS.has(n) && !CELLS.get(n).coast) };
export const AREAS = { 1: { n: 'Landing Beach', gift: { coins: 300, gems: 10, energy: 30 } }, 2: { n: 'Flower Meadow', gift: { coins: 800, gems: 20, energy: 60, egg: 'gold' } }, 3: { n: 'Old Orchard' }, 4: { n: 'Dragon Spring' }, 5: { n: 'Stone Garden' }, 6: { n: 'The Far End' } };
export const BUILT = [1, 2];             // areas you can play so far

// ---------- things ----------
export const KIND = {
  flower: { n: ['Seedling', 'Daisies', 'Goldbells', 'Blossom bush', 'Blossom tree', 'Lightbloom tree'] },
  wood: { n: ['Driftwood', 'Log pile', 'Planks', 'Lumber', 'Beam crate'] },
  stone: { n: ['Pebbles', 'Boulder', 'Cut stone', 'Stone blocks'] },
  tre: { n: ['Old coin', 'Coin pile', 'Gold hoard', 'Treasure chest'] },
  ember: { n: ['Ember egg'], egg: 1 }, tide: { n: ['Tide egg'], egg: 1 }, gold: { n: ['Gold egg'], egg: 1 },
};
export const DSTAGE = { 2: 'hatchling', 3: 'young dragon', 4: 'dragon', 5: 'elder dragon' }, BREEDN = { ember: 'Ember', tide: 'Tide', gold: 'Gold' };
export const name = c => c.src ? SRC[c.src].n : c.ruin ? RUIN[c.ruin].n : KIND[c.k].n[c.t];
export const maxT = k => KIND[k].egg ? 0 : KIND[k].n.length - 1;
export const canGrow = c => c && c.k && (KIND[c.k].egg || c.t < maxT(c.k));
export const TRE = [15, 50, 170, 600], CHEST_GEMS = 5;
export const MERGE_LIGHT = [0, 1, 4, 13, 42, 140];      // light for making a flower of this step
export const BLOOM = [0, 1, 2, 5, 12, 32], REST = 60000; // light in a flower, and how long until it blooms again
export const LIGHT_CAP = 300;                            // what you can carry once everything built so far is clear
export const BAG = 8;
// two endless helpers: tap them and something drops next to them
export const SRC = {
  seed: { n: 'Wild seed bush', d: 'Tap it for seedlings.', drop: [['flower', 0, 1]] },
  drift: { n: 'Washed-up wreck', d: 'Tap it for driftwood and pebbles.', drop: [['wood', 0, 0.5], ['stone', 0, 0.42], ['tre', 0, 0.08]] },
  seed2: { n: 'Old flower bed', d: 'Tap it for daisies and seedlings.', drop: [['flower', 1, 0.45], ['flower', 0, 0.55]] },
};
export const RUIN = {
  boat: { n: 'Old boathouse', done: 'Boathouse', d: 'Bring what it needs and it stands again.', perk: 'The boat brings bigger crates now', at: '-4,5', area: 1, need: [['wood', 2, 2], ['stone', 2, 1]] },
  garden: { n: 'Old garden house', done: 'Garden house', d: 'Somebody loved these flowers once.', perk: 'Flowers bloom again sooner', at: '0,2', area: 2, need: [['wood', 3, 2], ['stone', 3, 1], ['flower', 3, 1]] },
};
// ---------- the mist ----------
// each patch: price in light, tiles, and what waits under it (tile -> 'kind step', '@source', '#ruin')
const P = (id, area, cost, tiles, has = {}) => ({ id, area, cost, tiles: tiles.split(' '), has });
export const PATCHES = [
  P('b1', 1, 2, '-1,6 0,6', { '-1,6': 'ember 0', '0,6': 'ember 0' }),
  P('b2', 1, 8, '-4,5 -3,5', { '-4,5': '#boat', '-3,5': 'wood 1' }),
  P('b3', 1, 16, '-2,5 -1,5', { '-2,5': 'tre 1', '-1,5': 'flower 1' }),
  P('b4', 1, 28, '0,5 1,5', { '0,5': 'stone 1', '1,5': 'ember 0' }),
  P('m1', 2, 45, '-4,4 -3,4 -4,3', { '-4,4': 'flower 1', '-4,3': 'ember 0' }),
  P('m2', 2, 65, '-2,4 -1,4', { '-2,4': 'flower 2', '-1,4': 'flower 2' }),
  P('m3', 2, 90, '0,4 1,4', { '0,4': 'ember 0', '1,4': 'wood 1' }),
  P('m4', 2, 125, '2,4 2,3 1,3', { '2,4': 'tre 1', '2,3': 'tide 0', '1,3': 'stone 1' }),
  P('m5', 2, 170, '-3,3 -2,3', { '-3,3': 'tide 0', '-2,3': 'tide 0' }),
  P('m6', 2, 250, '-1,3 0,3', { '-1,3': '@seed2', '0,3': 'flower 2' }),
  P('m7', 2, 360, '-4,2 -3,2 -2,2', { '-4,2': 'tre 2', '-3,2': 'wood 2', '-2,2': 'stone 1' }),
  P('m8', 2, 520, '-1,2 0,2', { '-1,2': 'stone 2', '0,2': '#garden' }),
  P('m9', 2, 720, '1,2 2,2 3,2', { '1,2': 'tide 0', '2,2': 'tide 0', '3,2': 'tide 0' }),
  P('m10', 2, 960, '-4,1 -3,1 -2,1', { '-4,1': 'flower 3', '-3,1': 'wood 2', '-2,1': 'tre 1' }),
  P('m11', 2, 1230, '-1,1 0,1 1,1', { '-1,1': 'gold 0', '0,1': 'gold 0', '1,1': 'gold 0' }),
  P('m12', 2, 1550, '2,1 3,1 3,0', { '2,1': 'stone 2', '3,1': 'tre 2', '3,0': 'tre 3' }),
  P('m13', 2, 1900, '-3,0 -2,0 -1,0', { '-3,0': 'tre 3', '-2,0': 'gold 0', '-1,0': 'flower 3' }),
  P('m14', 2, 2350, '0,0 1,0 2,0', { '0,0': 'gold 0', '1,0': 'tre 3', '2,0': 'gold 0' }),
];
export const PATCH = Object.fromEntries(PATCHES.map(p => [p.id, p])), patchAt = {}; for (const p of PATCHES) for (const t of p.tiles) patchAt[t] = p;
const START = [...CELLS].filter(([k, c]) => !c.coast && c.area === 1 && !patchAt[k]).map(([k]) => k);
const thing = s => { if (s[0] === '@') return { src: s.slice(1) }; if (s[0] === '#') return { ruin: s.slice(1) }; const [k, t] = s.split(' '); return { k, t: +t } };
export const under = p => p.tiles.filter(t => p.has[t]).map(t => [t, thing(p.has[t])]);

// ---------- the save ----------
export const canSail = (S, R) => !!S.isle || R.houseDone(S, 'roost');
export function sail(S) {
  if (S.isle) return S.isle;
  const b = { '-4,7': { src: 'seed' }, '-5,8': { src: 'drift' }, '-3,8': { k: 'flower', t: 0 }, '-2,8': { k: 'flower', t: 0 }, '-3,6': { k: 'flower', t: 0 }, '-1,7': { k: 'ember', t: 0 }, '-4,9': { k: 'wood', t: 0 } };
  return S.isle = { v: 1, b, open: {}, light: 0, boat: S.boat || 0, crates: 0, crateN: 0, bag: [], dr: [], ruin: {}, done: {}, disc: {}, tut: {} };
}
export const isOpen = (I, k) => { const c = CELLS.get(k); if (!c || c.coast) return false; const p = patchAt[k]; return p ? !!I.open[p.id] : START.includes(k) };
export const freeTiles = (I, from) => { const l = [...CELLS.keys()].filter(k => isOpen(I, k) && !I.b[k]); if (from) { const a = pos(from), d = k => { const p = pos(k); return Math.hypot(p.x - a.x, p.z - a.z) }; l.sort((x, y) => d(x) - d(y)) } return l };
export const fixed = c => !!(c && (c.src || c.ruin));
export const same = (a, b) => !!a && !!b && !!a.k && a.k === b.k && a.t === b.t;

// ---------- merging ----------
// the tiles that would merge if `c` stood on `at` (without `at` itself)
export function group(I, at, c, skip) {
  const out = [], seen = new Set([at, skip]); let edge = [at];
  while (edge.length) { const nx = []; for (const k of edge) for (const n of near(k)) if (!seen.has(n) && isOpen(I, n) && same(I.b[n], c)) { seen.add(n); out.push(n); nx.push(n) } edge = nx } return out;
}
export const outcome = n => ({ made: Math.floor(n / 5) * 2 + Math.floor(n % 5 / 3), left: n % 5 % 3 });
const bloomIn = I => I.ruin.garden?.done ? REST * 0.7 : REST;
export const fresh = (I, k, t, now) => k === 'flower' && t > 0 ? { k, t, r: now + bloomIn(I) } : { k, t };
export const lit = (c, now) => !!c && c.k === 'flower' && c.t > 0 && (c.r || 0) <= now;
const addLight = (S, n) => { const I = S.isle, all = PATCHES.every(p => I.open[p.id]), was = I.light; I.light = all ? Math.max(was, Math.min(LIGHT_CAP, was + n)) : was + n; return I.light - was };
const know = (I, c) => { const id = c.k + c.t; if (I.disc[id]) return false; I.disc[id] = 1; return true };
// Put what stands on `from` (or an item from outside: `from` = { item }) down on `to`.
// returns null or { kind: 'move' | 'swap' | 'merge' | 'give', ... }
export function put(S, from, to, now) {
  const I = S.isle, out = typeof from === 'object', c = out ? from.item : I.b[from], d = I.b[to]; if (!c || fixed(c) || !isOpen(I, to) || from === to) return null;
  if (d?.ruin) { const g = give(S, d.ruin, c); if (!g) return null; if (!out) delete I.b[from]; return { kind: 'give', at: to, ...g } }
  if (d?.src) return null;
  const join = same(c, d) || !d, g = join && canGrow(c) ? group(I, to, c, out ? null : from) : [], n = g.length + (d ? 2 : 1);
  if (n >= 3) {
    if (!out) delete I.b[from]; delete I.b[to]; g.forEach(k => delete I.b[k]);
    return { kind: 'merge', ...settle(S, c, n, [to, ...g], now), from: g, at: to };
  }
  if (d) { if (out || same(c, d)) return null; I.b[to] = c; I.b[from] = d; return { kind: 'swap', at: to } }
  if (!out) delete I.b[from]; I.b[to] = c; return { kind: 'move', at: to };
}
function settle(S, c, n, tiles, now) {
  const I = S.isle, { made, left } = outcome(n), res = { n, made: [], hatched: [], light: 0, neu: null };
  if (KIND[c.k].egg) { for (let i = 0; i < made; i++) { const d = { k: c.k, t: 2 }; I.dr.push(d); res.hatched.push(d) } }
  else for (let i = 0; i < made; i++) { const it = fresh(I, c.k, c.t + 1, now); I.b[tiles[i]] = it; res.made.push(tiles[i]); if (c.k === 'flower') res.light += addLight(S, MERGE_LIGHT[c.t + 1]); if (know(I, it)) res.neu = it }
  for (let i = 0; i < left; i++) I.b[tiles[(KIND[c.k].egg ? 0 : made) + i]] = { ...c };
  return res;
}
// ---------- helpers, treasure, flowers ----------
export function tapSource(S, k, now, rnd = Math.random) {
  const I = S.isle, s = SRC[I.b[k]?.src]; if (!s) return null; const f = freeTiles(I, k)[0]; if (!f) return { full: true };
  let x = rnd(), d = s.drop[0]; for (const e of s.drop) { d = e; if ((x -= e[2]) < 0) break } I.b[f] = fresh(I, d[0], d[1], now); return { at: f, item: I.b[f] };
}
export function pickLight(S, k, now, mult = 1) { const c = S.isle.b[k]; if (!lit(c, now)) return 0; c.r = now + bloomIn(S.isle); return addLight(S, Math.max(1, Math.round(BLOOM[c.t] * mult))) }
export function cash(S, k) { const c = S.isle.b[k]; if (c?.k !== 'tre') return null; const coins = TRE[c.t], gems = c.t === 3 ? CHEST_GEMS : 0; S.coins += coins; S.gems += gems; delete S.isle.b[k]; return { coins, gems } }
// trade something you don't need for a few coins, so the land can never jam
export const tradeFor = c => c.k && !KIND[c.k].egg && c.k !== 'tre' ? 2 ** c.t : 0;
export function trade(S, k) { const c = S.isle.b[k], n = c ? tradeFor(c) : 0; if (!n) return 0; S.coins += n; delete S.isle.b[k]; return n }
export function bagIn(S, k) { const I = S.isle, c = I.b[k]; if (!c || fixed(c) || I.bag.length >= BAG) return false; I.bag.push(c); delete I.b[k]; return true }
export function bagOut(S, i) { const I = S.isle, c = I.bag[i], f = freeTiles(I, '-3,7')[0]; if (!c || !f) return null; I.bag.splice(i, 1); I.b[f] = c; return f }
// ---------- mist ----------
export const reach = (I, p) => !I.open[p.id] && p.tiles.some(t => near(t).some(n => isOpen(I, n)));
export const reachable = I => PATCHES.filter(p => reach(I, p));
export function clearPatch(S, id, now) {
  const I = S.isle, p = PATCH[id]; if (!reach(I, p) || I.light < p.cost) return null; I.light -= p.cost; I.open[id] = 1;
  for (const [t, c] of under(p)) I.b[t] = c.k ? { ...fresh(I, c.k, c.t, now), ...(c.k === 'flower' && c.t ? { r: now } : {}) } : c;
  return { p, area: finish(S, p.area) };
}
export const areaLeft = (I, a) => ({ of: PATCHES.filter(p => p.area === a).length, have: PATCHES.filter(p => p.area === a && I.open[p.id]).length, ruin: Object.keys(RUIN).find(k => RUIN[k].area === a) });
export const areaNow = I => BUILT.find(a => !I.done[a]) || null;
function finish(S, a) { // an area is finished when its mist is gone and its ruin stands again
  const I = S.isle, l = areaLeft(I, a); if (I.done[a] || l.have < l.of || !I.ruin[l.ruin]?.done) return null; I.done[a] = 1; const g = AREAS[a].gift; S.coins += g.coins; S.gems += g.gems; S.energy += g.energy; if (g.egg) S.gifts.push({ k: g.egg, t: 1 }, { k: g.egg, t: 1 }); return a;
}
// ---------- ruins ----------
export const needs = (I, id) => RUIN[id].need.map(([k, t, n], i) => ({ k, t, n, have: I.ruin[id]?.got?.[i] || 0 }));
export const wants = (I, id, c) => !I.ruin[id]?.done && !!c?.k && needs(I, id).some(w => w.k === c.k && w.t === c.t && w.have < w.n);
function give(S, id, c) {
  const I = S.isle; if (!wants(I, id, c)) return null; const r = I.ruin[id] ||= { got: {} }, i = RUIN[id].need.findIndex(([k, t, n], j) => k === c.k && t === c.t && (r.got[j] || 0) < n); r.got[i] = (r.got[i] || 0) + 1;
  if (needs(I, id).every(w => w.have >= w.n)) { r.done = 1; return { ruin: id, done: true, area: finish(S, RUIN[id].area) } } return { ruin: id, done: false };
}
// ---------- the boat: five town orders fill it ----------
export const BOAT_NEED = 5, CRATES_MAX = 5, EGGS = ['ember', 'ember', 'ember', 'tide', 'tide', 'tide', 'gold', 'gold', 'gold'];
export function served(S) { const I = S.isle; if (!I || I.crates >= CRATES_MAX) return false; if (++I.boat < BOAT_NEED) return false; I.boat = 0; I.crates++; return true }
export const crateSize = I => I.ruin.boat?.done ? 6 : 4;
export function unload(S, now) {
  const I = S.isle; if (!I.crates) return null; const n = crateSize(I), f = freeTiles(I, '-3,9'); if (f.length < n) return { full: n };
  const list = [['flower', 1], ['wood', 1], ['stone', 1], [EGGS[I.crateN % EGGS.length], 0], ['flower', 1], ['flower', 2]].slice(0, n); I.crates--; I.crateN++; return { at: list.map(([k, t], i) => { I.b[f[i]] = fresh(I, k, t, now); return f[i] }) };
}
// ---------- dragons ----------
// they fly to a flower in bloom and bring you its light. d.job = { at, s: 'go' | 'pick', w: seconds left }
export const DR_MULT = { 2: 1.5, 3: 2.5, 4: 4, 5: 6 }, DR_MAX = 12;
export const speed = d => (d.k === 'ember' ? 3.4 : 2.6) * (1 + (d.t - 2) * 0.08);
export const alike = (I, d) => I.dr.filter(x => x.k === d.k && x.t === d.t).length;
export function growDragon(S, d) { const I = S.isle; if (d.t >= 5 || alike(I, d) < 3) return null; let n = 0; I.dr = I.dr.filter(x => !(x.k === d.k && x.t === d.t && n < 3 && ++n)); const x = { k: d.k, t: d.t + 1 }; I.dr.push(x); return x }
// jobs are not saved: `W` is a Map(dragon -> job) that lives as long as the screen
export function step(S, W, dt, now, rnd = Math.random) {
  const I = S.isle, ev = [];
  for (const d of I.dr) {
    let j = W.get(d); if (!j) W.set(d, j = { s: 'rest', w: 1 + rnd() * 3, x: pos('-3,7').x + rnd() * 4 - 2, z: pos('-3,7').z + rnd() * 3 - 2 });
    j.w -= dt; if (j.w > 0) continue;
    if (j.s === 'go') { j.s = 'pick'; j.w = 1.8; j.x = j.tx; j.z = j.tz; continue }
    if (j.s === 'pick') { const n = pickLight(S, j.at, now, DR_MULT[d.t]); if (n) { const e = { d, at: j.at, light: n }; ev.push(e); const f = rnd() < 0.09 && d.k !== 'ember' && freeTiles(I, j.at)[0]; if (f) { I.b[f] = d.k === 'tide' ? { k: 'flower', t: 0 } : { k: 'tre', t: 0 }; e.gift = f } } j.s = 'rest'; j.w = 1.2 + rnd() * 2.6; j.at = null; continue }
    const busy = new Set([...W.values()].map(x => x.at)); let best = null, bd = 1e9; for (const k in I.b) if (lit(I.b[k], now) && !busy.has(k)) { const p = pos(k), q = Math.hypot(p.x - j.x, p.z - j.z) - BLOOM[I.b[k].t] * 2; if (q < bd) { bd = q; best = k } }
    if (!best) { j.w = 1.5 + rnd() * 2; continue }
    const p = pos(best); j.s = 'go'; j.at = best; j.tx = p.x; j.tz = p.z; j.w = j.w0 = Math.max(0.6, Math.hypot(p.x - j.x, p.z - j.z) / speed(d));
  }
  return ev;
}
export const waiting = S => !!S.isle && S.isle.crates > 0;
