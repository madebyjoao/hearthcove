// opening the game: a returning player sees today's gift by itself, a brand-new one only gets a red dot
import { chromium } from 'playwright'; import * as R from '../src/rules.js';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const who of ['returning', 'new']) { const c = await b.newContext({ viewport: { width: 393, height: 852 } }); const s = R.fresh(); if (who === 'returning') { s.lvl = 11; s.hb = 1; delete s.daily } if (who === 'returning') await c.addInitScript(s => { if (!localStorage.getItem('hearthcove-preview-v1')) localStorage.setItem('hearthcove-preview-v1', s) }, JSON.stringify(s));
  const p = await c.newPage(), e = []; p.on('pageerror', x => e.push(x.message)); await p.goto('http://localhost:8770/play/index.html'); await p.waitForFunction(() => window.__town, null, { timeout: 200000 }); await p.waitForTimeout(6000);
  console.log(who, 'pop-up', await p.evaluate(() => document.getElementById('modal').classList.contains('on') && !!document.querySelector('.daily,.fw')), 'dot', await p.evaluate(() => document.getElementById('dailyT').classList.contains('dot')), 'errors', e); await c.close() }
await b.close();
