// ===== 🗺 탕·한옥을 구역으로 옮기기 (2026-12-09 재배치 → 2026-12-22 U자 기차 마을) =====
// 각 탕 둘레 상자(예전 자리) 안의 물건(물·테·간판·소품·손님·충돌·자리)을 통째로 옮김. 위에 있는 줄이 먼저 고름.
// 바위(rocks.js)·합치기(perf.js)보다 먼저 돌아야 함. 여러 개를 한 번에 그리는 것(InstancedMesh)과 원점에 있는 움직이는 것은 건드리지 않음.
{const D=ZMOVE.D,M0=ZMOVE.main;
 const MOVES=[
  {n:'히노키탕',box:[10.6,19.6,-12.6,-3.4],to:[-80,-62]},
  {n:'바나나우유탕',box:[-33.6,-23.2,-11.6,-3.6],to:[69,-13]},
  {n:'얼음 냉탕',box:[12.6,20.4,15.6,23.2],to:[-15,21.5]},
  {n:'탄산탕',box:[8.6,17.4,4.6,13.6],to:[-25,18.3]},
  {n:'슬라이드탕',box:[22,33.9,-3,12.6],to:[32,-58]},
  {n:'귤탕',box:[10,35.5,-34,-12.6],to:[21+D[0],-21+D[1]]},
  {n:'폭포탕',box:[-23.2,-10.8,-26,-10],to:[-8,-58]},
  {n:'쑥탕',box:[-24.4,-15,-32.6,-25.4],to:[-62,-83]},
  {n:'노천탕',box:[-9.3,9.3,-16,1.6],to:M0.to,k:M0.k},
  {w:'sauna',box:[-36.2,6.3,-45,-33.8],d:ZMOVE.sauna},
  {w:'snack',box:[34.1,45.5,-3.2,33.2],d:D},
 ];
 const inB=(b,x,z)=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3];
 const plan=MOVES.map(M=>{const p=M.n&&pools.find(q=>q.name===M.n),d=M.d||[M.to[0]-p.x,M.to[1]-p.z],k=M.k||1,c=p?[p.x,p.z]:[0,0];
  return {M,p,k,f:(x,z)=>[c[0]+(x-c[0])*k+d[0],c[1]+(z-c[1])*k+d[1]],objs:[]};});
 const pick=(x,z)=>plan.find(P=>inB(P.M.box,x,z));
 // 먼저 모두 골라 두고 나중에 한꺼번에 옮김
 const bb=new THREE.Box3(),c=new THREE.Vector3();
 scene.children.forEach(o=>{if(o===ROOF.g||o.isInstancedMesh||o.isPoints||o.isDirectionalLight||o.isHemisphereLight||o.isAmbientLight||o===me.g||o===farmer)return;
  if(o.isLight)c.copy(o.position);
  else{bb.setFromObject(o);if(bb.isEmpty())return;bb.getCenter(c);}
  if(c.y>15||Math.hypot(c.x,c.z)<.8)return;const P=pick(c.x,c.z);if(!P)return;
  if(!o.isLight&&!P.M.w&&(bb.max.x-bb.min.x>19||bb.max.z-bb.min.z>19))return;P.objs.push(o);});
 const L=[];const at=(o,a,b,x,z)=>{const P=pick(x,z);if(P)L.push([o,a,b,P]);};
 circles.forEach(q=>{if((q.lv||0)===0)at(q,'x','z',q.x,q.z);});
 [steam,spouts,ssukBob,iceD,SEATS,shops].forEach(A=>A.forEach(s=>{if((s.lv||0)===0&&!s.p)at(s,'x','z',s.x,s.z);}));
 [[BIN],[SLIDE.lad],[GSL.lad],[GSL.c],[S_END],[G_END],[wfPos],SLIDE.curve.points,GSL.curve.points].forEach(A=>A.forEach(s=>at(s,'x','z',s.x,s.z)));
 const B=boxes.filter(q=>(q.lv||0)===0).map(q=>[q,pick((q.x0+q.x1)/2,(q.z0+q.z1)/2)]).filter(a=>a[1]);
 plan.forEach(P=>P.objs.forEach(o=>{[o.position.x,o.position.z]=P.f(o.position.x,o.position.z);
  if(P.k!==1&&o.isMesh&&o.geometry.type==='CircleGeometry')o.scale.multiplyScalar(P.k);}));
 L.forEach(([o,a,b,P])=>{[o[a],o[b]]=P.f(o[a],o[b]);});
 B.forEach(([q,P])=>{const [a,b]=P.f(q.x0,q.z0),[e,f]=P.f(q.x1,q.z1);q.x0=a;q.z0=b;q.x1=e;q.z1=f;});
 plan.forEach(P=>{if(P.p){const [x,z]=P.f(P.p.x,P.p.z);steam.forEach(s=>{if(s.p===P.p)[s.x,s.z]=P.f(s.x,s.z);});P.p.x=x;P.p.z=z;P.p.r&&(P.p.r*=P.k);}
  else{const w=CAMPUS.W[P.M.w],[dx,dz]=P.M.d;w.cx+=dx;w.cz+=dz;for(const k of ['box','zone','plinth']){w[k][0]+=dx;w[k][1]+=dx;w[k][2]+=dz;w[k][3]+=dz;}w.door=w.door.map(a=>[a[0]+dx,a[1]+dz]);}});
 CAMPUS.saltX+=ZMOVE.sauna[0];
 for(const C of [SLIDE.curve,GSL.curve]){C.updateArcLengths();}
 ZMOVE.log=plan.map(P=>[(P.M.n||P.M.w),P.objs.length]);
 // 큰 폭포 앞 못은 이제 들어가는 탕
 const v={name:'폭포 전망탕',temp:'40℃',type:'circle',x:BIG.x,z:-70,r:10,desc:'큰 폭포를 코앞에서 맞는 탕',deep:0x1b4a5a,shallow:0x6aa9bf,sp:0};pools.push(v);
 // 출발역 마당 가운데 긴 반신욕탕(첫 탕들과 이어짐)
 const h={name:'연못 온탕',temp:'38℃',type:'rect',x:9,z:21.5,w:13,d:2.8,desc:'연못을 보며 나란히 앉는 긴 탕',deep:0x2a6a62,shallow:0x8fcbb8,sp:0};pools.push(h);
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(h.w,h.d),waterMat(h.deep,h.shallow,1));m.rotation.x=-Math.PI/2;m.position.set(h.x,.05,h.z);scene.add(m);}
 for(let i=0;i<26;i++){const q=i<18?v:h,[x,z]=randInPool(q);steam.push({s:mkSprite(),p:q,life:Math.random(),sp:rnd(.08,.16),x,z,drift:rnd(-.3,.3),kind:0});}}
