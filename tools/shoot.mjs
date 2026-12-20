import { chromium } from 'playwright';
import fs from 'fs';
const list = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage();
p.on('console',m=>console.log('pg:',m.text())); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:'+(process.env.PORT||8766)+'/tools/render.html');
await p.waitForFunction('window.ready',null,{timeout:120000});
if(process.argv[3]==='info'){console.log(await p.evaluate('JSON.stringify([names,anims])'));}
for (const it of list) {
  const url = it.kind? await p.evaluate(([k,b,o])=>window.shotObj(k,b,o),[it.kind,it.breed,it.opt||{}]) : await p.evaluate(([n,o])=>window.shot(n,o),[it.name,it.opt||{}]);
  fs.writeFileSync('icons/'+(it.out||it.name)+'.png', Buffer.from(url.split(',')[1],'base64'));
}
await b.close();
