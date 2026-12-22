import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8770/play/index.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
// boat heading vs its motion: bow is local +x, should point along the velocity
const r=[];for(let i=0;i<3;i++){r.push(await p.evaluate(()=>{const T=__town,v=new T.cam.position.constructor();const b=T.scene.getObjectByProperty?null:null;return 0}));}
const res=await p.evaluate(async()=>{const T=window.__town;const life=__hc.town().life;const a=life().boat;await new Promise(r=>setTimeout(r,1500));const c=life().boat;return {a,c,head:life().head}});
console.log(JSON.stringify(res),'walkers',JSON.stringify(await p.evaluate(()=>__hc.town().life().walkers.length)),'errors',errs);await b.close();
