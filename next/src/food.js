// ===== 🍱 음식 모형: Blender food.glb (2026-12-27) =====
// 식당 쟁반(dine2.js의 dineTrayModel)을 그릇·건더기·반찬까지 만든 모형으로 바꿔 끼움 (next/tools/food.py → assets/food.glb).
// 메뉴마다 「d_메뉴키」 덩어리 + 공용 부품(그릇·반찬)을 한 덩어리로 합쳐 두고(처음 쓸 때 한 번) 쟁반마다 메쉬 1개 + 쟁반 1개.
// 옵션 모형: ramyeon_egg/cheese/both, naengmyeon_bibim. 모형이 안 오면(?v4·불러오기 실패) 예전 원통 모형 그대로.
// 메뉴판 사진: assets/dine_menu.jpg (8칸×3줄, 160px, DMENU 순서) → dine.js의 mdraw가 그림.
if(!NX.old&&THREE.GLTFLoader){
 const FOOD={ok:false,node:{},geo:{},mat:new THREE.MeshLambertMaterial({vertexColors:true}),tray:null};
 const _oldTray=dineTrayModel;
 const merge=list=>{                                // [{g,x,z}] → 한 BufferGeometry (위치 이동만)
  let nv=0,ni=0;list.forEach(o=>{nv+=o.g.attributes.position.count;ni+=o.g.index.count;});
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),Cc=new Float32Array(nv*3),I=new Uint32Array(ni);let v0=0,i0=0;
  list.forEach(o=>{const g=o.g,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,cd=c.array instanceof Uint16Array?65535:c.array instanceof Uint8Array?255:1;   // 정점 색은 정수로 올 수 있어 0~1로
   for(let i=0;i<p.count;i++){P[(v0+i)*3]=p.getX(i)+o.x;P[(v0+i)*3+1]=p.getY(i);P[(v0+i)*3+2]=p.getZ(i)+o.z;
    N[(v0+i)*3]=n.getX(i);N[(v0+i)*3+1]=n.getY(i);N[(v0+i)*3+2]=n.getZ(i);Cc[(v0+i)*3]=c.getX(i)/cd;Cc[(v0+i)*3+1]=c.getY(i)/cd;Cc[(v0+i)*3+2]=c.getZ(i)/cd;}
   for(let i=0;i<g.index.count;i++)I[i0+i]=g.index.getX(i)+v0;v0+=p.count;i0+=g.index.count;});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));
  G.setAttribute('color',new THREE.BufferAttribute(Cc,3));G.setIndex(new THREE.BufferAttribute(I,1));return G;};
 const dishGeo=key=>{if(FOOD.geo[key])return FOOD.geo[key];const n=FOOD.node[key];if(!n)return null;
  const list=[{g:n.geometry,x:0,z:0}];
  String(n.userData.parts||'').split(' ').filter(Boolean).forEach(s=>{const [nm,x,z]=s.split(',');const pn=FOOD.node[nm];if(pn)list.push({g:pn.geometry,x:+x,z:+z});});
  return FOOD.geo[key]=merge(list);};
 dineTrayModel=function(it){
  if(!FOOD.ok)return _oldTray(it);
  const key=(it.opt&&FOOD.node['d_'+it.k+'_'+it.opt])?it.k+'_'+it.opt:it.k,dn=FOOD.node['d_'+key];
  const geo=dn&&dishGeo('d_'+key);if(!geo)return _oldTray(it);
  const G=new THREE.Group(),food=new THREE.Group(),steam=new THREE.Group();G.add(food,steam);
  G.add(new THREE.Mesh(FOOD.tray,FOOD.mat));food.add(new THREE.Mesh(geo,FOOD.mat));
  if(!dn.userData.cold)for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));
   m.userData.sx=dn.userData.sx||0;m.userData.sz=dn.userData.sz||0;steam.add(m);}
  G.userData.food=food;G.userData.steam=steam;return dyn(G);};
 NX.dishGeo=dishGeo;NX.foodNode=FOOD.node;   // showcase.js가 씀
 new THREE.GLTFLoader().load('assets/food.glb',gl=>{
  gl.scene.traverse(o=>{if(o.isMesh)FOOD.node[o.name]=o;});
  if(!FOOD.node.tray||!FOOD.node.cutlery)return;
  FOOD.tray=merge([{g:FOOD.node.tray.geometry,x:0,z:0},{g:FOOD.node.cutlery.geometry,x:0,z:0}]);
  FOOD.ok=true;NX.loaded.push('food.glb');if(NX.onFood)NX.onFood();
  // 지금 손에 든 쟁반이 있으면 새 모형으로
  if(D2.tray&&DINE.menu){const was=D2.tray.parent===me.g?'carry':'table';dineTrayDrop();D2.tray=dineTrayModel(DINE.menu);dineTrayPlace(was);}
 },undefined,e=>console.warn('NEXT 음식 모형 불러오기 실패',e));
 {const im=new Image();im.onload=()=>{NX.dishImg=im;if(DINE.mtDraw)DINE.mtDraw();};im.onerror=()=>console.warn('NEXT 메뉴판 사진 불러오기 실패');im.src='assets/dine_menu.jpg';}
}
