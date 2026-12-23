// animals: feet on the ground, walkers walk, nobody leaves the yard
import { open } from './h.mjs';
const g = await open({}); await g.p.evaluate(() => { const S = __S(); for (const k in S.plots) S.plots[k] = 3; __hc.town().rebuild() });
const at = () => g.p.evaluate(() => __hc.town().animals()); await g.step(1); const a = await at(); let far = 0; for (let k = 0; k < 6; k++) { await g.step(10); for (const c of await at()) far = Math.max(far, Math.abs(c.x), Math.abs(c.z)) } const b = await at();
const n = {}; b.forEach(c => n[c.kind] = (n[c.kind] || 0) + 1); console.log(JSON.stringify(n), 'moved', b.filter((c, i) => Math.hypot(c.x - a[i].x, c.z - a[i].z) > 0.2).map(c => c.kind).join(' '), '| farthest', far.toFixed(1), '| no idle clip:', b.filter(c => !c.idle).length, 'errors', g.errs); await g.close();
