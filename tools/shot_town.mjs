import { chromium } from 'playwright';
// node tools/shot_town.mjs name [peek] [zoom]  -> /tmp/t_<name>_port.png, _land.png
const [name='now',peek,zoom]=process.argv.slice(2);
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [n,w,h] of [['port',393,852],['land',852,393]]){
const p=await (await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8770/play/index.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
if(peek==='1')await p.evaluate(()=>document.getElementById('restoreAll').click());
if(zoom)await p.evaluate(([z,tx,tz])=>{const T=__town;T.goal.dist*=+z;if(tx!=null){T.goal.tx=+tx;T.goal.tz=+tz}},[zoom,process.argv[5],process.argv[6]]);
await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/t_${name}_${n}.png`});console.log(n,'errors',errs);await p.close()}
await b.close();
