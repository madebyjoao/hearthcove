import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8770/play/index.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
await p.evaluate(()=>{__S().plots.tavern=1;__hc.town().refresh()});await p.evaluate(()=>__hc.town().open('tavern'));await p.waitForTimeout(500);
await p.click('#shIn');for(let i=0;i<4;i++){await p.waitForTimeout(260);await p.screenshot({path:`/tmp/fly${i}.png`})}
await p.waitForFunction(()=>__hc.town().inside(),null,{timeout:60000});await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/fly4.png'});
await p.click('#rBack');await p.waitForTimeout(900);await p.screenshot({path:'/tmp/fly5.png'});console.log('errors',errs);await b.close();
