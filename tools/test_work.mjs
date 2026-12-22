import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const [n,w,h]=process.argv[2]==='land'?['land',844,390]:['port',390,844];
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('missing'))errs.push(m.text())});
await p.goto('http://localhost:8770/'+(process.env.COPY||'play')+'/index.html');
await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
await p.evaluate(()=>{const S=__S();S.coins=99999;for(const k of ['forge','market','windmill','mill'])S.plots[k]=3});
const R=await p.evaluate(()=>import('./rules.js?v='+document.querySelector('script[src*="app.js"]').src.split('v=')[1]).then(m=>m.ROOMS.map(r=>[r.id,r.b,r.spots])));
for(const b0 of (process.env.B||'forge,market,windmill,mill').split(',')){
  await p.evaluate(b=>__hc.town().enter(b),b0);await p.waitForFunction(()=>__hc.town().inside(),null,{timeout:60000});await p.waitForTimeout(1200);
  const rooms=R.filter(r=>r[1]===b0);
  for(let k=0;k<rooms.length;k++){const [id,,spots]=rooms[k];
    await p.click(`.rtab[data-k="${k}"]`);await p.waitForTimeout(600);
    if(k===0)await p.screenshot({path:`/tmp/w_${n}_${id}_empty.png`});
    for(const style of (process.env.ALL?[0,1,2]:[k%2?2:0,1])){for(const s of spots){await p.evaluate(([s,st])=>{const T=__hc.town();T.pick(s);document.querySelectorAll('#pickB .sty')[st].click();document.getElementById('pickGo').click()},[s,style]);await p.waitForTimeout(100)}
      await p.waitForTimeout(1300);await p.screenshot({path:`/tmp/w_${n}_${id}_${style}.png`})}
  }
  await p.click('#rBack');await p.waitForTimeout(500);
}
console.log('trophies',JSON.stringify(await p.evaluate(()=>__S().trophy)),'energy',await p.evaluate(()=>__S().energy));
console.log(n,'errors',errs.slice(0,8));await b.close();
