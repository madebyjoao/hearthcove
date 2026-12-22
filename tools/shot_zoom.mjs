import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8770/play/index.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
await p.evaluate(()=>document.getElementById('restoreAll').click());
await p.evaluate(()=>{const T=__town;Object.assign(T.goal,{tx:-1,tz:2,dist:T.goal.dist*.55})});
await p.waitForTimeout(6000);await p.screenshot({path:'/tmp/zoom.png'});console.log('errors',errs);await b.close();
