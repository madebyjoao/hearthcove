import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const sizes=process.argv[2]==='land'?[['land',844,390]]:[['port',390,844]];
for (const [n,w,h] of sizes){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('missing'))errs.push(m.text())});
await p.goto('http://localhost:8770/'+(process.env.COPY||'play')+'/index.html');
await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
await p.evaluate(()=>{__S().coins=99999;__S().plots.tavern=3});
await p.evaluate(()=>__hc.town().open('tavern'));await p.waitForTimeout(400);await p.screenshot({path:`/tmp/r_${n}_sheet.png`});
await p.click('#shIn');await p.waitForFunction(()=>__hc.town().inside(),null,{timeout:60000});await p.waitForTimeout(1500);
await p.screenshot({path:`/tmp/r_${n}_empty.png`});
// open a picker on the bar
await p.evaluate(()=>__hc.town().pick('bar'));await p.waitForTimeout(600);await p.screenshot({path:`/tmp/r_${n}_pick.png`});
await p.click('#pickGo');await p.waitForTimeout(800);
for(const style of [0,1,2]){
  for(const s of ['floor','walls','tables','fire','light','corner','bar']){await p.evaluate(([s,st])=>{const T=__hc.town();T.pick(s);document.querySelectorAll('#pickB .sty')[st].click();document.getElementById('pickGo').click()},[s,style]);await p.waitForTimeout(120)}
  await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/r_${n}_common_${style}.png`});
}
console.log('energy',await p.evaluate(()=>__S().energy),'rooms',JSON.stringify(await p.evaluate(()=>__S().rooms)));
for(const [k,room,spots] of [[1,'inn_kitchen',['floor','walls','stove','worktable','shelves','pots','pantry']],[2,'inn_guest',['floor','walls','bed','rug','wardrobe','lamp']]]){
  await p.click(`.rtab[data-k="${k}"]`);await p.waitForTimeout(800);
  for(const style of [0,2]){for(const s of spots){await p.evaluate(([s,st])=>{const T=__hc.town();T.pick(s);document.querySelectorAll('#pickB .sty')[st].click();document.getElementById('pickGo').click()},[s,style]);await p.waitForTimeout(120)}
    await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/r_${n}_${room}_${style}.png`})}
}
console.log('trophy',JSON.stringify(await p.evaluate(()=>__S().trophy)));
await p.click('#rBack');await p.waitForTimeout(800);await p.screenshot({path:`/tmp/r_${n}_back.png`});
console.log(n,'errors',errs.slice(0,8));await ctx.close()}
await b.close();
