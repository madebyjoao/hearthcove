// proves the map: no yard, public place, street, mountain or coast stands on another. Also draws /tmp/land.svg
import fs from 'fs'; import * as L from '../src/land.js';
const bad = L.LOST.map(k => 'no street to ' + L.XZ(...L.kq(k)).map(v => v.toFixed(1)));
const R = L.RECTS, gap = (a, b) => Math.max(a.x0 - b.x1, b.x0 - a.x1, a.z0 - b.z1, b.z0 - a.z1);
let minYY = 9, minRoad = 9;
for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const g = gap(R[i], R[j]); minYY = Math.min(minYY, g); if (g < 0.45) bad.push(`${R[i].kind} ${R[i].id} / ${R[j].kind} ${R[j].id}: ${g.toFixed(2)}`) }
for (const [k, ls] of L.LINKS) { const [q, r] = L.kq(k), [x, z] = L.XZ(q, r); for (const i of ls) { const [a, b] = L.DIRS[i], [x2, z2] = L.XZ(q + a, r + b); for (let t = 0; t <= 1; t += 0.1) for (const c of R) { const g = L.gapTo(c, x + (x2 - x) * t, z + (z2 - z) * t); minRoad = Math.min(minRoad, g); if (g < 0.7) bad.push(`street at ${x},${z.toFixed(1)} / ${c.kind} ${c.id}: ${g.toFixed(2)}`) } } }
for (const c of R) for (const x of [c.x0, c.x1]) for (const z of [c.z0, c.z1]) { let best = 9, w = -1; for (const k of L.LAND) { const [hx, hz] = L.XZ(...L.kq(k)), d = Math.hypot(hx - x, hz - z); if (d < best) { best = d; w = L.RING.get(k) } } if (w < 1 || best > 1.2) bad.push(`${c.kind} ${c.id} hangs over the coast at ${x},${z.toFixed(1)}`) }
for (const [n, q, r] of L.MOUNT) { const [x, z] = L.XZ(q, r); if (!L.LAND.has(L.key(q, r)) || L.ring(q, r) < 1) bad.push(n + ' off the island'); for (const c of R) if (L.gapTo(c, x, z) < 1.6) bad.push(`${n} / ${c.kind} ${c.id}: ${L.gapTo(c, x, z).toFixed(2)}`); if (L.ROAD.has(L.key(q, r))) bad.push(n + ' on street') }
for (const c of R) { const g = L.gapTo(c, 0, 0); if (g < L.PLAZA) bad.push(`square / ${c.kind} ${c.id}: ${g.toFixed(2)}`) }
const S = 16, X = v => (v + 32) * S, Z = v => (v + 25) * S; let o = `<svg xmlns="http://www.w3.org/2000/svg" width="${64 * S}" height="${46 * S}"><rect width="100%" height="100%" fill="#7cc8e8"/>`;
for (const k of L.LAND) { const [x, z] = L.XZ(...L.kq(k)); const p = [...Array(6)].map((_, i) => { const a = (i + 0.5) * Math.PI / 3; return `${X(x + Math.cos(a) * 1.155)},${Z(z + Math.sin(a) * 1.155)}` }).join(' '); o += `<polygon points="${p}" fill="${L.RING.get(k) ? '#8cc860' : '#e8d8a0'}" stroke="#7ab050"/>` }
for (const [k, ls] of L.LINKS) { const [q, r] = L.kq(k), [x, z] = L.XZ(q, r); for (const i of ls) { const [a, b] = L.XZ(q + L.DIRS[i][0], r + L.DIRS[i][1]); o += `<line x1="${X(x)}" y1="${Z(z)}" x2="${X(a)}" y2="${Z(b)}" stroke="#c89868" stroke-width="10" stroke-linecap="round"/>` } }
for (const c of R) o += `<rect x="${X(c.x0)}" y="${Z(c.z0)}" width="${(c.x1 - c.x0) * S}" height="${(c.z1 - c.z0) * S}" fill="${c.kind === 'yard' ? '#c05030' : '#4080d0'}" opacity=".75"/><text x="${X(c.x0) + 4}" y="${Z(c.z0) + 16}" font-size="13" fill="#fff">${c.id}</text>`;
for (const [n, q, r] of L.MOUNT) { const [x, z] = L.XZ(q, r); o += `<circle cx="${X(x)}" cy="${Z(z)}" r="26" fill="#667"/>` } o += `<circle cx="${X(0)}" cy="${Z(0)}" r="${1.7 * S}" fill="#eee"/></svg>`; fs.writeFileSync('/tmp/land.svg', o);
for (const k of L.LAND) if (L.RING.get(k) === 0) { }
console.log(`land ${L.LAND.size}, streets ${L.ROAD.size}, smallest gap between plots ${minYY.toFixed(2)}, street to fence ${minRoad.toFixed(2)}`);
console.log(bad.length ? 'FAIL\n' + [...new Set(bad)].join('\n') : 'PASS'); process.exit(bad.length ? 1 : 0);
