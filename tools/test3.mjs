import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for (const [n,w,h] of [['port',390,844],['land',844,390]]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/site/index.html#board');
await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:120000});
await p.evaluate(()=>localStorage.clear());
const cc=i=>p.evaluate(i=>{const g=document.getElementById('grid').getBoundingClientRect();const pad=6,cs=(g.width-12)/7;return {x:g.left+pad+(i%7+.5)*cs,y:g.top+pad+((i/7|0)+.5)*cs}},i);
const tap=async i=>{const c=await cc(i);await p.mouse.click(c.x,c.y);await p.waitForTimeout(120)};
const dragTo=async(a,bb)=>{const A=await cc(a),B=await cc(bb);await p.mouse.move(A.x,A.y);await p.mouse.down();await p.mouse.move(A.x+15,A.y+5,{steps:3});await p.mouse.move(B.x,B.y,{steps:8});await p.mouse.up();await p.waitForTimeout(150)};
// tap stove 4x
for(let k=0;k<4;k++)await tap(0);
// merge the two potatoes(carrots) at 8 and 15
await dragTo(8,15);
// merge alch at 12 and 19
await dragTo(12,19);
await tap(19);
await p.waitForTimeout(500);
const st=await p.evaluate(()=>{const S=__S();return {e:S.energy,disc:S.disc,b:S.board.map(c=>c?(c.g?'G':c.k[0]+c.t+(c.s?'s':'')):'.').join('')}});
console.log(n,JSON.stringify(st));
await p.screenshot({path:`/tmp/${n}_b2.png`});
// try serve any ready order
const r=await p.$('.ord.ready .serve'); console.log('ready order:',!!r); if(r){await r.click();await p.waitForTimeout(1200);console.log('coins',await p.evaluate(()=>__S().coins))}
await p.click('#goTown');await p.waitForTimeout(800);
// open a plot via marker and build
const mk=await p.$('.mk.task'); if(mk){await mk.click();await p.waitForTimeout(400);await p.screenshot({path:`/tmp/${n}_sheet.png`});const d=await p.$('#shDo');if(d){await d.click();await p.waitForTimeout(1800)}}
await p.screenshot({path:`/tmp/${n}_built.png`});
console.log(n,'errors',errs);await ctx.close();}
await b.close();
