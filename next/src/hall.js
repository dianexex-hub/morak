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
 W(68,78,38.1,39.3);W(65.95,66.05,HL.st0,HL.st1);W(79.95,80.05,HL.st0,HL.st1);}
{// ---- 안: 상자로 만든 바닥·계단·무대(재질별로 한 덩어리) ----
 const mats={wood:lam(0x9a7650),carpet:lam(0x7a1f2a),stage:lam(0x6a3a22),stair:lam(0xb08a5a),plaster:lam(0xf0e6d0),red:lam(0xa8202a),back:lam(0x1f3a3a),dark:lam(0x3a2414),orange:lam(0xf0902a)};
 const acc={};const add=(k,w,h,d,x,y0,y1,z)=>{ // x,z = 가운데, y0~y1 = 아래~위
  const g=new THREE.BoxGeometry(w,y1-y0,d);g.translate(x,(y0+y1)/2,z);(acc[k]=acc[k]||[]).push(g);};
 const y0=HL.y0,x0=HL.x0,x1=HL.x1,W=x1-x0,cx=(x0+x1)/2;
 // 객석: 부채꼴 줄마다 윗면 + 앞 막이(계단 면)를 한 덩어리로(둥근 호를 x 간격으로 나눈 조각)
 const fan=(()=>{const PW={wood:[],carpet:[]},V=(k,a,b,c,d,dir)=>{ // dir=면이 향할 쪽(x,y,z)
   const n=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(c,a));if(n.dot(dir)<0)[b,d]=[d,b];PW[k].push(a,b,c,d);};
  const C=new THREE.Vector3(HL.sx,0,HL.cz),UP=new THREE.Vector3(0,1,0),N=28,xa=x0+.05,xb=x1-.05;
  const zArc=(R,x)=>HL.cz-Math.sqrt(Math.max(0,R*R-(x-HL.sx)**2));
  const pt=(x,y,z)=>new THREE.Vector3(x,y,z);
  for(let r=0;r<HL.rn;r++){const h=HL.fy[r],hn=r<HL.rn-1?HL.fy[r+1]:y0,Ro=HL.cz-HL.rz-r,Ri=Ro-1;
   for(let k=0;k<N;k++){const xk=xa+(xb-xa)*k/N,xl=xa+(xb-xa)*(k+1)/N;
    V('wood',pt(xk,h,zArc(Ro,xk)),pt(xl,h,zArc(Ro,xl)),pt(xl,h,zArc(Ri,xl)),pt(xk,h,zArc(Ri,xk)),UP);
    const m=pt((xk+xl)/2,h,zArc(Ri,(xk+xl)/2));
    V('wood',pt(xk,h,zArc(Ri,xk)),pt(xl,h,zArc(Ri,xl)),pt(xl,hn,zArc(Ri,xl)),pt(xk,hn,zArc(Ri,xk)),C.clone().sub(m).setY(0));}
   // 통로 카펫(호를 따라 잰 구간): 가운데 통로 둘 + 양쪽 벽 쪽 통로
   const P2=(R,s)=>[HL.sx+R*Math.sin(s/R),h+.015,HL.cz-R*Math.cos(s/R)];
   for(const [sa,sb] of [[-11,-9.42],[-4.2,-2.9],[2.9,4.2],[9.42,11]]){const q=[P2(Ro,sa),P2(Ro,sb),P2(Ri,sb),P2(Ri,sa)].map(p=>pt(...p));V('carpet',q[0],q[1],q[2],q[3],UP);}}
  // 뒤 가로 통로(z45)와 첫 줄 호 사이 빈 자리(양 옆으로 갈수록 호가 앞으로 휘므로 채움)
  const hT=HL.fy[0],R0=HL.cz-HL.rz;for(let k=0;k<N;k++){const xk=xa+(xb-xa)*k/N,xl=xa+(xb-xa)*(k+1)/N;V('wood',pt(xk,hT,HL.rz),pt(xl,hT,HL.rz),pt(xl,hT,zArc(R0,xl)),pt(xk,hT,zArc(R0,xk)),UP);}
  for(const k in PW){const P=PW[k],nq=P.length/4,pa=new Float32Array(nq*4*3),ia=new Uint32Array(nq*6);
   P.forEach((v,i)=>{pa[i*3]=v.x;pa[i*3+1]=v.y;pa[i*3+2]=v.z;});for(let q=0;q<nq;q++){const o=q*4;ia.set([o,o+1,o+2,o,o+2,o+3],q*6);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pa,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(nq*8),2));g.setIndex(new THREE.BufferAttribute(ia,1));g.computeVertexNormals();(acc[k]=acc[k]||[]).push(g);}})();
 // 뒤 가로 통로(z43~45)
 add('wood',W,0,2,cx,y0,HL.fy[0],44);
 add('carpet',W-.2,0,1.9,cx,HL.fy[0],HL.fy[0]+.015,44);
 // 로비 카펫
 add('carpet',8,0,6,cx,y0,y0+.012,39);
 // 로비 계단 둘(18단) + 옆 막이
 const n=Math.round(HL.top/.2),run=(HL.st1-HL.st0)/n;
 for(const [a,b] of [[62,66],[80,84]])for(let i=0;i<n;i++){const z0=HL.st0+i*run,top=y0+HL.top*(i+1)/n;add('stair',b-a,0,HL.st1-z0,(a+b)/2,y0,top,(z0+HL.st1)/2);
  add('dark',.12,0,run,a<70?66:80,y0,top+.95,z0+run/2);}
 // 로비↔객석 벽
 for(const [a,b] of [[x0,62],[66,80],[84,x1]])add('plaster',b-a,0,.3,(a+b)/2,y0,y0+6.4,43);
 // 무대(바닥 +1m), 뒷벽, 옆 휘장, 위 가림막
 add('stage',W,0,HL.z1-HL.sz,cx,y0,y0+HL.sy,(HL.sz+HL.z1)/2);   // 무대 앞단에 가림막을 두지 않음(앞줄에서 무대 바닥이 보이게)
 add('back',15,0,.1,HL.sx,y0+HL.sy,y0+HL.sy+5.6,HL.z1-.7);
 for(const [a,b] of [[x0,65.5],[80.5,x1]])add('red',b-a,0,.15,(a+b)/2,y0+HL.sy,y0+6.2,HL.sz+.3);
 add('red',15,0,.2,HL.sx,y0+HL.sy+4.9,y0+6.3,HL.sz+.3);
 // 로비 안내 데스크(가운데, 직원 뒤)
 add('stage',10,0,1.1,HL.sx,y0,y0+1.05,38.7);add('wood',10.5,0,1.4,HL.sx,y0+1.05,y0+1.12,38.7);
 for(let i=0;i<6;i++)add('orange',.13,0,.13,HL.sx-3.2+i*1.3,y0+1.12,y0+1.42,38.45);
 for(const k in acc){const gs=acc[k];let nv=0,ni=0;gs.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index.count;});
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let vo=0,io=0;
  gs.forEach(g=>{P.set(g.attributes.position.array,vo*3);N.set(g.attributes.normal.array,vo*3);U.set(g.attributes.uv.array,vo*2);const ix=g.index.array;for(let i=0;i<ix.length;i++)I[io++]=ix[i]+vo;vo+=g.attributes.position.count;});
  const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(P,3));mg.setAttribute('normal',new THREE.BufferAttribute(N,3));mg.setAttribute('uv',new THREE.BufferAttribute(U,2));mg.setIndex(new THREE.BufferAttribute(I,1));
  const m=new THREE.Mesh(mg,mats[k]);m.userData.dyn=1;HALL.in.add(m);}}
{// ---- 의자 504 + 팔걸이: 자리·앉기·뒤판 충돌 ----
 const P=HL.pitch,seats=[],arms=[];
 const spos=(R,s)=>{const x=HL.sx+R*Math.sin(s/R),z=HL.cz-R*Math.cos(s/R),arc=-s/R,foc=Math.atan2(HL.sx-x,68-z);return [x,z,arc+.7*(foc-arc)];};   // 호 위 자리: x, z, 바라보는 방향(줄의 법선에서 무대 가운데(73,68) 쪽으로 70% 돌림 — 양 끝 자리 고개 돌림을 줄임)
 for(let r=0;r<HL.rn;r++){const fy=HL.fy[r],Rs=HL.cz-HL.rz-r-.62;
  for(const [bs,n] of HL.blocks){
   for(let i=0;i<n;i++){const [x,z,ry]=spos(Rs,bs+i*P+P/2);seats.push([x,fy,z,ry]);SEATS.push({x,z,ry,y:fy,top:fy+.56,hall:1});
    const c=Math.abs(Math.cos(ry)),sn=Math.abs(Math.sin(ry)),bx=x-Math.sin(ry)*.30,bz=z-Math.cos(ry)*.30,hx=.13,hz=.13; // 돌린 의자의 바깥 상자가 커져 줄 사이 길이 막혀 옆 덩어리 안쪽 86석에 못 갔음(2026-12-27): 작은 정사각 상자로
    boxes.push({x0:bx-hx,x1:bx+hx,z0:bz-hz,z1:bz+hz,lv:0});}   // 등받이 하나씩(앞뒤 줄 사이로는 지나다닐 수 있음)
   for(let i=0;i<=n;i++){const [x,z,ry]=spos(Rs,bs+i*P);arms.push([x,fy,z,ry]);}}}
 HALL.nSeats=seats.length;
 const inst=(geo,mat,list,col)=>{const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D(),c=new THREE.Color();
  list.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(0,p[3]||0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(col){c.setHex(col).multiplyScalar(.88+.24*Math.random());m.setColorAt(i,c);}});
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
// ---- 로비 안내 데스크 간판 + 직원 「다온」 ----
{const sg=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.5),litSign('🎟 안내 · 귤우유 매점','#4a3222','#ffe0a0',680,100,54));sg.position.set(HL.sx,HL.y0+.62,38.12);sg.rotation.y=Math.PI;HALL.in.add(sg);
 const n0=guests.length;guest(HL.sx,HL.y0,39.9,0x6ea8a0,'clothes',null,Math.PI);guests[n0].show=1;} // 직원: 손님을 맞음(항상 보임)
// ---- 천장 등 8(한 번에 그림) + 점광원 4(밤엔 세게, lights.js가 가까운 것만 켬) ----
{const lp=[[66,48.5],[80,48.5],[66,60.5],[80,60.5],[66,54.5],[80,54.5],[70,39.5],[76,39.5]],m=new THREE.InstancedMesh(new THREE.CylinderGeometry(.24,.24,.55,8),lampMat,lp.length),o=new THREE.Object3D();
 lp.forEach((p,i)=>{o.position.set(p[0],HL.y0+7,p[1]);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.frustumCulled=false;m.userData.dyn=1;HALL.in.add(m);
 HALL.lights=[[73,5.4,40],[73,8,52],[73,8,61],[73,8,69]].map(p=>{const l=new THREE.PointLight(0xffd29a,0,15,1.6);l.position.set(p[0],HL.y0+p[1],p[2]);scene.add(l);return l;});}
// ---- 관객 56명: 움직임 없는 가벼운 앉은 모형(몸·머리·양머리 수건) 3덩어리, 공연 중에만 ----
{const NA=56,tg=new THREE.Group(),mk=(g,x,y,z)=>{const q=new THREE.Mesh(g,lam(0xffffff));q.position.set(x,y,z);tg.add(q);return q;};
 const body=[mk(new THREE.BoxGeometry(.40,.5,.26),0,.82,-.12),mk(new THREE.BoxGeometry(.34,.16,.5),0,.64,.2),mk(new THREE.BoxGeometry(.3,.4,.14),0,.4,.45)];
 const head=[mk(new THREE.SphereGeometry(.12,7,5),0,1.2,-.12)],bun=[mk(new THREE.SphereGeometry(.075,6,4),0,1.37,-.12)];
 const prep=(l)=>{tg.updateMatrixWorld(true);mergeSeatParts(l);return tg.children[tg.children.length-1];};
 const gb=prep(body).geometry,gh=prep(head).geometry,gu=prep(bun).geometry;
 const A=new THREE.Group();A.visible=false;scene.add(A);HALL.aud={g:A,on:false,seats:[],tmp:{}};
 const mkI=(geo)=>{const m=new THREE.InstancedMesh(geo,lam(0xffffff),NA);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NA*3),3);m.count=0;m.frustumCulled=false;m.userData.dyn=1;A.add(m);return m;};
 HALL.aud.b=mkI(gb);HALL.aud.h=mkI(gh);HALL.aud.u=mkI(gu);
 const cols=[0xf4a6b8,0xa8c8f0,0xf6d28a,0xb8e0c0,0xd4b8f0,0xf0b090],skin=[0xf2c9a8,0xe0b08a,0xc58f6a,0xffdcc0];
 HALL.aud.set=(on)=>{const au=HALL.aud;if(on===au.on)return;au.on=on;
  au.seats.forEach(s=>s.occ=false);au.seats=[];
  if(!on){au.b.count=au.h.count=au.u.count=0;A.visible=false;return;}
  const pool=SEATS.filter(s=>s.hall&&!s.occ&&s!==SIT.on&&!(level===0&&Math.hypot(pos.x-s.x,pos.z-s.z)<1.6));
  for(let i=0;i<NA&&pool.length;i++){const k=(Math.random()*pool.length)|0,s=pool.splice(k,1)[0];s.occ=true;au.seats.push(s);}
  const o=new THREE.Object3D(),c=new THREE.Color();
  au.seats.forEach((s,i)=>{o.position.set(s.x,s.y,s.z);o.rotation.set(0,s.ry,0);o.updateMatrix();
   for(const m of [au.b,au.h,au.u])m.setMatrixAt(i,o.matrix);
   au.b.setColorAt(i,c.setHex(cols[(Math.random()*cols.length)|0]));au.h.setColorAt(i,c.setHex(skin[(Math.random()*skin.length)|0]));au.u.setColorAt(i,c.setHex(0xffffff));});
  for(const m of [au.b,au.h,au.u]){m.count=au.seats.length;m.instanceMatrix.needsUpdate=true;m.instanceColor&&(m.instanceColor.needsUpdate=true);}};}
// 매 프레임: 극장에서 34m 안일 때만 안(계단·무대·의자·등)을 그림, 관객은 공연 중에만
function hallFrame(dt){const d=Math.hypot(pos.x-HL.sx,pos.z-45),vis=level===0&&d<34;HALL.in.visible=vis;
 const k=vis?.3+1.0*nightF+.3*(1-dayF):0;if(HALL.lights)HALL.lights.forEach(l=>l.intensity=k);
 const au=(TH.st==='opening'&&TH.t>2)||TH.st==='play'||(TH.st==='end'&&TH.t<4);HALL.aud.set(au);HALL.aud.g.visible=au&&vis;}
