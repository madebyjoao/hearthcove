// print the first errors while the game starts
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); await p.addInitScript(() => { window.__testPause = 1 });
p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 500))); p.on('console', m => m.type() === 'error' && console.log('con', m.text().slice(0, 300)));
await p.goto('http://localhost:8770/play/index.html'); await p.waitForTimeout(+process.argv[2] || 12000); console.log(await p.evaluate(() => [document.getElementById('lmsg')?.textContent, !!window.__town])); await b.close();
