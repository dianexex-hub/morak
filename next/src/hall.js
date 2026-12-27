// ===== 🎭 노곤 소극장 건물 (2026-12-27, 장터 거리 끝) =====
// 한옥풍 박공 기와 건물(assets/theatre.glb ← next/tools/theatre.py) + 계단식 객석 504석(assets/theatre_seat.glb, 줄마다 한 번에 그림) + 무대·로비 계단(코드로 만든 상자).
// 자리: 건물 x61~85 · z35~74, 정면이 북쪽(장터 거리 쪽). 수치는 theatre.js의 HL, 바닥 높이는 hallY(campus.js의 campusY가 씀).
// 성능: 안(계단·무대·의자)은 HALL.in 그룹 하나에 모아 두고 극장에서 30m 안일 때만 그림. 의자 504개는 InstancedMesh(그리기 4번).
const HALL={g:new THREE.Group(),in:new THREE.Group(),cx:73,cz:54.5};
HALL.g.position.set(HALL.cx,0,HALL.cz);HALL.g.rotation.y=Math.PI;scene.add(HALL.g);
HALL.in.visible=false;scene.add(HALL.in);
{// ---- 앞 광장 바닥 ----
 const pv=groundTex.clone();pv.wrapS=pv.wrapT=THREE.RepeatWrapping;pv.repeat.set(7,1.4);pv.needsUpdate=true;
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(35,7.1),lam(0xb9b1a4,{map:pv}));pl.rotation.x=-Math.PI/2;pl.position.set(71,.004,31.45);scene.add(pl);
 // 간판(건물 앞면 문 위)
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(6.6,.78),litSign('🎭 노곤 소극장','#6a3a22','#ffe0a0',900,106,72));sg.position.set(HL.sx,4.7,34.3);sg.rotation.y=Math.PI;scene.add(sg);
 // 석등 4(충돌 원)
 for(const dx of [-15.5,-8.5,8.5,15.5])circles.push({x:HL.sx+dx,z:31.5,r:.35,lv:0});
 // 앞벽(문 자리 4.5m만 열림)과 로비↔객석 벽(계단 자리만 열림), 계단 난간
 const W=(x0,x1,z0,z1)=>boxes.push({x0,x1,z0,z1,lv:0});
 W(61,70.75,35,35.4);W(75.25,85,35,35.4);
 W(61,62,42.85,43.15);W(66,80,42.85,43.15);W(84,85,42.85,43.15);
 W(65.95,66.05,HL.st0,HL.st1);W(79.95,80.05,HL.st0,HL.st1);}
{// ---- 안: 상자로 만든 바닥·계단·무대(재질별로 한 덩어리) ----
 const mats={wood:lam(0x9a7650),carpet:lam(0x7a1f2a),stage:lam(0x6a3a22),stair:lam(0xb08a5a),plaster:lam(0xf0e6d0),red:lam(0xa8202a),back:lam(0x1f3a3a),dark:lam(0x3a2414)};
 const acc={};const add=(k,w,h,d,x,y0,y1,z)=>{ // x,z = 가운데, y0~y1 = 아래~위
  const g=new THREE.BoxGeometry(w,y1-y0,d);g.translate(x,(y0+y1)/2,z);(acc[k]=acc[k]||[]).push(g);};
 const y0=HL.y0,x0=HL.x0,x1=HL.x1,W=x1-x0,cx=(x0+x1)/2;
 // 객석 계단: 줄마다 상자 하나(바닥~그 줄 높이)
 for(let r=0;r<HL.rn;r++){const top=y0+HL.top-HL.step*r;add('wood',W,0,1,cx,y0,top,HL.rz+r+.5);}
 // 뒤 가로 통로(z43~45)
 add('wood',W,0,2,cx,y0,y0+HL.top,44);
 // 통로 카펫(줄마다 얇게)
 const aisles=[[61.6,63.6],[68.82,70.12],[75.92,77.22],[82.44,84.4]];
 for(let r=0;r<HL.rn;r++){const top=y0+HL.top-HL.step*r;for(const [a,b] of aisles)add('carpet',b-a,0,1,(a+b)/2,top,top+.015,HL.rz+r+.5);}
 add('carpet',W-.2,0,1.9,cx,y0+HL.top,y0+HL.top+.015,44);
 // 로비 카펫
 add('carpet',8,0,6,cx,y0,y0+.012,39);
 // 로비 계단 둘(18단) + 옆 막이
 const n=18,run=(HL.st1-HL.st0)/n;
 for(const [a,b] of [[62,66],[80,84]])for(let i=0;i<n;i++){const z0=HL.st0+i*run,top=y0+HL.top*(i+1)/n;add('stair',b-a,0,HL.st1-z0,(a+b)/2,y0,top,(z0+HL.st1)/2);
  add('dark',.12,0,run,a<70?66:80,y0,top+.95,z0+run/2);}
 // 로비↔객석 벽
 for(const [a,b] of [[x0,62],[66,80],[84,x1]])add('plaster',b-a,0,.3,(a+b)/2,y0,y0+6.4,43);
 // 무대(바닥 +1m), 뒷벽, 옆 휘장, 위 가림막
 add('stage',W,0,HL.z1-HL.sz,cx,y0,y0+HL.sy,(HL.sz+HL.z1)/2);add('dark',W,0,.4,cx,y0+HL.sy,y0+HL.sy+.25,HL.sz+.2);
 add('back',15,0,.1,HL.sx,y0+HL.sy,y0+HL.sy+5.6,HL.z1-.7);
 for(const [a,b] of [[x0,65.5],[80.5,x1]])add('red',b-a,0,.15,(a+b)/2,y0+HL.sy,y0+6.2,HL.sz+.3);
 add('red',15,0,.2,HL.sx,y0+HL.sy+4.9,y0+6.3,HL.sz+.3);
 for(const k in acc){const gs=acc[k];let nv=0,ni=0;gs.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index.count;});
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let vo=0,io=0;
  gs.forEach(g=>{P.set(g.attributes.position.array,vo*3);N.set(g.attributes.normal.array,vo*3);U.set(g.attributes.uv.array,vo*2);const ix=g.index.array;for(let i=0;i<ix.length;i++)I[io++]=ix[i]+vo;vo+=g.attributes.position.count;});
  const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(P,3));mg.setAttribute('normal',new THREE.BufferAttribute(N,3));mg.setAttribute('uv',new THREE.BufferAttribute(U,2));mg.setIndex(new THREE.BufferAttribute(I,1));
  const m=new THREE.Mesh(mg,mats[k]);m.userData.dyn=1;HALL.in.add(m);}}
{// ---- 의자 504 + 팔걸이: 자리·앉기·뒤판 충돌 ----
 const P=HL.pitch,seats=[],arms=[];
 for(let r=0;r<HL.rn;r++){const fy=HL.y0+HL.top-HL.step*r,zc=HL.rz+r+.62;
  for(const [bx,n] of HL.blocks){
   for(let i=0;i<n;i++){const x=bx+i*P+P/2;seats.push([x,fy,zc]);SEATS.push({x,z:zc,ry:0,y:fy});}
   for(let i=0;i<=n;i++)arms.push([bx+i*P,fy,zc]);
   boxes.push({x0:bx,x1:bx+n*P,z0:zc-.42,z1:zc-.18,lv:0});}}   // 등받이 줄(앞뒤 줄 사이로 옆으로 지나다닐 수 있음)
 HALL.nSeats=seats.length;
 const inst=(geo,mat,list,col)=>{const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D(),c=new THREE.Color();
  list.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(col){c.setHex(col).multiplyScalar(.88+.24*Math.random());m.setColorAt(i,c);}});
  m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;m.userData.dyn=1;HALL.in.add(m);return m;};
 const fallback=()=>{inst(new THREE.BoxGeometry(.52,.9,.5).translate(0,.45,0),lam(0xffffff),seats,0xa02a3c);};
 if(NX.old||!THREE.GLTFLoader)fallback();
 else new THREE.GLTFLoader().load('assets/theatre_seat.glb',gl=>{
  gl.scene.updateMatrixWorld(true);const src={};gl.scene.traverse(o=>{if(o.isMesh)src[o.name]=o;});
  if(!src.seat||!src.back||!src.post||!src.armpad)return fallback();
  const map=src.seat.material.map;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.encoding=THREE.sRGBEncoding;
  const merge=(list)=>{mergeSeatParts(list);return gl.scene.children[gl.scene.children.length-1];};
  const mv=lam(0xffffff,{map}),mi=lam(0x1a1a1c),mw=lam(0x8a5a30);
  const velvet=merge([src.seat,src.back]),iron=merge([src.post,src.foot,src.hinge]);
  inst(velvet.geometry,mv,seats,0xb02a40);inst(iron.geometry,mi,seats);
  inst(src.armpad.geometry.clone().applyMatrix4(src.armpad.matrixWorld),mv,arms,0xb02a40);inst(src.armside.geometry.clone().applyMatrix4(src.armside.matrixWorld),mw,arms);
  NX.loaded.push('theatre_seat.glb');
 },undefined,e=>{console.warn('NEXT 소극장 의자 불러오기 실패',e);fallback();});}
// 의자 부품(방석·등받이 / 받침) 모형을 한 덩어리로 합침: 마지막 자식으로 붙임
function mergeSeatParts(list){const sc=list[0].parent;let nv=0,ni=0;for(const o of list){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count;}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let vo=0,io=0;const nm=new THREE.Matrix3(),v=new THREE.Vector3();
 for(const o of list){const g=o.geometry,pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv;nm.getNormalMatrix(o.matrixWorld);
  for(let i=0;i<pa.count;i++){const j=vo+i;v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld);P[j*3]=v.x;P[j*3+1]=v.y;P[j*3+2]=v.z;v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N[j*3]=v.x;N[j*3+1]=v.y;N[j*3+2]=v.z;if(ua){U[j*2]=ua.getX(i);U[j*2+1]=ua.getY(i);}}
  const ix=g.index?g.index.array:null,cnt=ix?ix.length:pa.count;for(let t=0;t<cnt;t++)I[io++]=vo+(ix?ix[t]:t);vo+=pa.count;o.parent&&o.parent.remove(o);}
 const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(P,3));mg.setAttribute('normal',new THREE.BufferAttribute(N,3));mg.setAttribute('uv',new THREE.BufferAttribute(U,2));mg.setIndex(new THREE.BufferAttribute(I,1));
 sc.add(new THREE.Mesh(mg,list[0].material));}
// ---- 건물 껍데기(지붕·벽·기둥) ----
if(!NX.old&&THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/theatre.glb',gl=>{
 const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 gl.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,map=m.map;
  if(map){map.anisotropy=aniso;map.encoding=THREE.sRGBEncoding;}
  if(!map&&m.emissive&&m.emissive.getHex()!==0)o.material=new THREE.MeshBasicMaterial({color:m.emissive.clone()});
  else o.material=new THREE.MeshLambertMaterial({map,color:map?0xffffff:m.color.clone(),emissive:0x2c2218}); // 안쪽이 너무 어둡지 않게 살짝 스스로 빛남
  o.userData.dyn=1;});
 HALL.g.add(gl.scene);NX.loaded.push('theatre.glb');
},undefined,e=>console.warn('NEXT 소극장 건물 불러오기 실패',e));
// 매 프레임: 극장에서 30m 안일 때만 안(계단·무대·의자)을 그림
function hallFrame(dt){const d=Math.hypot(pos.x-HL.sx,pos.z-45);HALL.in.visible=level===0&&d<34;}
