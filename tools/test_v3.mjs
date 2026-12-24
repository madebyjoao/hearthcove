import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for (const [n,w,h,url] of [['port',390,844,'art'],['land',844,390,'play']]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});await ctx.addInitScript(()=>{window.__testPause=1});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://localhost:8770/${url}/index.html`);
await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
await p.evaluate(()=>{const S=__S();S.lvl=4;S.coins=9000;S.free=1;__hc.town().refresh()});
await p.evaluate(()=>__hc.town().open('roost'));await p.waitForTimeout(300);await p.screenshot({path:`/tmp/v3_${n}_roost0.png`});
await p.click('#shDo');await p.waitForTimeout(1600);
console.log(n,'gifts',JSON.stringify(await p.evaluate(()=>__S().gifts)));
await p.click('#goBoard');await p.waitForTimeout(1200);
// merge the two cracked eggs -> hatchling
const idx=await p.evaluate(()=>__S().board.map((c,i)=>c&&c.k==='ember'?i:-1).filter(i=>i>=0));console.log('eggs at',idx);
const cc=i=>p.evaluate(i=>{const g=document.getElementById('grid').getBoundingClientRect();const cs=(g.width-12)/7;return {x:g.left+6+(i%7+.5)*cs,y:g.top+6+((i/7|0)+.5)*cs}},i);
const A=await cc(idx[0]),B=await cc(idx[1]);await p.mouse.move(A.x,A.y);await p.mouse.down();await p.mouse.move(A.x+15,A.y,{steps:3});await p.mouse.move(B.x,B.y,{steps:8});await p.mouse.up();await p.waitForTimeout(400);
await p.mouse.click(B.x,B.y);await p.waitForTimeout(300);await p.screenshot({path:`/tmp/v3_${n}_hatch.png`});
await p.click('#sendR');await p.waitForTimeout(600);console.log('roost',JSON.stringify(await p.evaluate(()=>__S().roost)));
// book
await p.evaluate(()=>{const S=__S();S.disc.coin=7;__hc.after()});await p.click('#bookB');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/v3_${n}_book.png`});
await p.click('#modal .mx');
// ember free taps: give a strong dragon, wait
await p.evaluate(()=>{const S=__S();S.roost=[{k:'ember',t:5}];S.emberAcc=3});const before=await p.evaluate(()=>__S().board.filter(Boolean).length);await p.waitForTimeout(3500);
console.log('ember taps added items:',(await p.evaluate(()=>__S().board.filter(Boolean).length))-before);
// town with dragons flying
await p.evaluate(()=>{const S=__S();S.plots.roost=3;S.roost=[{k:'ember',t:5},{k:'tide',t:4},{k:'gold',t:3}]});
await p.click('#goTown');await p.waitForTimeout(400);await p.evaluate(()=>{__hc.town().dragons();__hc.town().open('roost')});await p.waitForTimeout(1500);
await p.screenshot({path:`/tmp/v3_${n}_town.png`});
console.log(n,'errors',errs);await ctx.close();}
await b.close();
