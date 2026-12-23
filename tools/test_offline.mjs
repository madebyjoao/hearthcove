import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await ctx.addInitScript(()=>{window.__testPause=1});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ready=()=>p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
// 1. home-screen app copy
await p.goto('http://localhost:8770/play/');await ready();
await p.waitForFunction(()=>navigator.serviceWorker.controller||new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',()=>r(1))),null,{timeout:60000});
console.log('sw controlling:',await p.evaluate(()=>!!navigator.serviceWorker.controller), 'ver:',await p.textContent('#ver'));
// play a bit so there is a save
await p.evaluate(()=>{__S().coins=4321});await p.click('#goBoard');await p.waitForTimeout(300);
await p.mouse.click(...await p.evaluate(()=>{const g=document.getElementById('grid').getBoundingClientRect();const cs=(g.width-12)/7;return [g.left+6+3.5*cs,g.top+6+.5*cs]}));
await p.waitForTimeout(300);
// every model the page asked for must be one the offline copy holds
{const asked=await p.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name).filter(u=>/assets\//.test(u)));const miss=await p.evaluate(async l=>{const ks=await caches.keys(),c=await caches.open(ks[0]),have=(await c.keys()).map(r=>r.url);return l.filter(u=>!have.includes(u)||!u.includes('?v='))},asked);
console.log('models asked',asked.length,'not saved for offline:',miss);if(miss.length)process.exitCode=1}
// 2. offline reload
await ctx.setOffline(true);await p.reload();await ready();
console.log('offline load ok, coins:',await p.evaluate(()=>__S().coins),'energy:',await p.evaluate(()=>__S().energy));
await p.screenshot({path:'/tmp/offline.png'});
await ctx.setOffline(false);
// 3. update: change the served page's hash
const f='/tmp/srv/play/index.html';const old=fs.readFileSync(f,'utf8');
fs.writeFileSync(f,old.replace(/app\.js\?v=\w+/,'app.js?v=ffffffffff'));
let reloaded=false;p.on('framenavigated',()=>reloaded=true);
for(let k=0;k<4&&!reloaded;k++){try{await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))}catch(e){reloaded=true}await p.waitForTimeout(2500);}
console.log('update banner/reload:',reloaded);
fs.writeFileSync(f,old);
// 4. artifact-style copy (no .glb, no worker)
const p2=await ctx.newPage();p2.on('pageerror',e=>errs.push('art:'+e.message));
await p2.goto('http://localhost:8770/art/index.html');await p2.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
console.log('artifact copy loads, town js used:',await p2.evaluate(()=>!!window.TOWN_GLB));
console.log('errors',errs);await b.close();
