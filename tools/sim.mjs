// Pacing sim: a bot plays Hearthcove's rules. node tools/sim.mjs [hours] [seconds per action] [seed]
import * as R from '../src/rules.js'; import * as T from '../src/story.js';
const STORY = !process.env.NOSTORY; let sOrd = 0, sV = 0;
// DAYS=7 SESS=1 plays 1 h a day for 7 days (energy refills overnight); DAILY=1 uses daily gifts and tasks
const DAYS = +(process.env.DAYS || 0), SESS = +(process.env.SESS || 1), DAILY = !!process.env.DAILY;
const HOURS = +(process.argv[2] || 6), ACT = +(process.argv[3] || 2), SEED = +(process.argv[4] || 1);
let seed = SEED * 9973; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function run(log) {
  let now = 0; const S = R.fresh(0);
  const ev = []; let decorE = 0, spots = 0, freeTaps = 0, waited = 0, mayorE = 0, taps = 0, burned = 0, orders = 0, burnE = 0;
  const empties = () => S.board.map((c, i) => c ? -1 : i).filter(i => i >= 0);
  const fillOrders = () => { while (S.orders.length < 4) S.orders.push(R.newOrder(S, rnd)); };
  const placeGifts = () => { while (S.gifts.length && empties().length) { const i = empties()[0]; S.board[i] = S.gifts.shift(); } };
  const allOrders = () => { const o = STORY && T.storyOrder(S); return o ? [...S.orders, o] : S.orders; };
  const wanted = () => { const w = {}; allOrders().forEach(o => o.wants.forEach(x => { w[x.k + x.t] = 1; for (let t = 0; t < x.t; t++) w[x.k + t] = 1; })); return w; };
  // the bot works like a person: half of the time on the order that is nearest, half on the story order
  const value = k => S.board.reduce((a, c) => a + (c && !c.g && !c.s && c.k === k ? 2 ** c.t : 0), 0);
  const focus = () => allOrders().map(o => { const by = {}; o.wants.forEach(w => by[w.k] = (by[w.k] || 0) + 2 ** w.t); return [o, Object.entries(by).reduce((a, [k, v]) => a + Math.max(1, v - value(k)), 0)]; }).sort((a, b) => !!b[0].story - !!a[0].story || a[1] - b[1]).slice(0, 2).map(x => x[0]);
  let freed = 0, jam = 0, maxFull = 0;
  fillOrders();
  const T0 = 9 * 3600; let day = 0, dailyE = 0, tasksDone = 0, chests = 0, played = 0, dayWait = [], w0 = 0;
  const hit = (id, n, k, t) => { if (DAILY) R.dailyHit(S, id, n, k, t); };
  const total = DAYS ? DAYS * SESS * 3600 : HOURS * 3600; let last = now = DAYS ? T0 : 0; S.eAt = S.tideAt = now * 1000;
  while (played < total) {
    played += now - last; if (DAYS && played >= (day + 1) * SESS * 3600) { dayWait.push(Math.round(100 * (waited - w0) / (SESS * 3600))); w0 = waited; day++; now = T0 + day * 86400; }
    last = now;
    if (DAILY) { const e0 = S.energy; R.rollDaily(S, now * 1000, { animals: 5 }, rnd); if (R.claimGift(S)) ev.push([played, 'gift ' + S.daily.giftN]); S.daily.tasks.forEach((t, i) => { if ((t.id === 'hello' || t.id === 'pet') && t.have < t.goal) { t.have = t.goal; now += 15; } if (R.claimTask(S, i)) tasksDone++; }); if (R.claimChest(S)) chests++; dailyE += S.energy - e0; }
    now += ACT; R.regen(S, now * 1000); R.tideRegen(S, now * 1000);
    S.emberAcc = Math.min(5, S.emberAcc + R.emberRate(S) * ACT);
    while (S.emberAcc >= 1 && empties().length) { S.emberAcc--; const gs = S.board.filter(c => c && c.g); const g = gs[Math.floor(rnd() * gs.length)]; S.board[empties()[0]] = R.genDrop(g, rnd, S); freeTaps++; }
    placeGifts();
    // serve
    const h = R.have(S);
    if (STORY) { const sc = T.scene(S); if (sc) { T.seen(S, sc); ev.push([played, `STORY ${sc.h} ${sc.part}`]); now += 40; continue; } }
    const o = allOrders().find(o => R.orderReady(o, h));
    if (o) {
      o.wants.forEach(w => { const i = S.board.findIndex(c => c && !c.g && !c.s && c.k === w.k && c.t === w.t); S.board[i] = null; });
      S.coins += Math.round(o.coins * R.goldMult(S)); S.energy += o.e; if (o.egg) S.gifts.push({ k: o.egg, t: 0 }); const up = R.addXp(S, o.xp); if (up) ev.push([played, 'level ' + S.lvl]);
      if (o.story) { T.storyServed(S, o); sOrd++; sV += o.wants.reduce((a, w) => a + 2 ** w.t, 0); } else if (STORY) T.befriend(S, T.whoOf(o), 1);
      if (STORY) { const d = Math.floor(now / 86400); for (const w of R.met(S).slice(0, 5)) T.hello(S, w, d); for (const w in R.NAMES) while (T.heartReady(S, w)) { const g = T.claimHeart(S, w); ev.push([played, `HEART ${w} ${g.i}`]); } }
      S.orders = S.orders.filter(x => x !== o); fillOrders(); orders++; hit('serve'); continue;
    }
    // build
    const can = R.PLOTS.filter(p => S.plots[p.id] < 3 && R.houseOpen(S, p.id)).sort((a, b) => a.cost[S.plots[a.id]] - b.cost[S.plots[b.id]])[0];
    if (can && S.coins >= can.cost[S.plots[can.id]]) {
      S.coins -= can.cost[S.plots[can.id]]; const lv = ++S.plots[can.id];
      S.gifts.push(...R.plotGifts(can, lv)); if (can.gen) S.unl[can.gen] = 1;
      R.addXp(S, R.PLOT_XP * lv); ev.push([played, `${can.id} L${lv}`]); continue;
    }
    // send grown dragons to the roost
    const di = S.board.findIndex(c => c && !c.s && R.CH[c.k]?.dragon && c.t >= 2);
    if (di >= 0) { const d = S.board[di]; const slots = R.roostSlots(S);
      if (S.roost.length < slots) { S.roost.push(d); S.board[di] = null; ev.push([played, `roost ${d.k} t${d.t}`]); continue; }
      const w = S.roost.reduce((m, x, i) => x.t < S.roost[m].t ? i : m, 0);
      if (S.roost.length && S.roost[w].t < d.t) { S.board[di] = S.roost[w]; S.roost[w] = d; ev.push([played, `roost ${d.k} t${d.t}`]); continue; } }
    if (di >= 0 && S.plots.roost && !process.env.KEEPDR) { let j = -1; S.board.forEach((c, i) => { if (c && !c.s && R.CH[c.k]?.dragon && c.t >= 2 && (c.t === 5 || empties().length < 4) && S.roost.length >= R.roostSlots(S) && (j < 0 || c.t > S.board[j].t)) j = i; }); if (j >= 0) { S.coins += R.FREE_COINS[S.board[j].t]; S.board[j] = null; freed++; continue; } }
    // decorate rooms when no building is affordable (bot keeps a reserve for the next building)
    { const next = R.PLOTS.filter(p => S.plots[p.id] < 3 && R.houseOpen(S, p.id)).map(p => p.cost[S.plots[p.id]]).sort((a, b) => a - b)[0] ?? 0;
      const opts = R.ROOMS.filter(r => R.houseOpen(S, r.b) && R.roomOpen(S, r)).flatMap(r => r.spots.filter(s => S.rooms?.[r.id]?.[s] == null).map(s => [r, s, R.spotCost(r, s)])).sort((a, b) => a[2] - b[2]);
      if (opts.length && S.coins - opts[0][2] >= next * 0.6) { const [r, s] = opts[0]; const res = R.buySpot(S, r, s, 0); decorE += res.energy; spots++; hit('deco'); if (res.roomDone) ev.push([played, 'room ' + r.id]); if (R.houseDone(S, r.b)) ev.push([played, 'HOUSE ' + r.b]); continue; } }
    // public places: with coins to spare after the next building; mayor rewards as they come
    { while (R.rankReady(S)) { const w = R.claimRank(S); ev.push([played, 'MAYOR ' + w.n]); mayorE += w.energy || 0; }
      const next = R.PLOTS.filter(p => S.plots[p.id] < 3 && R.houseOpen(S, p.id)).map(p => p.cost[S.plots[p.id]]).sort((a, b) => a - b)[0] ?? 0;
      const o = Object.keys(R.PLACES).filter(id => R.placeOpen(S, id)).flatMap(id => Object.keys(R.PLACES[id].pieces).filter(k => S.parks?.[id]?.[k] == null).map(k => [id, k, R.pieceCost(id, k)])).sort((a, b) => a[2] - b[2])[0];
      if (o && !process.env.NOPLACES && S.coins - o[2] >= next * 0.5) { const res = R.buyPiece(S, o[0], o[1], 0); mayorE += res.energy; if (res.done) ev.push([played, 'PLACE ' + o[0]]); continue; } }
    // collect
    const ci = S.board.findIndex(c => c && !c.s && R.CH[c?.k]?.collect && (c.t >= 2 || c.k === 'bolt' && S.energy < 5 || empties().length < 4));
    if (ci >= 0) { const c = S.board[ci]; const v = R.CH[c.k].val[c.t]; if (c.k === 'coin') S.coins += v; else if (c.k === 'gem') S.gems += v; else S.energy += v; S.board[ci] = null; hit('collect'); continue; }
    // merge (lowest tier first; generators too)
    let done = false; const foc = focus(), keep = {}; foc.forEach(o => o.wants.forEach(x => keep[x.k + x.t] = (keep[x.k + x.t] || 0) + 1));
    const cnt = {}; S.board.forEach(c => { if (c && !c.g && !c.s) cnt[c.k + c.t] = (cnt[c.k + c.t] || 0) + 1; });
    const idx = S.board.map((c, i) => i).filter(i => S.board[i] && !S.board[i].s);
    idx.sort((a, b) => (S.board[a].t ?? -1) - (S.board[b].t ?? -1));
    for (const a of idx) { for (let b = 0; b < S.board.length; b++) { if (a === b) continue; const k = R.mergeKind(S.board[a], S.board[b]);
      if (k === 'merge' && (cnt[S.board[a].k + S.board[a].t] || 0) - 2 < (keep[S.board[a].k + S.board[a].t] || 0) && keep[S.board[a].k + S.board[a].t]) continue; if (k === 'merge' || k === 'unseal') { const A = S.board[a]; S.board[a] = null; S.board[b] = { k: A.k, t: A.t + 1 }; if (A.t + 1 > (S.disc[A.k] ?? -1)) S.disc[A.k] = A.t + 1; hit('merge'); hit('make', 1, A.k, A.t + 1); done = true; break; }
      if (k === 'gen') { const A = S.board[a]; S.board[a] = null; S.board[b] = { g: A.g, l: (A.l || 1) + 1 }; ev.push([played, `gen ${A.g} L${(A.l || 1) + 1}`]); done = true; break; } }
      if (done) break; }
    if (done) continue;
    // board crowded: burn the least useful item
    // whatever the nearest orders don't need goes first, small things before big ones
    if (empties().length < 3) {
      const f = {}; foc.forEach(o => o.wants.forEach(x => { for (let t = 0; t <= x.t; t++) f[x.k + t] = 1; })); if (empties().length < 2) jam++;
      const cand = S.board.map((c, i) => [c, i]).filter(([c]) => c && !c.g && !c.s && !R.CH[c.k].collect && !R.CH[c.k].dragon && !f[c.k + c.t]).sort((a, b) => a[0].t - b[0].t)[0];
      if (cand) { burnE += R.burnItem(S, cand[0]); S.board[cand[1]] = null; burned++; hit('burn'); continue; }
    }
    // tap a generator (prefer chains the orders want)
    if (!empties().length) { now += 5; maxFull++; continue; }
    if (S.energy <= 0) { const dt = R.REGEN_MS / 1000; now += dt; waited += dt; continue; }
    const need = {}; [foc[rnd() < 0.5 ? 0 : 1]].forEach(o => o.wants.forEach(x => need[x.k] = (need[x.k] || 0) + 2 ** x.t));
    const gens = S.board.map((c, i) => [c, i]).filter(([c]) => c && c.g);
    gens.sort((a, b) => (need[b[0].g] || 0) - (need[a[0].g] || 0) + (b[0].l - a[0].l) * 0.1);
    let g = gens[0]; if (rnd() < 0.15) g = gens[Math.floor(rnd() * gens.length)];
    const d = R.genDrop(g[0], rnd, S); S.energy--; taps++; hit('tap');
    S.board[empties().sort((a, b) => Math.abs(a - g[1]) - Math.abs(b - g[1]))[0]] = d;
  }
  return { freed, jam, maxFull, mayorE, S, ev, waited, taps, burned, orders, burnE, freeTaps, decorE, spots, dailyE, tasksDone, chests, dayWait, total };
}

const r = run();
const fmt = s => `${Math.floor(s / 3600)}h${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}`;
const L1 = R.PLOTS.map(p => r.ev.find(e => e[1] === `${p.id} L1`)).filter(Boolean);
console.log(`Sim: ${HOURS} h of play, one action per ${ACT}s, seed ${SEED}`);
console.log(`Level ${r.S.lvl}, coins left ${r.S.coins}, gems ${r.S.gems}, orders ${r.orders}, taps ${r.taps}, burned ${r.burned} (+${r.burnE} energy)`);
console.log(`Dragons in the roost: ${r.S.roost.map(d => d.k + ' t' + d.t).join(', ') || 'none'}; free taps by ember dragons ${r.freeTaps}`);
console.log(`Board: ${r.jam} times full of useful things, stuck ${r.maxFull}, dragons set free ${r.freed}; at the end ${r.S.board.filter(c => c && c.g).length} generators, ${r.S.board.filter(c => !c).length} free cells`);
if (process.env.BOARD) console.log(r.S.board.map(c => !c ? '.' : c.g ? 'G:' + c.g + c.l : (c.s ? '~' : '') + c.k + c.t).join(' '), JSON.stringify(r.S.orders.map(o => o.wants)), r.S.gifts.length);
console.log(`Decorating: ${r.spots} spots bought, +${r.decorE} energy`);
console.log(`Waiting for energy: ${fmt(r.waited)} (${Math.round(100 * r.waited / r.total)}% of the time)`);
console.log('Town:', R.PLOTS.map(p => `${p.id} ${r.S.plots[p.id]}`).join(', '));
console.log('Houses finished:', r.ev.filter(e => /HOUSE/.test(e[1])).map(e => e[1].slice(6) + ' ' + fmt(e[0])).join(', '));
console.log('Places finished:', r.ev.filter(e => /PLACE/.test(e[1])).map(e => e[1].slice(6) + ' ' + fmt(e[0])).join(', '), '| mayor:', r.ev.filter(e => /MAYOR/.test(e[1])).map(e => e[1].slice(6) + ' ' + fmt(e[0])).join(', '), '| energy from places and mayor', r.mayorE);
if (STORY) { console.log('Story:', r.ev.filter(e => /STORY/.test(e[1])).map(e => e[1].slice(6) + ' ' + fmt(e[0])).join(', '), `| ${sOrd} story orders worth ${sV} energy`); console.log('Hearts:', Object.keys(R.NAMES).map(w => `${w} ${T.hearts(r.S, w)}`).join(', '), '| first 1/3/5:', [1, 3, 5].map(n => { const e = r.ev.find(e => new RegExp('HEART \\w+ ' + n).test(e[1])); return e ? fmt(e[0]) : '-' }).join(' / ')); }
console.log('Milestones:'); r.ev.filter(e => /L\d|level (3|5|8|10)$|roost|room|HOUSE/.test(e[1])).forEach(e => console.log('  ' + fmt(e[0]) + '  ' + e[1]));

if (DAYS) console.log(`Per day waiting %: ${r.dayWait.join(' ')} | daily energy ${r.dailyE} in ${DAYS} days, tasks ${r.tasksDone}/${DAYS * 3}, chests ${r.chests}`);
