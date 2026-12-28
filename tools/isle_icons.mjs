// draws the isle's icons from its own models into art/icons (is_*.png). Run after tools/b.sh, then build again.
import fs from 'fs'; import { open } from './h.mjs'; import { mid } from './isle_save.mjs';
const h = await open({ save: mid() }); await h.p.evaluate(() => { document.getElementById('modal').classList.remove('on'); return __hc.town().isle.open() }); await h.p.waitForFunction(() => __hc.town().isle.on(), null, { timeout: 90000 });
for (const id of [0, 1, 2, 3, 4, 5].map(n => 'flower' + n).concat([0, 1, 2, 3].map(n => 'stone' + n), ['seed', 'seed2', 'drift', 'ruin'])) { const d = await h.p.evaluate(i => __hc.town().isle.dbg.icon(i), id); fs.writeFileSync(`art/icons/is_${id}.png`, Buffer.from(d.split(',')[1], 'base64')) }
console.log(h.errs); await h.close();
