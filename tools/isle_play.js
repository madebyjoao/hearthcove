export default async function({land,W,H,G}){
 const {get,egg,dragon,orb,boat,tree,spr,fogT,glowT,hexLine,hexFill,rnd,clear,next,aim,at,put,S,lib,paint}=window;
 const near=(x,z)=>G.filter(c=>!c.used).sort((a,b)=>Math.hypot(a.p.x-x,a.p.z-z)-Math.hypot(b.p.x-x,b.p.z-z))[0];
 const on=(x,z,f)=>{const c=near(x,z);c.used=1;f(c.p.x,c.p.z,c);return c};
 land?aim(1.2,21,28,1.2,0,7,28):aim(.6,34,36.5,.6,0,4.9,31.5);
 // the three daisies: two on the ground, the third one in your hand
 const F=(x,z,s=.8)=>get('n_Flower_3_Group',x,z,s,1.2);
 const a=on(1,9,(x,z)=>F(x,z)),b=on(3,9,(x,z)=>F(x,z));
 for(const c of [a,b]){hexFill(c.p,1.07,0xffe27a,.5);hexLine(c.p,1.12,.13,0xffffff,.05);spr(glowT,c.p.x,.5,c.p.z,3,.35,1)}
 const c=near((a.p.x+b.p.x)/2,a.p.z+1.8);c.used=1;hexLine(c.p,1.12,.13,0xffffff,.05);hexFill(c.p,1.07,0xffffff,.45);F(c.p.x+.12,c.p.z,.9).position.y=.95;
 window.hold=c.p;
 const put3=[['n_Clover_1',-1,10.8,.75],['n_Clover_1',-3,9.2,.75],['n_Bush_Common_Flowers',1.4,3.6,.42],['n_CommonTree_5',-1.2,3.6,.3],['r_Wood_Log_A',5,12.4,.5],['r_Wood_Log_A',6,10.4,.5],['resource_stone',-3.4,12.6,1.5],['resource_stone',-4.8,8.6,1.5],['r_Wood_Log_Stack',3,14.2,.42],['n_Flower_4_Group',1,5.4,.62],['n_Clover_1',7,8.8,.75]];
 for(const [n,x,z,s] of put3)on(x,z,(X,Z)=>get(n,X,Z,s*1.25,rnd()*1.2-.6));
 on(-1,14,(x,z)=>egg('ember',x,z,.55));on(1,14,(x,z)=>egg('ember',x,z,.55));on(-1,7,(x,z)=>egg('tide',x,z,.55));
 on(6.4,3.8,(x,z)=>get('d_chest_gold',x,z,.62,-.5));
 on(-5.4,3.6,(x,z)=>{get('building_stage_B',x,z,1.15,.4)});
 on(3,5.2,(x,z)=>orb(x,.45,z,.34));
 // dragons at work
 const d=dragon('ember',0,5.3,1.9,8.6,.85,-.3).rotation.x=-.45;orb(5,1.7,9.9,.22);dragon('tide',0,-3.5,1.7,8.2,.7,.45,'Flying_Idle',.7).rotation.x=-.45;
 // under the mist: shapes you can almost make out
 const M=G.filter(c=>!clear(c)&&!c.used);
 const T=['n_Pine_2','n_CommonTree_3','n_Rock_Medium_1','n_DeadTree_2','n_Bush_Common','n_Pine_4','n_Rock_Medium_3','n_CommonTree_5'];
 M.forEach((c,i)=>{const n=next(c);c.n=n;if((i*7)%10<(n?5:6)){const t=T[(i*5)%8],o=get(t,c.p.x,c.p.z,/Tree|Pine/.test(t)?.3:.45,rnd()*6);paint(o,m=>{m.map&&(m.color.setRGB(.62,.72,.84));m.color.lerp(new THREE.Color(.75,.83,.95),.35);m.emissive&&m.emissive.set(0x5d7390);m.emissiveIntensity=.35})}
  const k=n?1:3;for(let j=0;j<k+1;j++)spr(fogT,c.p.x+(rnd()-.5)*1.6,.45+rnd()*(n?.3:1.5),c.p.z+(rnd()-.5)*1.2,n?2.8:4.2+rnd()*1.6,n?.34:.5)});
 // clouds further back
 M.filter(c=>c.p.z<-1.5).forEach((c,i)=>{if(i%2)return;const o=get(i%4?'cloud_small':'cloud_big',c.p.x+rnd()-.5,c.p.z,1.2+rnd()*.7,rnd()*6,.6+rnd()*.9);paint(o,m=>{m.map=null;m.color.set(0xdfe8f4);m.emissive.set(0xc4d4ea);m.emissiveIntensity=.5;m.transparent=true;m.opacity=.93});o.traverse(m=>m.castShadow=false)});
 for(const c of window.cells.values())if(clear(c)&&c.a===2)for(let j=0;j<(c.coast?3:2);j++){const an=rnd()*6.3,r=c.coast?rnd()*.6:.72+rnd()*.2;get(c.coast?['n_Fern_1','n_Flower_3_Group','n_Bush_Common','n_Grass_Common_Short','n_Rock_Medium_2'][rnd()*5|0]:'n_Grass_Common_Short',c.p.x+Math.cos(an)*r,c.p.z+Math.sin(an)*r,c.coast?.26:.2,rnd()*6)}
 // the boat from town
 boat(0x3e78c8,land?-8:.3,land?13:17.9,land?.3:.15);
 const near1=G.filter(c=>next(c)).sort((a,b)=>a.p.x-b.p.x);window.near1=near1;
 // one price for each patch of a few tiles
 const P=land?[[-4,1,8],[1,1,6],[6,1,12]]:[[-4.4,.9,8],[.6,.9,6],[5.6,.9,12]];P.forEach(([x,z,n],i)=>{const c=G.filter(q=>next(q)).sort((a,b)=>Math.abs(a.p.x-x)-Math.abs(b.p.x-x))[0];at('cost'+(i===1?' ok':''),c.p.x,.3,c.p.z,S('light')+n);if(i===1){hexLine(c.p,1.1,.12,0xffc53a,.06);hexFill(c.p,1.05,0xffe27a,.45)}});
 put(`<div class="top"><div class="pill">${S('light')}14</div><div class="pill">${S('coin')}2,480</div><div class="pill">${S('gem')}96</div></div>`);
 put(`<div class="goal"><div><b>Flower Meadow</b> ${land?'':'&nbsp;clear the mist'}<div class="bar"><i style="width:38%"></i></div></div><b>9/24</b></div>`);
 put(`<div class="bt tt" style="${land?'right:60px':'left:16px'}">To town</div>`+(land?'':`<div class="bt tt" style="right:16px;background:linear-gradient(#ffc85a,#ee9420);box-shadow:0 4px 0 #a85f0c">Boat 3/5</div>`));
 put(`<div class="tip">3 alike side by side: let go to merge</div>`);
}
