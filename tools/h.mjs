// shared test helper: opens the game, pauses the 3D loop, steps it by hand and saves pictures
import { chromium } from 'playwright';
import fs from 'fs';
export async function open(o = {}) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const [w, h] = o.size || [393, 852];
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: o.dpr || 1.5 });
  if (o.save) await ctx.addInitScript(s => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('hearthcove-preview-v1', s) } }, JSON.stringify(o.save));
  if (!o.story) await ctx.addInitScript(() => { window.__noStory = 1 });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || /missing/.test(m.text())) errs.push(m.text()) });
  await p.goto(`http://localhost:8770/${process.env.COPY || 'play'}/index.html`);
  await p.waitForFunction(() => window.__town, null, { timeout: 240000 }); await p.evaluate(() => { __town.paused = true }); await p.waitForTimeout(400);
  const step = (sec = 1) => p.evaluate(s => __town.step(s), sec);
  const shot = async (f, sec = 0.5) => { const r = await step(sec); await p.screenshot({ path: f, timeout: 120000 }); return r };
  return { b, p, errs, step, shot, close: () => b.close() };
}
