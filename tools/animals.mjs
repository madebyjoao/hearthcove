import { chromium } from 'playwright';import fs from 'fs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1100,height:700}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(!/GL Driver/.test(m.text()))console.log(m.text().slice(0,300))});
await p.goto('http://localhost:8766/tools/animals.html');await p.waitForFunction(()=>window.ready,null,{timeout:60000});
const out=await p.evaluate(fs.readFileSync(process.argv[2],'utf8'));for(const [n,d] of Object.entries(out))fs.writeFileSync(n,Buffer.from(d.split(',')[1],'base64'));await b.close();
