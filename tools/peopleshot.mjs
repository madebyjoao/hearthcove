// node tools/peopleshot.mjs script.js out.jpg w h : the script (an async function body) builds the scene in tools/people.html and returns [cam, target]
import { chromium } from 'playwright'; import fs from 'fs'; const [js, out, w = 1200, h = 900] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log(m.text().slice(0, 400)));
await p.goto((process.env.BASE || 'http://localhost:8766') + '/tools/people.html'); await p.waitForFunction(() => window.ready, null, { timeout: 90000 });
const d = await p.evaluate(`(async()=>{${fs.readFileSync(js, 'utf8')}})().then(a=>shot(...a))`); fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); await b.close();
