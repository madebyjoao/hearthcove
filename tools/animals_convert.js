// runs in tools/animals.html: FBX -> GLB, one mesh with painted vertex colours, clips "Idle" and "Walk", feet on y=0, facing +z, real size in kit units
(async()=>{
const PAL={Horse:{'Material.003':0xa5673a,'Material.006':0x3a2416},Cow:{White:0xfff6ea,Black:0x4a3328,Pink:0xf0a59c},Sheep:{White:0xfffaf0,Black:0x4a3d3a},Pig:{'Material.003':0xf4a9a8,Material:0x6a4030},Llama:{Brown:0xb98252,White:0xfff3e0,Grey:0x5a4a42},Pug:{Beige:0xe3b67c,Brown:0x4a3026},Dog:{Dog:0xc98d52},Cat:{Grey:0xe8954a,White:0xfff3e4,Pink:0xf2a7a0}};
const H={Horse:2.5,Cow:2.1,Sheep:1.5,Pig:1.15,Llama:2.6,Pug:.8,Dog:1.1,Cat:.75},out={};
for(const n in H){
  const o=await load(n);o.updateMatrixWorld(true);const s=new THREE.Box3().setFromObject(o),sz=s.getSize(new THREE.Vector3()),k=H[n]/sz.y;
  o.traverse(m=>{if(!m.isSkinnedMesh)return;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,ms=[].concat(m.material),c=new Float32Array(g.attributes.position.count*3),q=new THREE.Color();
    const gr=m.geometry.groups.length?m.geometry.groups:[{start:0,count:g.attributes.position.count,materialIndex:0}];for(const r of gr){q.set(PAL[n][ms[r.materialIndex].name]??0xffffff);for(let i=r.start;i<r.start+r.count;i++){c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b}}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.clearGroups();for(const a of Object.keys(g.attributes))if(!['position','normal','color','skinIndex','skinWeight'].includes(a))g.deleteAttribute(a);m.geometry=g;m.material=new THREE.MeshStandardMaterial({name:'animal',vertexColors:true,roughness:.85});m.name=n});
  const clip=(re,name)=>{const a=o.animations.find(a=>re.test(a.name));if(!a)return null;const c=a.clone();c.name=name;return c};
  const an=[clip(/Idle$/,'Idle'),clip(/WalkSlow$/,'Walk')||clip(/Walking$/,'Walk')].filter(Boolean);
  const cx=(s.min.x+s.max.x)/2,cz=(s.min.z+s.max.z)/2,side=/Dog|Cat/.test(n);
  const w=new THREE.Group(),t=new THREE.Group();t.add(o);o.position.x-=cx;o.position.z-=cz;o.position.y-=s.min.y;t.scale.setScalar(k);t.rotation.y=side?-Math.PI/2:0;w.add(t);
  const buf=await new GLTFExporter().parseAsync(w,{binary:true,animations:an});let b='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode(...u.subarray(i,i+8192));out['/tmp/animal_'+n+'.glb']='x,'+btoa(b);console.log(n,an.map(a=>a.name+' '+a.duration.toFixed(1)+' '+a.tracks.length).join(', '),u.length);
}return out})()
