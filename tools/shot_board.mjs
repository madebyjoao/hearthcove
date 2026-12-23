import { chromium } from 'playwright';
// node tools/shot_board.mjs name -> /tmp/bd_<name>_port.png, _land.png (a played-in board)
const [name='now']=process.argv.slice(2);
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [n,w,h] of [['port',393,852],['land',852,393]]){
const p=await (await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8770/play/index.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
await p.evaluate(()=>__hc.showView('board'));await p.waitForTimeout(600);
// tap the first generator a few times and select an item, so the board looks played-in
await p.evaluate(()=>{const S=__S();const g=S.board.findIndex(c=>c&&c.g);for(let k=0;k<8;k++)__hc.tapCell(g)});
await p.evaluate(()=>{const S=__S();const o=S.orders[1];const free=S.board.map((c,i)=>c?-1:i).filter(i=>i>=0);o.wants.forEach(w=>{S.board[free.pop()]={k:w.k,t:w.t}});__hc.drawBoard();__hc.after()});
await p.waitForTimeout(800);
const cells=await p.$$('#grid .cell');if(cells[10])await cells[10].click();
await p.waitForTimeout(700);await p.screenshot({path:`/tmp/bd_${name}_${n}.png`});console.log(n,'errors',errs);await p.close()}
await b.close();
