import { chromium } from 'playwright';
const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.type(),m.text().slice(0,300)));
await p.goto('http://localhost:8770/'+(process.env.COPY||'play')+'/index.html');await p.waitForTimeout(40000);
console.log('lmsg',await p.evaluate(()=>document.getElementById('lmsg')?.textContent));await b.close();
