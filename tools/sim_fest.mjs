// how many snowflakes the festival takes, played by a sensible bot. node tools/sim_fest.mjs [runs]
import * as F from '../src/fest.js';
const N = +process.argv[2] || 200, res = [];
for (let r = 0; r < N; r++) {
  const S = { energy: 0, gems: 0, coins: 0, deco: {}, fest: F.newFest(2026) }, f = S.fest; f.fl = 1e6; let taps = 0, stuck = 0; const at = {};
  while (!f.tree && taps < 4000) {
    let best = null, bs = -1;
    for (let a = 0; a < f.b.length; a++) for (let b = 0; b < f.b.length; b++) if (F.festKind(f, a, b) === 'merge') { const near = [b - 1, b + 1, b - F.FC, b + F.FC].filter(i => f.ice[i] && f.b[a] + 1 >= F.NEED[f.ice[i]] && (Math.abs(i % F.FC - b % F.FC) <= 1)).length; const s = near * 3 + (f.ice[b] ? 5 : 0) + 1 - f.b[a] * 0.1; if (s > bs) { bs = s; best = [a, b] } }
    // a thoughtful player first slides a pair next to the ice
    if (best && bs < 2) { const [a, b] = best, open = f.b.map((t, i) => t == null && !f.ice[i] && i !== F.BOX ? i : -1).filter(i => i >= 0), nr = i => [i - F.FC, i + F.FC, i % F.FC ? i - 1 : -1, i % F.FC < F.FC - 1 ? i + 1 : -1].filter(j => f.ice[j] > 0 && f.b[a] + 1 >= F.NEED[f.ice[j]]).length; const c = open.sort((x, y) => nr(y) - nr(x))[0]; if (c != null && nr(c)) { F.festMove(S, b, c); best = [a, c] } }
    if (best) { const o = F.festMove(S, ...best); if (o.first || o.t > (at.b || 0)) { at.b = o.t; at[o.t] = taps } if (o.melted) at.melt = taps; continue }
    const q = F.festTap(S); if (q.no) { stuck++; let lo = -1; f.b.forEach((t, i) => { if (t != null && !f.ice[i] && i !== F.BOX && (lo < 0 || t < f.b[lo])) lo = i }); if (lo < 0) break; F.festBack(S, lo); continue } taps++;
  }
  res.push({ taps, stuck, at });
}
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
console.log('snowflakes to the tree: median', med(res.map(r => r.taps)), 'worst', Math.max(...res.map(r => r.taps)), 'stuck', med(res.map(r => r.stuck)));
for (const k of [4, 5, 6, 7, 8, 9, 'melt']) console.log(k === 'melt' ? 'ice gone' : F.FEST.names[k], 'after', med(res.map(r => r.at[k] ?? 9999)), 'worst', Math.max(...res.map(r => r.at[k] ?? 9999)));
