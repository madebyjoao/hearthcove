import { chromium } from 'playwright';import fs from 'fs';
// node tools/kitshot.mjs script.js out-prefix  : script builds into window.scene and returns [[cam...],...]
const [js,pre]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:700}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='log')console.log(m.text())});
await p.goto('http://localhost:8766/tools/kit.html');await p.waitForFunction(()=>window.ready,null,{timeout:120000});
const shots=await p.evaluate(fs.readFileSync(js,'utf8'));
for(let i=0;i<shots.length;i++){const d=await p.evaluate(a=>shot(...a),shots[i]);fs.writeFileSync(`${pre}${i}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await b.close();
