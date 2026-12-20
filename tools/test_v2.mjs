import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for (const [n,w,h] of [['port',390,844],['land',844,390]]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8770/art/index.html');
await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
await p.waitForTimeout(1200);await p.screenshot({path:`/tmp/v2_${n}_town.png`});
await p.click('#goBoard');await p.waitForTimeout(700);
const cc=i=>p.evaluate(i=>{const g=document.getElementById('grid').getBoundingClientRect();const cs=(g.width-12)/7;return {x:g.left+6+(i%7+.5)*cs,y:g.top+6+((i/7|0)+.5)*cs}},i);
const tap=async i=>{const c=await cc(i);await p.mouse.click(c.x,c.y);await p.waitForTimeout(100)};
const dragXY=async(a,B)=>{const A=await cc(a);await p.mouse.move(A.x,A.y);await p.mouse.down();await p.mouse.move(A.x+15,A.y+5,{steps:3});await p.mouse.move(B.x,B.y,{steps:8});await p.mouse.up();await p.waitForTimeout(200)};
const dragTo=async(a,b)=>dragXY(a,await cc(b));
for(let k=0;k<6;k++)await tap(3);           // hearth stove
await dragTo(9,11);                          // carrot + carrot
const st=await p.evaluate(()=>{const S=__S();return S.board.map(c=>c?(c.g?'G'+c.l:c.k[0]+c.t+(c.s?'s':'')):'.').join('')});console.log(n,'board',st);
// burn the first plain item
const bi=await p.evaluate(()=>__S().board.findIndex(c=>c&&!c.g&&!c.s&&c.k==='hearth'));
const fr=await p.evaluate(()=>{const r=document.getElementById('fireB').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
const f0=await p.evaluate(()=>__S().fire);await dragXY(bi,fr);console.log('fire',f0,'->',await p.evaluate(()=>__S().fire));
// stash one
const si=await p.evaluate(()=>__S().board.findIndex(c=>c&&!c.g&&!c.s&&c.k==='hearth'));
const br=await p.evaluate(()=>{const r=document.getElementById('bagB').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
await dragXY(si,br);console.log('store',await p.evaluate(()=>__S().store.length));
await p.screenshot({path:`/tmp/v2_${n}_board.png`});
await p.click('#bagB');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/v2_${n}_bag.png`});await p.click('#modal .mx');
// money + build the fisher's cottage, then get the gift
await p.evaluate(()=>{__S().coins=5000});await p.click('#goTown');await p.waitForTimeout(600);
await p.evaluate(()=>{document.querySelector('.mk.task').click()});await p.waitForTimeout(400);await p.screenshot({path:`/tmp/v2_${n}_sheet.png`});
await p.click('#shDo');await p.waitForTimeout(1800);
console.log('gifts',JSON.stringify(await p.evaluate(()=>__S().gifts)),'unl',JSON.stringify(await p.evaluate(()=>__S().unl)));
await p.click('#goBoard');await p.waitForTimeout(1200);
console.log('gens',await p.evaluate(()=>__S().board.filter(c=>c&&c.g).map(c=>c.g+c.l).join(',')));
await p.screenshot({path:`/tmp/v2_${n}_gift.png`});
console.log(n,'errors',errs);await ctx.close();}
await b.close();
