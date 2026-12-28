// Build dist/ for the home-screen app (GitHub Pages) and the claude.ai artifact.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import sharp from 'sharp';
const R=p=>path.join(process.cwd(),p), D=p=>R('dist/'+p);
fs.rmSync(R('dist'),{recursive:true,force:true});
for(const d of ['dist','dist/assets','dist/fonts','dist/lib/addons/loaders','dist/lib/addons/utils'])fs.mkdirSync(R(d),{recursive:true});
const main=fs.readFileSync(R('src/main.js'),'utf8');
const MODS=['rules.js','land.js','rooms.js','houses.js','grand.js','sky.js','fest.js','festui.js','sound.js','parks.js','placeui.js','story.js','people.js','storyui.js','isle.js','isleview.js'];const mods=Object.fromEntries(MODS.map(m=>[m,fs.readFileSync(R('src/'+m),'utf8')]));const rules=Object.values(mods).join('');
const VERSION=main.match(/const VERSION='([^']+)'/)[1];
// icons -> one js file of webp data URIs
const icons={};
for(const f of fs.readdirSync(R('art/icons')).sort()){
  const k=f.replace(/\.png$/,'');let img=sharp(R('art/icons/'+f));
  if(!k.startsWith('v_'))img=sharp(await img.trim().toBuffer()).resize(192,192,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}});
  else img=img.resize(320,320);
  icons[k]='data:image/webp;base64,'+(await img.webp({quality:86}).toBuffer()).toString('base64');
}
const iconsJs='window.ICONS='+JSON.stringify(icons)+';\n';
const h=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,10);
// each model gets its own ?v= so phones and the Pages CDN never serve an old copy after an update
const GLBV=Object.fromEntries(['town','extra','interior','house','nature'].map(f=>[f,h(fs.readFileSync(R('art/'+f+'.glb')))]));
// music and sounds: same rule, under their own names
const AUD=fs.readdirSync(R('art/audio')).filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4));const AUDV=Object.fromEntries(AUD.map(f=>[f,h(fs.readFileSync(R('art/audio/'+f+'.mp3')))]));
const hash=h(main+rules+iconsJs+VERSION+JSON.stringify(GLBV)+JSON.stringify(AUDV)+fs.readFileSync(R('src/index.html'),'utf8'));
const ver=src0=>{const src=src0.replace('{/*GLBV*/}',JSON.stringify({...GLBV,...AUDV}));return Object.keys(GLBV).reduce((t,f)=>t.split("'assets/"+f+".glb'").join("'assets/"+f+".glb?v="+GLBV[f]+"'"),MODS.reduce((t,m)=>t.split("from './"+m+"'").join("from './"+m+"?v="+hash+"'"),src));}
fs.writeFileSync(D('app.js'),ver(main));for(const m of MODS)fs.writeFileSync(D(m),ver(mods[m]));
fs.writeFileSync(D('icons.js'),iconsJs);
let html=fs.readFileSync(R('src/index.html'),'utf8').replace('__APP__','app.js?v='+hash).replace('src="icons.js"','src="icons.js?v='+hash+'"');
fs.writeFileSync(D('index.html'),html);
// town model: .glb for Pages, base64 .js for the artifact
const glb=fs.readFileSync(R('art/town.glb'));
fs.writeFileSync(D('assets/town.glb'),glb);
fs.writeFileSync(D('assets/town.js'),'window.TOWN_GLB="'+glb.toString('base64')+'";\n');
for(const [f,v] of [['interior','INTERIOR_GLB'],['house','HOUSE_GLB'],['nature','NATURE_GLB']]){const b=fs.readFileSync(R('art/'+f+'.glb'));fs.writeFileSync(D('assets/'+f+'.glb'),b);fs.writeFileSync(D('assets/'+f+'.js'),'window.'+v+'="'+b.toString('base64')+'";\n')}
const ex=fs.readFileSync(R('art/extra.glb'));fs.writeFileSync(D('assets/extra.glb'),ex);
fs.writeFileSync(D('assets/extra.js'),'window.EXTRA_GLB="'+ex.toString('base64')+'";\n');
fs.mkdirSync(D('audio'));for(const f of AUD)fs.copyFileSync(R('art/audio/'+f+'.mp3'),D('audio/'+f+'.mp3'));
// three.js + fonts
const T='node_modules/three/';
fs.copyFileSync(R(T+'build/three.module.min.js'),D('lib/three.module.min.js'));
fs.copyFileSync(R(T+'build/three.core.min.js'),D('lib/three.core.min.js'));
fs.copyFileSync(R(T+'examples/jsm/loaders/GLTFLoader.js'),D('lib/addons/loaders/GLTFLoader.js'));
fs.copyFileSync(R(T+'examples/jsm/utils/BufferGeometryUtils.js'),D('lib/addons/utils/BufferGeometryUtils.js'));
for(const f of fs.readdirSync(R('art/fonts')))fs.copyFileSync(R('art/fonts/'+f),D('fonts/'+f));
// app icons + manifest
await sharp(R('art/app-icon.png')).resize(180,180).png().toFile(D('icon-180.png'));
await sharp(R('art/app-icon.png')).resize(512,512).png().toFile(D('icon-512.png'));
fs.writeFileSync(D('manifest.json'),JSON.stringify({name:'Hearthcove',short_name:'Hearthcove',start_url:'./',scope:'./',display:'standalone',orientation:'any',background_color:'#5fb8f5',theme_color:'#5fb8f5',
  icons:[{src:'icon-180.png',sizes:'180x180',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'}]},null,1));
// service worker: offline play on the home-screen app
const pre=['./','index.html','app.js?v='+hash,...MODS.map(m=>m+'?v='+hash),'icons.js?v='+hash,'manifest.json','icon-180.png','icon-512.png',...Object.keys(GLBV).map(f=>'assets/'+f+'.glb?v='+GLBV[f]),...AUD.map(f=>'audio/'+f+'.mp3?v='+AUDV[f]),
  'lib/three.module.min.js','lib/three.core.min.js','lib/addons/loaders/GLTFLoader.js','lib/addons/utils/BufferGeometryUtils.js',
  ...fs.readdirSync(D('fonts')).map(f=>'fonts/'+f)];
fs.writeFileSync(D('sw.js'),`// Hearthcove ${VERSION}
const C='hearthcove-${hash}',PRE=${JSON.stringify(pre)};
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.searchParams.has('check'))return; // update checks always go to the network
  const page=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
  if(page){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const c=n.clone();caches.open(C).then(x=>x.put(e.request,c))}return n})));
});
`);
console.log('built',VERSION,hash);
