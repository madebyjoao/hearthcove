import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/site/index.html');
await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/t_a.png'});
await p.click('#restoreAll');await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/t_b.png'});
console.log(errs);await b.close();
