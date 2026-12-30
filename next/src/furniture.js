// ===== 🛋 본채 가구: Blender 모형 (2026-12-26) =====
// 소파·식당 식탁·식당 의자를 assets/furniture.glb(next/tools/furniture.py)로 바꿔 끼움. 예전 코드 상자 가구는 building.js의 OLDF에 모아 두었다가 모형이 불러와지면 뺀다(실패하면 그대로 둠, ?v4도 예전 모습).
// 한 장짜리 그림을 같이 써서 전부 한 메시로 합침(그리기 1번). 의자는 앉는 자리(DINE.seats)와 같은 방향.
if(!NX.old&&THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/furniture.glb',gl=>{
 const src={};gl.scene.traverse(o=>{if(o.isMesh)src[o.name]=o;});
 if(!src.sofa||!src.table||!src.chair)return;
 const map=src.sofa.material.map;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.encoding=THREE.sRGBEncoding;
 const mat=new THREE.MeshLambertMaterial({map,color:0xffffff});
 const put=(k,x,y,z,ry,sx)=>{const m=new THREE.Mesh(src[k].geometry,mat);m.position.set(x,y,z);m.rotation.y=ry||0;if(sx)m.scale.x=sx;scene.add(m);return m;};
 const list=[];
 OLDF.sofa.forEach(f=>{scene.remove(f.g);list.push(put('sofa',f.x,f.y0,f.z,f.ry,f.w/2.4));});
 OLDF.table.forEach(f=>{f.old.forEach(o=>scene.remove(o));list.push(put('table',f.x,0,f.z,0));});
 OLDF.chair.forEach(f=>{f.old.forEach(o=>scene.remove(o));list.push(put('chair',f.x,0,f.z,f.ry));});
 scene.updateMatrixWorld(true);mergeInto(list,scene);NX.loaded.push('furniture.glb');
},undefined,e=>console.warn('NEXT 가구 불러오기 실패',e));
// 로비 1층 소파는 한 개에 세 자리씩 앉음
OLDF.sofa.forEach(f=>{if(f.y0)return;const c=Math.cos(f.ry),s=Math.sin(f.ry);for(const u of [-.65,0,.65])SEATS.push({x:f.x+c*u+s*.26,z:f.z-s*u+c*.26,ry:f.ry,y:.24,top:.47});});
// ---- 2층 안마의자 5종 (2026-12-27): assets/massage.glb(next/tools/massage.py). 색은 예전 재질 색(c.cm·c.tm)을 그대로 입힘. 사라진 몸은 rest.js c.old ----
if(!NX.old&&THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/massage.glb',gl=>{
 const src={};gl.scene.traverse(o=>{if(o.isMesh)src[o.name]=o;});
 MCH.forEach(c=>{const b=src[c.k+'_body'],t=src[c.k+'_trim'];if(!b||!t||!c.old)return;
  const map=b.material.map;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.encoding=THREE.sRGBEncoding;
  c.old.forEach(o=>c.g.remove(o));
  const mk=(s,col,extra)=>{const m=new THREE.Mesh(s.geometry,new THREE.MeshLambertMaterial(Object.assign({map,color:col},extra||{})));c.g.add(m);return m;};
  mk(b,c.cm.color.getHex());mk(t,c.tm.color.getHex(),c.k==='body'?{emissive:0x2a2208}:{});});
 NX.loaded.push('massage.glb');
},undefined,e=>console.warn('NEXT 안마의자 불러오기 실패',e));
// ---- 프런트 데스크 소품·탈의실 벤치 (2026-12-27): assets/props.glb(next/tools/props.py). 예전 상자는 OLDF.desk·OLDF.bench ----
if(!NX.old&&THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/props.glb',gl=>{
 const src={};gl.scene.traverse(o=>{if(o.isMesh)src[o.name]=o;});
 if(!src.bench||!src.pos)return;
 const map=src.bench.material.map;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.encoding=THREE.sRGBEncoding;
 const mat=new THREE.MeshLambertMaterial({map,color:0xffffff}),list=[];
 const put=(k,x,y,z,ry,sx)=>{const m=new THREE.Mesh(src[k].geometry,mat);m.position.set(x,y,z);m.rotation.y=ry||0;if(sx)m.scale.x=sx;scene.add(m);list.push(m);return m;};
 (OLDF.desk||[]).forEach(f=>{f.old.forEach(o=>o.isObject3D&&scene.remove(o));put(f.k,f.x,1.1,f.z,Math.PI/2);});
 (OLDF.bench||[]).forEach(f=>{f.old.forEach(o=>scene.remove(o));const a0=f.alongX?f.x0:f.z0,a1=f.alongX?f.x1:f.z1,n=Math.max(1,Math.round((a1-a0)/1.3)),sp=(a1-a0)/n;for(let i=0;i<n;i++){const c=a0+sp*(i+.5);put('bench',f.alongX?c:f.x,f.y,f.alongX?f.z:c,f.ry,sp/1.3);}});
 (OLDF.pys||[]).forEach(f=>{f.old.forEach(o=>scene.remove(o));const m=put('pyeongsang',f.x,f.y,f.z,0);m.scale.set(f.w,f.h/.4,f.d);});
 scene.updateMatrixWorld(true);mergeInto(list,scene);NX.loaded.push('props.glb');
},undefined,e=>console.warn('NEXT 소품 불러오기 실패',e));
