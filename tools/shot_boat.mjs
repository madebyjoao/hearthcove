import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
await p.goto('http://localhost:8770/play/index.html');await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:180000});
for(let i=0;i<3;i++){
  const info=await p.evaluate(()=>{const T=__town,s=T.boats[2],v=s.getWorldPosition(new T.cam.position.constructor());return [v.x,v.y,v.z]});
  await p.evaluate(()=>{const T=__town;if(T._w)return;T._w=1;const r=T.RD.render.bind(T.RD);T.RD.render=(sc,c)=>{if(sc===T.scene){const v=T.boats[2].getWorldPosition(c.position.clone());c.position.set(v.x+4,v.y+7,v.z+4);c.lookAt(v)}r(sc,c)}});
  await p.waitForTimeout(2500);
  const v2=await p.evaluate(()=>{const T=__town,s=T.boats[2],v=s.getWorldPosition(new T.cam.position.constructor());return [v.x,v.z]});
  console.log('boat',info[0].toFixed(1),info[2].toFixed(1),'->',v2.map(x=>x.toFixed(1)).join(','));
  await p.screenshot({path:`/tmp/boat${i}.png`});await p.waitForTimeout(4000);
}
await b.close();
