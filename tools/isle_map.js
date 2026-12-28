export default async function({G}){
 const {get,egg,dragon,orb,boat,tree,spr,fogT,glowT,rnd,aim,at,lib,paint,cells}=window;
 aim(0,52,38,0,0,-4.6,33.5);
 const A=a=>G.filter(c=>c.a===a),R=(l,k)=>l[(rnd()*k||0)|0],J=()=>(rnd()-.5);
 const T=(n,c,s,dx=J()*.8,dz=J()*.6)=>get(n,c.p.x+dx,c.p.z+dz,s*(.85+rnd()*.3),rnd()*6);
 // coast plants
 for(const c of cells.values())if(c.coast&&c.a>1&&c.a<6)for(let j=0;j<2;j++)T(['n_Fern_1','n_Bush_Common','n_Rock_Medium_2','n_Flower_3_Group','n_Rock_Medium_1','n_Grass_Common_Short'][rnd()*6|0],c,.34,J()*.7,J()*.7);
 // 1 beach
 A(1).forEach((c,i)=>{if(i===3)get('tent',c.p.x,c.p.z,1.9,.5);else if(i%3===0)T('d_barrel_large',c,.24);else if(i%3===1)T('r_Wood_Log_Stack',c,.42);else T('n_Rock_Medium_2',c,.3)});
 // 2 meadow
 A(2).forEach((c,i)=>{for(let j=0;j<3;j++)T(['n_Flower_3_Group','n_Flower_4_Group','n_Bush_Common_Flowers','n_Clover_1','n_Flower_3_Group'][(i+j*2)%5],c,.62,J()*1.4,J()*1.2)});
 // 3 orchard
 A(3).forEach((c,i)=>{T(i%2?'n_CommonTree_5':'n_CommonTree_3',c,.36,.2,-.2);if(i%2)T('r_Food_Crate_Large_Apples',c,.34,-.5,.6)});
 // 4 spring
 const s4=A(4),mid=s4.reduce((a,c)=>[a[0]+c.p.x/s4.length,a[1]+c.p.z/s4.length],[0,0]);
 s4.sort((a,b)=>Math.hypot(a.p.x-mid[0],a.p.z-mid[1])-Math.hypot(b.p.x-mid[0],b.p.z-mid[1]));
 {const w=new THREE.Mesh(new THREE.CircleGeometry(1.75,40),new THREE.MeshStandardMaterial({color:0x4fd0ee,roughness:.12,emissive:0x2aa8d8,emissiveIntensity:.35}));w.rotation.x=-Math.PI/2;w.scale.set(1.25,.95,1);w.position.set(mid[0],.05,mid[1]);w.receiveShadow=true;scene.add(w);
  for(let i=0;i<17;i++){const a=i/17*6.283;get('n_Rock_Medium_'+(1+i%3),mid[0]+Math.cos(a)*2.25,mid[1]+Math.sin(a)*1.75,.24+rnd()*.1,rnd()*6)}get('waterlily_A',mid[0]-.7,mid[1]+.3,1.6,0,.06);get('waterlily_B',mid[0]+.8,mid[1]-.4,1.6,1,.06);
  egg('ember',mid[0]-2.4,mid[1]+2.3,.42);egg('tide',mid[0]-1.6,mid[1]+2.6,.42);dragon('tide',0,mid[0]+.3,1.5,mid[1],.72,-.2).rotation.x=-.5}
 s4.slice(6).forEach(c=>T('n_Fern_1',c,.5));
 // 5 old stones
 A(5).forEach((c,i)=>{if(i===13)get('building_destroyed',c.p.x,c.p.z,1.5,.4);else if(i%5===0)T('n_Rock_Medium_'+(1+i%3),c,.5);else if(i%5===1)T('n_CommonTree_1',c,.32);else if(i%5===2)T('resource_stone',c,1.6);else if(i%5===3)T('n_Pine_4',c,.34);else T('d_rubble_half',c,.32)});
 // 6 stays hidden
 for(const c of cells.values())if(c.a===6){for(let j=0;j<3;j++)spr(fogT,c.p.x+J()*1.6,1+rnd()*1.4,c.p.z+J()*1.6,5,.62);if((c.q+c.r)%2===0){const o=get(rnd()<.5?'cloud_big':'cloud_small',c.p.x,c.p.z,1.7+rnd()*.7,rnd()*6,.4+rnd()*.8);paint(o,m=>{m.map=null;m.color.set(0xdfe8f4);m.emissive.set(0xc4d4ea);m.emissiveIntensity=.5});o.traverse(m=>m.castShadow=false)}}
 boat(0x3e78c8,-6.4,15.6,.4);
 const N=(a,n,t,dy=0,dx=0)=>{const l=[...cells.values()].filter(c=>c.a===a),x=l.reduce((s,c)=>s+c.p.x,0)/l.length,z=l.reduce((s,c)=>s+c.p.z,0)/l.length;at('nm tt',x+dx,.2,z+dy,`${a}. ${n}<small>${t}</small>`)};
 N(1,'Landing Beach','learn to merge',.2);N(2,'Flower Meadow','flowers give light',.3);N(3,'Old Orchard','trees and fruit',.6,-.3);N(4,'Dragon Spring','your dragons move in',2,.4);N(5,'Stone Garden','old ruins to rebuild',.4);N(6,'The Far End','opens when the story ends',0);
}
