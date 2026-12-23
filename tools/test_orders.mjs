import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [n,w,h] of [['port',390,844],['land',844,390]]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2});await ctx.addInitScript(()=>{window.__testPause=1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8770/play/index.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
await p.evaluate(()=>__hc.showView('board'));await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const S=__S();const first=document.querySelector('#orders .ord:not(.giftc)').dataset.id;
  const o=S.orders[S.orders.length-1];let free=S.board.map((c,i)=>c?-1:i).filter(i=>i>=0);
  o.wants.forEach(w=>{const i=free.shift();S.board[i]={k:w.k,t:w.t}});__hc.drawBoard();__hc.after();
  const now=document.querySelector('#orders .ord:not(.giftc)');const seq=[...document.querySelectorAll('#orders .ord:not(.giftc)')].map(e=>e.dataset.id+(e.classList.contains('ready')?'R':''));return {before:first,target:o.id,seq,sorted:seq.join(',')===[...seq.filter(x=>x.endsWith('R')),...seq.filter(x=>!x.endsWith('R'))].join(',')}});
await p.waitForTimeout(900);await p.screenshot({path:`/tmp/ord_${n}.png`});
console.log(n,JSON.stringify(r),'errors',errs);await p.close();}
await b.close();
