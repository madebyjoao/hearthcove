// How long the Misty Isle takes. node tools/sim_isle.mjs [seconds per action] [seeds] [minutes between boats] [max hours]
import * as M from '../src/isle.js';
const ACT = +(process.argv[2] || 3.5), SEEDS = +(process.argv[3] || 12), BOAT = +(process.argv[4] || 20), MAXH = +(process.argv[5] || 20);
function run(sd) {
  let seed = sd * 7919; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const S = { coins: 0, gems: 0, energy: 0, gifts: [] }, I = M.sail(S), W = new Map(), ev = [], src = { merge: 0, tap: 0, dragon: 0 }; let t = 0, acts = 0, full = 0, next = BOAT * 60, taps = 0;
  const now = () => t * 1000, act = () => { acts++; for (let k = 0; k < 7; k++) { t += ACT / 7; for (const e of M.step(S, W, ACT / 7, now(), rnd)) src.dragon += e.light } };
  const kinds = () => { const m = {}; for (const k in I.b) { const c = I.b[k]; if (M.canGrow(c)) (m[c.k + ' ' + c.t] ||= []).push(k) } return m };
  const need = () => { const m = {}; for (const id in M.RUIN) if (Object.values(I.b).some(c => c.ruin === id) && !I.ruin[id]?.done) for (const w of M.needs(I, id)) if (w.have < w.n) m[w.k + ' ' + w.t] = [id, w.n - w.have]; return m };
  while (t < MAXH * 3600 && Object.keys(I.done).length < 2) {
    if (t > next) { next += BOAT * 60; I.crates = Math.min(5, I.crates + 1) }
    act(); const nd = need(), f = M.freeTiles(I);
    // give to a ruin
    { let ok = 0; for (const k in I.b) { const c = I.b[k], w = c.k && nd[c.k + ' ' + c.t]; if (w) { const r = M.put(S, k, M.RUIN[w[0]].at, now()); if (r?.done) ev.push([t, 'RUIN ' + r.ruin]); if (r?.area) ev.push([t, 'AREA ' + r.area]); ok = 1; break } } if (ok) continue }
    { const p = M.reachable(I).sort((a, b) => a.cost - b.cost)[0]; if (p && I.light >= p.cost) { const r = M.clearPatch(S, p.id, now()); ev.push([t, p.id]); if (r.area) ev.push([t, 'AREA ' + r.area]); continue } }
    { const d = I.dr.find(d => M.alike(I, d) >= 3 && d.t < 5); if (d) { M.growDragon(S, d); continue } }
    if (I.crates && f.length >= M.crateSize(I) + 1) { M.unload(S, now()); continue }
    // merge: gather three or more alike
    { const ks = kinds(), l = Object.entries(ks).filter(([k, v]) => v.length - (nd[k]?.[1] || 0) >= 3).sort((a, b) => b[1].length - a[1].length)[0];
      if (l) { const list = l[1], c = I.b[list[0]], comp = k => [k, ...M.group(I, k, I.b[k], null)], best = list.map(comp).sort((a, b) => b.length - a.length)[0], rest = list.filter(k => !best.includes(k));
        const to = best.flatMap(M.near).find(n => M.isOpen(I, n) && !best.includes(n) && !M.fixed(I.b[n]) && !(I.b[n] && M.same(I.b[n], c)));
        if (best.length >= 2) { const f5 = list.length >= 5 && best.length < 4 && to && !I.b[to] && rest.length; const r = f5 ? M.put(S, rest[0], to, now()) : M.put(S, rest[0] || best[0], rest[0] ? best[0] : best[1], now()); if (r?.light) src.merge += r.light; if (r) continue }
        if (rest.length && to) { const r = M.put(S, rest[0], to, now()); if (r?.light) src.merge += r.light; continue }
        if (!rest.length && best.length >= 3) { const r = M.put(S, best[0], best[1], now()); if (r?.light) src.merge += r.light; if (r) continue } } }
    { const k = Object.keys(I.b).filter(k => M.lit(I.b[k], now()) && I.b[k].t >= 2).sort((a, b) => I.b[b].t - I.b[a].t)[0]; if (k) { src.tap += M.pickLight(S, k, now()); continue } }
    { const k = Object.keys(I.b).find(k => I.b[k].k === 'tre' && (I.b[k].t === 3 || f.length < 4)); if (k) { M.cash(S, k); continue } }
    if (f.length < 2) { full++; const k = Object.keys(I.b).filter(k => M.tradeFor(I.b[k])).sort((a, b) => I.b[a].t - I.b[b].t)[0]; if (k) { M.trade(S, k); continue } }
    // tap a source: wood and stone while a ruin needs them, seeds otherwise
    const at = s => Object.keys(I.b).find(k => I.b[k].src === s), ruinW = Object.keys(nd).some(k => /wood|stone/.test(k)); taps++;
    M.tapSource(S, ruinW && rnd() < 0.5 ? at('drift') : at('seed2') || at('seed'), now(), rnd);
  }
  return { ev, S, I, acts, src, full, taps, t };
}
const fm = s => s == null ? '-' : `${Math.floor(s / 3600)}h${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}`, R = [...Array(SEEDS)].map((_, i) => run(i + 1)), med = a => { a = a.map(x => x ?? 1e9).sort((x, y) => x - y); return a[a.length >> 1] };
const at = (r, n) => r.ev.find(e => e[1] === n)?.[0];
console.log(`${SEEDS} players, ${ACT} s an action, a boat every ${BOAT} min`);
for (const n of [...M.PATCHES.map(p => p.id), 'RUIN boat', 'RUIN garden', 'AREA 1', 'AREA 2']) { const a = R.map(r => at(r, n)); console.log(n.padEnd(12), fm(med(a)), ` ${fm(Math.min(...a.map(x => x ?? 1e9)))} to ${fm(Math.max(...a.map(x => x ?? 1e6)))}`) }
const avg = f => Math.round(R.reduce((a, r) => a + f(r), 0) / R.length);
console.log(`light: merges ${avg(r => r.src.merge)}, your taps ${avg(r => r.src.tap)}, dragons ${avg(r => r.src.dragon)} | coins ${avg(r => r.S.coins)}, gems ${avg(r => r.S.gems)}, energy ${avg(r => r.S.energy)} | dragons ${avg(r => r.I.dr.length)} | source taps ${avg(r => r.taps)} of ${avg(r => r.acts)} actions, land full ${avg(r => r.full)}`);
