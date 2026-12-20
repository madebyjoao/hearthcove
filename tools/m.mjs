import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage();
p.on('console',m=>{if(!m.text().includes('GL'))console.log('pg:',m.text())});
await p.goto('http://localhost:8765/tools/render.html');
await p.waitForFunction('window.ready',null,{timeout:120000});
console.log(await p.evaluate(()=>{
  const out=[];
  return JSON.stringify(dbg());
}));
await b.close();
