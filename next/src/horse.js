// ===== 🐴 귤 농부의 말·밀짚모자·귤 바구니: Blender 모형 (2026-12-26) =====
// assets/horse.glb(next/tools/horse.py): 말 몸통·다리 2종·꼬리, 밀짚모자, 바구니, 바구니 속 귤. 그림 1장을 같이 써서 정점 색(털색·그늘)을 곱함.
// gyul.js 가 만든 예전 도형 말(horseOld)은 모형이 불러와지면 빼고, 다리 그룹(hLegs)은 그대로 써서 걷기·앞발 들기 코드가 그대로 돈다. 실패하거나 ?v4면 예전 모습.
NX.farm=null;
function nxStraw(G){ // 머리 물건(hats.glb)과 같은 방식으로 머리 뼈에 끼움
 if(!(NX.farm&&G.parent&&G.parent.userData.nx))return false;
 const m=new THREE.Mesh(NX.farm.src.hat.geometry,NX.farm.mat);m.scale.set(1/NX_HS[0],1/NX_HS[1],1/NX_HS[2]);m.position.y=1.15-NX_HC/NX_HS[1];m.userData.dyn=1;G.add(m);return true;}
if(!NX.old)new THREE.GLTFLoader().load('assets/horse.glb',gl=>{
 const src={};gl.scene.traverse(o=>{if(o.isMesh)src[o.name.replace(/\.\d+$/,'')]=o;});
 for(const k of ['horse_body','leg_f','leg_h','tail','hat','basket','fruit'])if(!src[k]){console.warn('NEXT 말 모형에 없음',k);return;}
 const map=src.horse_body.material.map;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.encoding=THREE.sRGBEncoding;
 const mat=new THREE.MeshLambertMaterial({map,vertexColors:true});
 const mk=(k,par,x,y,z)=>{const m=new THREE.Mesh(src[k].geometry,mat);m.position.set(x||0,y||0,z||0);m.userData.dyn=1;par.add(m);return m;};
 horseOld.forEach(o=>{if(!hLegs.includes(o))horse.remove(o);});
 mk('horse_body',horse);
 hLegs.forEach((p,i)=>{p.clear();const m=mk(i<2?'leg_f':'leg_h',p);if(p.position.x<0)m.scale.x=-1;});
 HTAIL=new THREE.Group();HTAIL.position.set(0,1.42,-.93);horse.add(HTAIL);mk('tail',HTAIL);
 basket.children.slice().forEach(o=>{if(o!==basketFruit)basket.remove(o);});mk('basket',basket);
 basketFruit.clear();{const fm=mat.clone();fm.emissive=new THREE.Color(0x5a2a08);const f=new THREE.Mesh(src.fruit.geometry,fm);f.userData.dyn=1;basketFruit.add(f);} // 귤은 밝은 귤색이 한눈에 보이게 살짝 스스로 빛남
 NX.farm={mat,src};if(rider.nx)setHead(rider,'straw');NX.loaded.push('horse.glb');
},undefined,e=>console.warn('NEXT 말 불러오기 실패',e));
