// Pacing sim: a bot plays Hearthcove's rules. node tools/sim.mjs [hours] [seconds per action] [seed]
import * as R from '../src/rules.js';
const HOURS = +(process.argv[2] || 6), ACT = +(process.argv[3] || 2), SEED = +(process.argv[4] || 1);
let seed = SEED * 9973; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function run(log) {
  let now = 0; const S = R.fresh(0);
  const ev = []; let decorE = 0, spots = 0, freeTaps = 0, waited = 0, taps = 0, burned = 0, orders = 0, burnE = 0;
  const empties = () => S.board.map((c, i) => c ? -1 : i).filter(i => i >= 0);
  const fillOrders = () => { while (S.orders.length < 4) S.orders.push(R.newOrder(S, rnd)); };
  const placeGifts = () => { while (S.gifts.length && empties().length) { const i = empties()[0]; S.board[i] = S.gifts.shift(); } };
  const wanted = () => { const w = {}; S.orders.forEach(o => o.wants.forEach(x => { w[x.k + x.t] = 1; for (let t = 0; t < x.t; t++) w[x.k + t] = 1; })); return w; };
  fillOrders();
  while (now < HOURS * 3600) {
    now += ACT; R.regen(S, now * 1000); R.tideRegen(S, now * 1000);
    S.emberAcc = Math.min(5, S.emberAcc + R.emberRate(S) * ACT);
    while (S.emberAcc >= 1 && empties().length) { S.emberAcc--; const gs = S.board.filter(c => c && c.g); const g = gs[Math.floor(rnd() * gs.length)]; S.board[empties()[0]] = R.genDrop(g, rnd, S); freeTaps++; }
    placeGifts();
    // serve
    const h = R.have(S);
    const o = S.orders.find(o => R.orderReady(o, h));
    if (o) {
      o.wants.forEach(w => { const i = S.board.findIndex(c => c && !c.g && !c.s && c.k === w.k && c.t === w.t); S.board[i] = null; });
      S.coins += Math.round(o.coins * R.goldMult(S)); S.energy += o.e; if (o.egg) S.gifts.push({ k: o.egg, t: 0 }); const up = R.addXp(S, o.xp); if (up) ev.push([now, 'level ' + S.lvl]);
      S.orders = S.orders.filter(x => x !== o); fillOrders(); orders++; continue;
    }
    // build
    const can = R.PLOTS.filter(p => S.plots[p.id] < 3 && !(p.need && S.lvl < p.need)).sort((a, b) => a.cost[S.plots[a.id]] - b.cost[S.plots[b.id]])[0];
    if (can && S.coins >= can.cost[S.plots[can.id]]) {
      S.coins -= can.cost[S.plots[can.id]]; const lv = ++S.plots[can.id];
      S.gifts.push(...R.plotGifts(can, lv)); if (can.gen) S.unl[can.gen] = 1;
      R.addXp(S, R.PLOT_XP * lv); ev.push([now, `${can.id} L${lv}`]); continue;
    }
    // send grown dragons to the roost
    const di = S.board.findIndex(c => c && !c.s && R.CH[c.k]?.dragon && c.t >= 2);
    if (di >= 0) { const d = S.board[di]; const slots = R.roostSlots(S);
      if (S.roost.length < slots) { S.roost.push(d); S.board[di] = null; ev.push([now, `roost ${d.k} t${d.t}`]); continue; }
      const w = S.roost.reduce((m, x, i) => x.t < S.roost[m].t ? i : m, 0);
      if (S.roost.length && S.roost[w].t < d.t) { S.board[di] = S.roost[w]; S.roost[w] = d; ev.push([now, `roost ${d.k} t${d.t}`]); continue; } }
    // decorate rooms when no building is affordable (bot keeps a reserve for the next building)
    { const next = R.PLOTS.filter(p => S.plots[p.id] < 3 && !(p.need && S.lvl < p.need)).map(p => p.cost[S.plots[p.id]]).sort((a, b) => a - b)[0] ?? 0;
      const opts = R.ROOMS.filter(r => R.roomOpen(S, r)).flatMap(r => r.spots.filter(s => S.rooms?.[r.id]?.[s] == null).map(s => [r, s, R.spotCost(r, s)])).sort((a, b) => a[2] - b[2]);
      if (opts.length && S.coins - opts[0][2] >= next * 0.6) { const [r, s] = opts[0]; const res = R.buySpot(S, r, s, 0); decorE += res.energy; spots++; if (res.roomDone) ev.push([now, 'room ' + r.id]); continue; } }
    // collect
    const ci = S.board.findIndex(c => c && !c.s && R.CH[c?.k]?.collect && (c.t >= 2 || c.k === 'bolt' && S.energy < 5 || empties().length < 4));
    if (ci >= 0) { const c = S.board[ci]; const v = R.CH[c.k].val[c.t]; if (c.k === 'coin') S.coins += v; else if (c.k === 'gem') S.gems += v; else S.energy += v; S.board[ci] = null; continue; }
    // merge (lowest tier first; generators too)
    let done = false;
    const idx = S.board.map((c, i) => i).filter(i => S.board[i] && !S.board[i].s);
    idx.sort((a, b) => (S.board[a].t ?? -1) - (S.board[b].t ?? -1));
    for (const a of idx) { for (let b = 0; b < S.board.length; b++) { if (a === b) continue; const k = R.mergeKind(S.board[a], S.board[b]);
      if (k === 'merge' || k === 'unseal') { const A = S.board[a]; S.board[a] = null; S.board[b] = { k: A.k, t: A.t + 1 }; if (A.t + 1 > (S.disc[A.k] ?? -1)) S.disc[A.k] = A.t + 1; done = true; break; }
      if (k === 'gen') { const A = S.board[a]; S.board[a] = null; S.board[b] = { g: A.g, l: (A.l || 1) + 1 }; ev.push([now, `gen ${A.g} L${(A.l || 1) + 1}`]); done = true; break; } }
      if (done) break; }
    if (done) continue;
    // board crowded: burn the least useful item
    const w = wanted();
    if (empties().length < 2) {
      const cand = S.board.map((c, i) => [c, i]).filter(([c]) => c && !c.g && !c.s && !R.CH[c.k].collect && !R.CH[c.k].dragon && !w[c.k + c.t]).sort((a, b) => a[0].t - b[0].t)[0];
      if (cand) { burnE += R.burnItem(S, cand[0]); S.board[cand[1]] = null; burned++; continue; }
    }
    // tap a generator (prefer chains the orders want)
    if (!empties().length) { now += 5; continue; }
    if (S.energy <= 0) { const dt = R.REGEN_MS / 1000; now += dt; waited += dt; continue; }
    const need = {}; S.orders.forEach(o => o.wants.forEach(x => need[x.k] = (need[x.k] || 0) + 2 ** x.t));
    const gens = S.board.map((c, i) => [c, i]).filter(([c]) => c && c.g);
    gens.sort((a, b) => (need[b[0].g] || 0) - (need[a[0].g] || 0) + (b[0].l - a[0].l) * 0.1);
    let g = gens[0]; if (rnd() < 0.15) g = gens[Math.floor(rnd() * gens.length)];
    const d = R.genDrop(g[0], rnd, S); S.energy--; taps++;
    S.board[empties().sort((a, b) => Math.abs(a - g[1]) - Math.abs(b - g[1]))[0]] = d;
  }
  return { S, ev, waited, taps, burned, orders, burnE, freeTaps, decorE, spots };
}

const r = run();
const fmt = s => `${Math.floor(s / 3600)}h${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}`;
const L1 = R.PLOTS.map(p => r.ev.find(e => e[1] === `${p.id} L1`)).filter(Boolean);
console.log(`Sim: ${HOURS} h of play, one action per ${ACT}s, seed ${SEED}`);
console.log(`Level ${r.S.lvl}, coins left ${r.S.coins}, gems ${r.S.gems}, orders ${r.orders}, taps ${r.taps}, burned ${r.burned} (+${r.burnE} energy)`);
console.log(`Dragons in the roost: ${r.S.roost.map(d => d.k + ' t' + d.t).join(', ') || 'none'}; free taps by ember dragons ${r.freeTaps}`);
console.log(`Decorating: ${r.spots} spots bought, +${r.decorE} energy`);
console.log(`Waiting for energy: ${fmt(r.waited)} (${Math.round(100 * r.waited / (HOURS * 3600))}% of the time)`);
console.log('Town:', R.PLOTS.map(p => `${p.id} ${r.S.plots[p.id]}`).join(', '));
console.log('Milestones:'); r.ev.filter(e => /L\d|level (3|5|8|10)$|roost|room/.test(e[1])).forEach(e => console.log('  ' + fmt(e[0]) + '  ' + e[1]));
