import { chromium } from 'playwright';
const sizes=[['port',390,844],['land',844,390]];
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for (const [n,w,h] of sizes){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true});
  const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('http://localhost:8765/site/index.html');
  await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
  await p.waitForTimeout(2500);
  await p.screenshot({path:`/tmp/${n}_town.png`});
  await p.click('#goBoard');await p.waitForTimeout(800);
  await p.screenshot({path:`/tmp/${n}_board.png`});
  console.log(n,'errors:',errs.slice(0,5));
  await ctx.close();
}
await b.close();
