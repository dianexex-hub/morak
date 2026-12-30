// ===== 노곤 캠퍼스: 본채(통유리) + 한옥 날개채 3채 (2026-12-09) =====
// 배치도 보드대로: 본채(예전 건물 자리, z 28~76) · 서쪽 큰 채 + 그 아래 작은 채 · 남쪽 긴 채(작은 채에 붙음) · 동쪽 채(본채 쪽)
// → 남동 모서리가 빈 ㅁ자로 마당(노천탕)을 감쌈. 한옥 정면(창호·툇마루·돌계단)은 모두 마당 쪽.
// 날개채 모형: next/assets/wings.glb (next/tools/nogon_wings.py, 게임 좌표 그대로). 안 시설은 아래 「날개채 안」.
// 본채와 날개채는 유리 복도로 이어짐. 울타리는 빈 남동 모서리에만 남김(pools.js).
const CAMPUS={wings:null};
// ---- 본채 통유리: 세로 멀리언 + 층 띠 (벽 자체 색은 building.js glassWallM) ----
{const fr=lam(0x2a2d31),pts=[];
 const run=(ax,fix,a0,a1,out,gaps)=>{for(let u=a0+.8;u<a1-.4;u+=1.6){if((gaps||[]).some(([g0,g1])=>u>g0-.1&&u<g1+.1))continue;pts.push(ax==='x'?[u,fix+out]:[fix+out,u]);}};
 run('x',BZ0,BX0,BX1,-.06,[[-18.8,-17.2],[-1.6,1.6],[17.2,18.8]]);run('x',BZ1,BX0,BX1,.06);run('z',BX0,BZ0,BZ1,-.06,[[28.7,32.9]]);run('z',BX1,BZ0,BZ1,.06);
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,H2,.09),fr,pts.length),dm=new THREE.Object3D();
 pts.forEach((p,i)=>{dm.position.set(p[0],H2/2,p[1]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});im.userData.dyn=1;scene.add(im);
 const band=lam(0xe9e6df);for(const y of [UH,H2-.1]){
  solid(BX0-.12,BX1+.12,y-.12,y+.12,BZ0-.12,BZ0+.02,band);solid(BX0-.12,BX1+.12,y-.12,y+.12,BZ1-.02,BZ1+.12,band);
  solid(BX0-.12,BX0+.02,y-.12,y+.12,BZ0,BZ1,band);solid(BX1-.02,BX1+.12,y-.12,y+.12,BZ0,BZ1,band);}}
// ---- 유리 복도: 본채 ↔ 서쪽 큰 채 · 동쪽 채 (마당 밖이라 보기만) ----
{const gl=finMat('glass',0xcfe4e8,{transparent:true,depthWrite:false}),fr=lam(0x2a2d31),sl=lam(0xe9e6df);
 const link=(x0,x1,z0,z1)=>{solid(x0,x1,0,.15,z0,z1,sl);solid(x0,x1,3.4,3.7,z0,z1,sl);
  for(const z of [z0,z1]){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,3.25,.04),gl);m.position.set((x0+x1)/2,1.78,z);m.userData.dyn=1;scene.add(m);
   for(let x=x0;x<=x1+.01;x+=(x1-x0)/6)solid(x-.045,x+.045,.15,3.4,z-.045,z+.045,fr);}}; // 기둥은 원래대로 6칸(조금 가늘게). 입구를 막던 건 본채 벽 멀리언이라 그쪽만 비움(2026-12-27)
 link(-35.2,BX0,28.3,33);}
// ---- 한옥 날개채 모형 ----
if(THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/wings.glb',gl=>{
 gl.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;
  const fk={wood:'wood',wood_light:'wood',hanji:'hanji',plaster:'hanji'}[m.name],col=m.color.clone().convertLinearToSRGB();
  o.material=fk?finMat(fk,col,{side:THREE.DoubleSide}):new THREE.MeshLambertMaterial({color:col,side:THREE.DoubleSide});o.userData.dyn=1;});
 gl.scene.updateMatrixWorld(true);bayOpen(gl.scene,WING[0],0,2);bayOpen(gl.scene,WING[0],0,1);pillarCut(gl.scene,WING[0],[0]);wingSplit(gl.scene);
 scene.add(gl.scene);CAMPUS.wings=gl.scene;
},undefined,e=>console.warn('날개채 모형 불러오기 실패',e));

// 한옥 앞벽의 한 칸(dst)을 다른 칸(src)과 똑같이 바꿈: dst 칸의 면을 지우고 src 칸의 면을 옮겨 복사(Blender 모형을 다시 굽지 않고 문을 냄). 서쪽 큰 채 전용(앞벽이 x=cx+D/2, 칸은 z 방향)
function bayOpen(root,w,src,dst){const X=w.cx+w.D/2,zc=i=>w.cz+w.L/2-w.bx*(i+.5),dz=zc(dst)-zc(src),hb=w.bx/2-.1,a=new THREE.Vector3(),inv=new THREE.Matrix4();
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=g.attributes.position,N=g.attributes.normal,p=[],n=[];inv.copy(o.matrixWorld).invert();let hit=0;
  const V=[0,0,0].map(()=>new THREE.Vector3());
  for(let t=0;t<P.count;t+=3){for(let k=0;k<3;k++)V[k].fromBufferAttribute(P,t+k).applyMatrix4(o.matrixWorld);
   const cx=(V[0].x+V[1].x+V[2].x)/3,cy=(V[0].y+V[1].y+V[2].y)/3,cz=(V[0].z+V[1].z+V[2].z)/3,front=Math.abs(cx-X)<.45&&cy>.27&&cy<3.4,at=i=>Math.abs(cz-zc(i))<hb;
   const push=q=>{for(let k=0;k<3;k++){a.copy(V[k]);a.z+=q;a.applyMatrix4(inv);p.push(a.x,a.y,a.z);n.push(N.getX(t+k),N.getY(t+k),N.getZ(t+k));}};
   if(front&&at(dst)){hit=1;continue;}push(0);if(front&&at(src)){hit=1;push(dz);}}
  if(!hit)return;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));o.geometry=G;});}

// 모형 하나에 붙어 있는 네 채 중 사우나채·쉼터채를 새 구역으로 옮김(2026-12-22). 이어진 면 덩어리의 가운데로 어느 채인지 가름
// 이어서 열린 칸 사이의 앞 기둥(x≈앞벽, 높이 <3.4m)을 지움: 칸 0|1 사이 기둥 하나(복도 한가운데라)
function pillarCut(root,w,idx){const X=w.cx+w.D/2,zb=idx.map(i=>w.cz+w.L/2-w.bx*(i+1)),inv=new THREE.Matrix4(),V=[0,0,0].map(()=>new THREE.Vector3());
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=g.attributes.position,N=g.attributes.normal,p=[],n=[];let hit=0;
  for(let t=0;t<P.count;t+=3){for(let k=0;k<3;k++)V[k].fromBufferAttribute(P,t+k).applyMatrix4(o.matrixWorld);
   const cx=(V[0].x+V[1].x+V[2].x)/3,cy=(V[0].y+V[1].y+V[2].y)/3,cz=(V[0].z+V[1].z+V[2].z)/3;
   if(Math.abs(cx-X)<.45&&cy>.27&&cy<3.4&&zb.some(z=>Math.abs(cz-z)<.2)){hit=1;continue;}
   for(let k=0;k<3;k++){p.push(P.getX(t+k),P.getY(t+k),P.getZ(t+k));n.push(N.getX(t+k),N.getY(t+k),N.getZ(t+k));}}
  if(!hit)return;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));o.geometry=G;});}
function wingSplit(root){const a=new THREE.Vector3(),inv=new THREE.Matrix4();
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,n=P.count,W=new Float32Array(n*3),par=new Int32Array(n),seen=new Map();
  const find=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;},join=(i,j)=>{i=find(i);j=find(j);if(i!==j)par[i]=j;};
  for(let i=0;i<n;i++){par[i]=i;a.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);W[i*3]=a.x;W[i*3+1]=a.y;W[i*3+2]=a.z;}
  for(let i=0;i<n;i++){const k=Math.round(W[i*3]*200)+','+Math.round(W[i*3+1]*200)+','+Math.round(W[i*3+2]*200),j=seen.get(k);if(j===undefined)seen.set(k,i);else join(i,j);}
  const I=g.index?g.index.array:null,m=I?I.length:n;for(let t=0;t<m;t+=3){const x=I?I[t]:t,y=I?I[t+1]:t+1,z=I?I[t+2]:t+2;join(x,y);join(y,z);}
  const B=new Map();for(let i=0;i<n;i++){const r=find(i);let b=B.get(r);if(!b)B.set(r,b=[1e9,-1e9,1e9,-1e9]);const x=W[i*3],z=W[i*3+2];if(x<b[0])b[0]=x;if(x>b[1])b[1]=x;if(z<b[2])b[2]=z;if(z>b[3])b[3]=z;}
  B.forEach(b=>{const x=(b[0]+b[1])/2,z=(b[2]+b[3])/2;b.d=x>20?ZMOVE.D:((z<-33.6&&x>-36.8&&!(x<-34.6&&z>-34.9))||(z<-32.6&&x>-30))?ZMOVE.sauna:null;});
  inv.copy(o.matrixWorld).invert();
  for(let i=0;i<n;i++){const d=B.get(find(i)).d;if(!d)continue;a.set(W[i*3]+d[0],W[i*3+1],W[i*3+2]+d[1]).applyMatrix4(inv);P.setXYZ(i,a.x,a.y,a.z);}
  P.needsUpdate=true;g.computeBoundingSphere();g.computeBoundingBox();});}

// ===== 날개채 안 (2026-12-09, 임의 배치) =====
// 서쪽 큰 채 = 탈의실(하나뿐): 마당 쪽 입구(북) → 수건 카운터(2장, 「한 장만 더」 조르기) → 사물함·화장대 → 수건 게이트(남) → 마당(탕)
// 서쪽 작은 채 = 실내탕(열탕·냉탕·샤워 7자리) · 남쪽 채 = 건식 사우나 + 소금방 · 동쪽 채 = 매점·쉼터
// 바닥 높이 CAMPUS.FY(기단 위), 들어가면 그만큼 올라감. 의자·벤치는 전부 SEATS에 있어 「🪑 앉기」로 앉음.
// 모양 수치는 next/tools/nogon_wings.py WINGS와 같아야 함(열린 칸 = 문).
CAMPUS.FY=.25;CAMPUS.saltX=-15; // saltX: 사우나|소금방 경계(옮기면 relayout.js가 고침)
const WING=[ // L 길이, D 깊이, 중심, rz(Blender), 열린 칸
 {k:'change',L:34,D:10,cx:-40,cz:17,rz:Math.PI/2,op:[0,1,2,9]}, // 0 = 북쪽 끝(유리 복도에서 들어옴), 2 = 지름길 게이트 → 마당 탕, 9 = 안쪽 게이트 → 실내탕 쪽
 {k:'bath',L:34,D:8.8,cx:-39.4,cz:-17,rz:Math.PI/2,op:[5]},
 {k:'sauna',L:40,D:8.8,cx:-15,cz:-39.4,rz:0,op:[3,8]},
 {k:'snack',L:34,D:8.8,cx:39.4,cz:15,rz:-Math.PI/2,op:[5]},
];
const SEATS=[],SIT={on:null};
{const inv=new THREE.MeshBasicMaterial({visible:false});
 const W2G=(w,lx,ly)=>{const c=Math.cos(w.rz),s=Math.sin(w.rz);return [w.cx+lx*c-ly*s,w.cz-(lx*s+ly*c)];};
 const aabb=(w,x0,x1,y0,y1)=>{const p=[W2G(w,x0,y0),W2G(w,x1,y1)];return [Math.min(p[0][0],p[1][0]),Math.max(p[0][0],p[1][0]),Math.min(p[0][1],p[1][1]),Math.max(p[0][1],p[1][1])];};
 const wallBox=(w,x0,x1,y0,y1,h)=>{const [a,b,c,d]=aabb(w,x0,x1,y0,y1);solid(a,b,0,h,c,d,inv,1,0);};
 WING.forEach(w=>{const n=Math.max(3,Math.round(w.L/3.2)),bx=w.L/n,CH=w.D<10?3:3.8,ZT=CH+.51,L2=w.L/2,D2=w.D/2;
  w.n=n;w.bx=bx;w.ZT=ZT;w.box=aabb(w,-L2,L2,-D2,D2);
  w.zone=aabb(w,-L2+.2,L2-.2,-D2-1.6,D2-.2);           // 걸어 다닐 수 있는 곳(앞 기단 포함)
  w.plinth=aabb(w,-L2-1,L2+1,-D2-1,D2+1);
  w.door=w.op.map(i=>W2G(w,-L2+bx*(i+.5),-D2));
  let a=-L2;w.op.forEach(i=>{const g0=-L2+bx*i+.18,g1=-L2+bx*(i+1)-.18;if(!(w.k==='change'&&i===1))wallBox(w,a,g0,-D2-.12,-D2+.12,ZT);a=g1;}); // 열린 칸이 이어지면 사이 기둥 자리 충돌은 없앰(2026-12-27)wallBox(w,a,L2,-D2-.12,-D2+.12,ZT);
  wallBox(w,-L2,L2,D2-.12,D2+.12,ZT);wallBox(w,-L2-.12,-L2+.12,-D2,D2,ZT);wallBox(w,L2-.12,L2+.12,-D2,D2,ZT);
  const [x0,x1,z0,z1]=w.box;const c=solid(x0,x1,ZT-.05,ZT+.05,z0,z1,inv,1);  // 카메라가 지붕 위로 안 나가게
  // 천장(나무 서까래 느낌)과 실내등
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),lam(0x8a6a4a));cl.rotation.x=Math.PI/2;cl.position.set((x0+x1)/2,ZT-.06,(z0+z1)/2);scene.add(cl);
  const L=new THREE.PointLight(w.k==='sauna'?0xffa860:0xffe6c0,.9,Math.max(x1-x0,z1-z0)*.8,1.5);L.position.set((x0+x1)/2,ZT-.6,(z0+z1)/2);scene.add(L);});
 CAMPUS.W=Object.fromEntries(WING.map(w=>[w.k,w]));
 // 유리 복도(본채 서쪽 벽 ↔ 탈의실 북쪽 끝 문). 걸어 다닐 수 있음
 CAMPUS.link={k:'link',zone:[BX0-11.4,BX0+T+.1,28.75,32.85],plinth:[BX0-11.4,BX0-.05,28.3,33]};
 // 마당에서 탈의실 앞 기단을 따라 복도로 새지 않게 막음(대나무 울타리 한 칸)
 solid(-35.6,-33.2,0,1.2,27.6,27.9,lam(0x8c7c4c),1,0);}
{const gl=new THREE.MeshLambertMaterial({color:0xbfe3ee,transparent:true,opacity:.32,depthWrite:false}),fr=lam(0x9aa3ab),xx=BX0+T/2,zc=30.8;
 [-1,1].forEach(k=>{const g=new THREE.Group();g.userData.dyn=1;g.rotation.y=Math.PI/2;
  const pane=new THREE.Mesh(new THREE.BoxGeometry(1.56,2.84,.03),gl);pane.position.y=1.45;g.add(pane);
  for(const x of [-.79,.79]){const v=new THREE.Mesh(new THREE.BoxGeometry(.05,2.9,.06),fr);v.position.set(x,1.45,0);g.add(v);}
  for(const y of [.03,2.88]){const h=new THREE.Mesh(new THREE.BoxGeometry(1.62,.06,.06),fr);h.position.set(0,y,0);g.add(h);}
  g.position.set(xx,0,zc+k*.8);scene.add(g);sdoors.push({g,k,open:0,cx:xx,cz:zc,lv:0,ax:'z',c0:zc});});
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.36),signMat('🧺 탈의실 · 유리 복도','#2f9e6e','#fff',600,100,46));sg.position.set(xx+.2,3.4,zc);sg.rotation.y=Math.PI/2;scene.add(sg);}
function campusZone(x,z){for(const w of WING){const b=w.zone;if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return w;}const b=CAMPUS.link.zone;if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return CAMPUS.link;return null;}
// 방금 있던 곳(pos)이 유리 복도이거나 복도와 나란한 북쪽 끝(z>27.6)이면 마당이 아니라 그 구역 안으로 붙잡음.
// (예전엔 한 걸음이 큰 느린 기기에서 유리벽을 넘는 순간 마당 z 27.5로 튕겨 수건 게이트를 건너뛸 수 있었음)
function campusClamp(nx,nz){let w=campusZone(nx,nz);
 if(!w){const p=campusZone(pos.x,pos.z);if(p&&(p===CAMPUS.link||(p.k==='change'&&pos.z>27.6)))w=p;}
 if(w){const b=w.zone;return [Math.max(b[0]+.05,Math.min(b[1]-.05,nx)),Math.max(b[2]+.05,Math.min(b[3]-.05,nz))];}
 return zoneClamp(nx,nz);} // 구역(출발역·숲·폭포·장터) 안에 머물게: zonedef.js
function campusY(x,z){const hy=hallY(x,z);if(hy!==null)return hy;for(const w of WING){const b=w.plinth;if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return CAMPUS.FY;}const b=CAMPUS.link.plinth;if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return .15;return 0;}
// ---- 바닥·도우미 ----
const cFY=CAMPUS.FY;
const cBox=(w,h,d,m,x,y,z,ry)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;scene.add(o);return o;};
const cFloor=(k,m)=>{const [x0,x1,z0,z1]=CAMPUS.W[k].box;const f=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),m);f.rotation.x=-Math.PI/2;f.position.set((x0+x1)/2,cFY+.01,(z0+z1)/2);scene.add(f);};
// 앉는 높이(2026-12-31): 앉은 자세의 엉덩이 밑면은 아바타 원점보다 SITB 위 → 화면의 몸은 (앉는 면 높이 top||y) - SITB 에 놓음. flat=바닥·평상(다리를 앞으로 폄), back=뒤로 당겨 앉음(m)
const SITB=.2;
const seat=(x,z,ry,y,o)=>SEATS.push(Object.assign({x,z,ry:ry||0,y:y===undefined?cFY:y},o));
const cWood=lam(0x9a7656),cWoodL=lam(0xc8a878),cWhite=lam(0xfbf9f3),cMirror=new THREE.MeshBasicMaterial({color:0xd8e6ee}),cDark=lam(0x2a2d31),cTile=lam(0xffffff,{map:tileT});
cFloor('change',maruMat);cFloor('snack',maruMat);cFloor('bath',cTile);
// ---- 탈의실 (서쪽 큰 채: x -45~-35, z 0~34. 문: 북 z≈26.3 입구, 남 z≈4.6 게이트) ----
{// 사물함: 뒷벽 두 줄 + 가운데 섬
 const lockT=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#b98a5a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){g.strokeStyle='#6a4426';g.lineWidth=3;g.strokeRect(4,y+4,w-8,58);g.fillStyle='#e9cf8a';g.fillRect(w-26,y+26,10,10);g.fillStyle='#3a2a1a';g.font='bold 16px sans-serif';g.fillText(String(100+(y/64|0)+Math.floor(Math.random()*90)),12,y+24);}},[1,1]);
 const lockM=lam(0xffffff,{map:lockT});
 for(let z=9;z<=31;z+=1.1){solid(-44.85,-44.25,cFY,cFY+1.9,z-.54,z+.54,lockM,1,0);}
 for(const z of [14,15.1,16.2,17.3,18.4,19.5]){solid(-40.6,-39.4,cFY,cFY+1.6,z-.54,z+.54,lockM,1,0);}
 for(const x of [-42.2,-37.8]){const bn=solid(x-.22,x+.22,cFY,cFY+.42,13.6,19.9,cWood,1,0);bn.userData.dyn=1;OLDF.bench=OLDF.bench||[];OLDF.bench.push({old:[bn],x,z0:13.6,z1:19.9,y:cFY,ry:Math.PI/2});for(let z=14.2;z<=19.4;z+=1.3)seat(x,z,x<-40?Math.PI/2:-Math.PI/2,cFY,{top:cFY+.42});}
 // 화장대(북쪽 끝벽): 거울·드라이기·스킨로션·빗
 solid(-44.6,-38,cFY,cFY+.85,32.9,33.7,cWhite,1,0);
 const mir=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.1),cMirror);mir.position.set(-41.3,cFY+1.65,33.68);mir.rotation.y=Math.PI;scene.add(mir);
 for(let k=0;k<4;k++){const x=-43.8+k*1.6;
  const dr=cBox(.12,.22,.12,lam(0xe9ecef),x+.35,cFY+.96,33.2);const no=cBox(.08,.08,.2,lam(0xe9ecef),x+.35,cFY+1.05,33.05);
  cBox(.06,.16,.06,lam(0x9fd8ef),x-.3,cFY+.93,33.35);cBox(.06,.13,.06,lam(0xf29bbd),x-.2,cFY+.92,33.35); // 스킨·로션
  seat(x,32.3,0,cFY,{top:cFY+.445});cBox(.4,.45,.4,lam(0xc0392b),x,cFY+.22,32.3);}
 // 빗 통
 cBox(.16,.18,.16,lam(0x5fb8e6),-38.6,cFY+.94,33.3);for(let k=0;k<4;k++){const c=cBox(.03,.22,.015,cDark,-38.65+k*.035,cFY+1.08,33.3);c.rotation.z=(k-1.5)*.12;}
 const lab=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.3),signMat('화장대 · 드라이기 · 스킨 · 빗','#2a2d31','#ffe6b8',512,70,30));lab.position.set(-41.3,cFY+2.35,33.66);lab.rotation.y=Math.PI;scene.add(lab);
 // 수건 산더미는 towels.js
 // 수건 카운터(입구 안쪽)
 solid(-37.4,-35.8,cFY,cFY+1.05,28.6,29.5,cWood,1,0);for(let k=0;k<3;k++)cBox(.5,.1,.36,cWhite,-36.6,cFY+1.1+k*.1,29.05);
 const tc=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.3),signMat('수건은 프런트에서','#2f9e6e','#fff',320,70,34));tc.position.set(-36.6,cFY+1.6,29.52);scene.add(tc);
 CAMPUS.counter={x:-36.6,z:30.6};CAMPUS.pile={x:-41.6,z:24.4};}
// ---- 수건 게이트 (지하철 개찰구처럼, 탈의실 남쪽 문 안쪽) ----
// 2026-12-22 다이앤 「탕까지 너무 길다」: 들어오자마자 있는 지름길 게이트(마당 탕)를 새로 내고, 예전 안쪽 게이트(실내탕)는 그대로 둠.
const GATES=[{x:-37.4,z0:24.72,z1:27.82,t:'🧺 수건 게이트 · 마당 탕'},{x:-37.4,z0:3.1,z1:6.2,t:'🧺 수건 게이트 · 실내탕'}],GFLAPS=[];
for(const GATE of GATES)
{const body=lam(0xc9ced4),top=lam(0x2a2d31),fl=new THREE.MeshLambertMaterial({color:0xff6a6a,transparent:true,opacity:.7});
 const zs=[GATE.z0,GATE.z0+1.03,GATE.z0+2.07,GATE.z1];
 zs.forEach(z=>{solid(GATE.x-.7,GATE.x+.7,cFY,cFY+1.0,z-.12,z+.12,body,1,0);cBox(1.42,.04,.26,top,GATE.x,cFY+1.02,z);
  cBox(.16,.08,.02,new THREE.MeshBasicMaterial({color:0x5dff8a}),GATE.x+.5,cFY+1.0,z+.131);});
 for(let i=0;i<3;i++){const zc=(zs[i]+zs[i+1])/2;for(const s of [-1,1]){const g=new THREE.Group();g.position.set(GATE.x,cFY+.65,zc+s*.42);const f=new THREE.Mesh(new THREE.BoxGeometry(.04,.5,.38),fl);f.position.z=-s*.19;g.add(f);g.userData.dyn=1;scene.add(g);GFLAPS.push({g,s,zc,x:GATE.x});}}
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(3,.4),signMat(GATE.t,'#1f2a44','#e9f0ff',640,84,40));sg.position.set(GATE.x,cFY+2.3,GATE.z0-.05);scene.add(sg);
 const sg2=sg.clone();sg2.position.set(GATE.x,cFY+2.3,GATE.z1+.05);sg2.rotation.y=Math.PI;scene.add(sg2);}
// 게이트 옆 칸막이(2026-12-09 점검): 예전엔 게이트 남·북으로 돌아서 문으로 나갈 수 있었음 → 문 앞 칸(x -36.7~-35)을 막아 게이트로만 지나게
{const gl=new THREE.MeshLambertMaterial({color:0xcfe6ee,transparent:true,opacity:.45,depthWrite:false}),fr=lam(0x2a2d31),H=1.5;
 const pane=(x0,x1,z0,z1)=>{solid(x0,x1,cFY,cFY+H,z0,z1,gl,1,0).userData.dyn=1;solid(x0,x1,cFY+H-.04,cFY+H+.02,z0-.02,z1+.02,fr,1);};
 const [A,B]=GATES;
 pane(B.x+.58,B.x+.7,.15,B.z0-.12);           // 안쪽 게이트 남쪽 끝 ~ 남쪽 벽
 pane(B.x+.58,-35.1,B.z1,B.z1+.12);            // 안쪽 게이트 북쪽 끝 ~ 마당 쪽 벽
 pane(A.x+.58,-35.1,A.z0-.12,A.z0);pane(A.x+.58,-35.1,A.z1,A.z1+.12); // 지름길 게이트 양옆
}
// ---- 실내탕 (서쪽 작은 채: x -44~-35, z -34~0. 문 z≈-17) ----
// 2026-12-09 본채 대욕장(남탕·여탕) 탕을 여기로 옮김: 온탕·열탕·냉탕 + 쑥 반신욕탕. 남탕·여탕 구분 없이 하나
const INP=[
 {name:'실내 온탕',temp:'40℃',type:'rect',x:-38.8,z:-27.6,w:4.2,d:6,desc:'한옥 지붕 아래 뜨끈한 온탕',deep:0x2a6f80,shallow:0x8fd0d8},
 {name:'실내 열탕',temp:'43℃',type:'rect',x:-38.8,z:-21.3,w:2.8,d:2.8,desc:'앗 뜨거! 어르신 전용(?)',deep:0x7a4a2a,shallow:0xd0a070},
 {name:'실내 냉탕',temp:'18℃',type:'rect',x:-38.8,z:-11.2,w:3,d:3.6,desc:'온탕 갔다 냉탕, 국룰',deep:0x2f78a8,shallow:0xc8ecff,cold:true},
 {name:'반신욕탕',temp:'38℃',type:'rect',x:-38.8,z:-4.6,w:3,d:3.6,desc:'가슴 아래만 담그고 오래오래',deep:0x5f7a3a,shallow:0xb8d08a},
];
INP.forEach(p=>{pools.push(p);if(!p.cold)for(let i=0;i<10;i++){const [x,z]=randInPool(p);steam.push({s:mkSprite(),p,life:Math.random(),sp:rnd(.08,.16),x,z,drift:rnd(-.3,.3),kind:0});}const m=new THREE.Mesh(new THREE.PlaneGeometry(p.w,p.d),waterMat(p.deep,p.shallow,1));m.rotation.x=-Math.PI/2;m.position.set(p.x,cFY+.05,p.z);scene.add(m); // 바닥판(cFY+.01)보다 위여야 물이 보임
 const rim=lam(0xe9e4da),t=.25,hw=p.w/2,hd=p.d/2;
 cBox(p.w+2*t,.3,t,rim,p.x,cFY+.0,p.z-hd-t/2);cBox(p.w+2*t,.3,t,rim,p.x,cFY+.0,p.z+hd+t/2);cBox(t,.3,p.d,rim,p.x-hw-t/2,cFY,p.z);cBox(t,.3,p.d,rim,p.x+hw+t/2,cFY,p.z);
 const s=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.32),signMat(`${p.name} ${p.temp}`,'#1f2a44','#ffe6b8',380,76,34));s.position.set(p.x+hw+.3,cFY+1.6,p.z);s.rotation.y=Math.PI/2;scene.add(s);});
// 샤워 7자리는 shower.js
// ---- 남쪽 채: 건식 사우나(서) + 소금방(동). x -35~5, z -44~-35 ----
{solid(-15.15,-14.85,cFY,CAMPUS.W.sauna.ZT,-43.8,-35.4,cWood,1,0);
 // 사우나: 2단 나무 의자(뒷벽 쪽) + 난로
 const sw=lam(0xc8a06a);cFloor('sauna',lam(0xa67c52));
 solid(-34.6,-15.3,cFY,cFY+.45,-43.7,-42.6,sw,1,0);solid(-34.6,-15.3,cFY+.45,cFY+.9,-43.7,-43.1,sw,1,0);
 for(let x=-33.6;x<=-16.4;x+=1.4){seat(x,-42.25,0,cFY,{top:cFY+.45,back:.3});}
 solid(-21,-19.4,cFY,cFY+.8,-37.2,-36.2,lam(0x3a3d42),1,0);for(let i=0;i<14;i++){const r=cBox(.18,.14,.18,lam(0x6d6761),-20.2+(Math.random()-.5),cFY+.88,-36.7+(Math.random()-.5)*.6,Math.random()*3);}
 const glow=new THREE.PointLight(0xff7a30,.8,8,2);glow.position.set(-20.2,cFY+1.2,-36.7);scene.add(glow);
 const s1=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.36),signMat('건식 사우나 90℃','#6a2a14','#ffe0b0',420,84,40));s1.position.set(-23.33,CAMPUS.W.sauna.ZT-.5,-35.2);scene.add(s1);
 // 소금방: 분홍 소금 벽돌 벽 + 평상
 const saltT=canvasTex(256,128,(g,w,h)=>{for(let y=0;y<h;y+=32)for(let x=-(y/32%2)*32;x<w;x+=64){const v=Math.random()*30|0;g.fillStyle=`rgb(${235-v},${170-v},${160-v})`;g.fillRect(x+2,y+2,60,28);}},[8,1]);
 const saltM=lam(0xffffff,{map:saltT,emissive:0x3a1a14});
 cBox(19.4,2.8,.1,saltM,-5.2,cFY+1.4,-43.6);
 const sf=new THREE.Mesh(new THREE.PlaneGeometry(19.6,8.4),lam(0xf4d8d0));sf.rotation.x=-Math.PI/2;sf.position.set(-5.2,cFY+.02,-39.6);scene.add(sf);
 for(const x of [-11,-5,1]){pys(x-1.3,x+1.3,cFY,.35,-42.8,-40.6,cWoodL);seat(x-.6,-41.7,0,cFY+.35,{flat:1});seat(x+.6,-41.7,0,cFY+.35,{flat:1});}
 const sl=new THREE.PointLight(0xff9a90,.7,14,1.6);sl.position.set(-5,cFY+2.4,-40);scene.add(sl);
 const s2=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.36),signMat('소금방','#8a3a4a','#fff0f0',320,84,44));s2.position.set(-6.67,CAMPUS.W.sauna.ZT-.5,-35.2);scene.add(s2);}
// ---- 동쪽 채: 매점·쉼터. x 35~44, z -2~32 ----
{solid(40,43.6,cFY,cFY+1.05,29.6,31.4,cWood,1,0);
 const fr=cBox(1.2,2,.7,lam(0xe9ecef,{emissive:0x202830}),42.9,cFY+1,26.8);
 const fg=new THREE.Mesh(new THREE.PlaneGeometry(1,1.7),new THREE.MeshBasicMaterial({color:0xbfe8ff}));fg.position.set(42.25,cFY+1.05,26.8);fg.rotation.y=-Math.PI/2;scene.add(fg);
 const mb=new THREE.Mesh(new THREE.PlaneGeometry(3,.9),signMat('💃 울랄라! 스낵바 · 쉼터점','#ffd23a','#d0201a',900,240,62));mb.position.set(41.8,cFY+2.3,31.6);mb.rotation.y=Math.PI;scene.add(mb);
 for(const z of [3,8,20,25]){solid(38.6,40.6,cFY,cFY+.35,z-.6,z+.6,lam(0x6a4426),1,0);
  for(const [dx,ry] of [[-1.35,Math.PI/2],[1.35,-Math.PI/2]]){cBox(.7,.1,.7,lam(0xc0392b),39.6+dx,cFY+.05,z);seat(39.6+dx,z,ry,cFY,{top:cFY+.1,flat:1});}}
 for(const z of [13.5]){pys(37,43,cFY,.4,z-1.2,z+1.2,cWoodL);for(const x of [38,40,42])seat(x,z,-Math.PI/2,cFY+.4,{flat:1});}}
// ---- 앉기 ----
// 매 프레임 마지막(카메라 앞)에 앉은 몸의 높이·다리를 맞춤: 의자·벤치·평상(SIT) · 식당 식사 · 안마의자
function sitFix(){const s=SIT.on||(DINE.st==='eat'?DINE.seat:null);
 if(s){const b=s.back||0;me.g.position.set(s.x-Math.sin(s.ry)*b,(s.top===undefined?s.y:s.top)-SITB,s.z-Math.cos(s.ry)*b);}
 else if(MASS.on){const c=MASS.ch;me.g.position.y=UH+c.top-SITB+Math.sin(TT*(c.k==='zero'?6:24))*.012;me.body.position.y=me.nx?-NX_HD:0;}
  // 전동차 긴 의자(윗면 .805)·직접 모는 칸의 운전석(.945)은 파묻히던 것
 if(TRAIN.ride&&/^(shut|go|open)$/.test(TRAIN.ride.ph))me.g.position.y=.805-SITB;
 if(MC.on&&MC.on.ph==='go')me.g.position.y=.945-SITB;
 const flat=s?s.flat:MASS.on&&MASS.ch.k==='cera';
 if(flat&&me.nx){me.legs.forEach(l=>l.rotation.x=-Math.PI/2);me.nx.shins.forEach(k=>k.rotation.x=0);}}
{const b=document.createElement('button');b.className='btn hi ctx';b.id='sitBtn';b.textContent='🪑 앉기';$('peelBtn').after(b);
 b.onclick=()=>{if(SIT.on){SIT.on=null;b.textContent='🪑 앉기';return;}const s=campusSeat();if(!s)return;SIT.on=s;pos.x=s.x;pos.z=s.z;faceYaw=s.ry;b.textContent='🧍 일어나기';};
 const w=document.createElement('button');w.className='btn hi ctx';w.id='wipeBtn';w.textContent='🧺 수건으로 닦기';b.after(w);
 w.onclick=()=>{if(!CAMPUS.wet)return;CAMPUS.wet=0;CAMPUS.wipe=1.2;wipeSnd();popText(CAMPUS.towels>0?'뽀송뽀송~ 수건으로 물기를 닦았어요':'수건이 없어서 손으로 털었어요…');};
 const m=document.createElement('button');m.className='btn hi ctx';m.id='moreBtn';m.textContent='🙏 수건 한 장만 더';w.after(m);
 m.onclick=()=>frontBeg();}
CAMPUS.towels=0;CAMPUS.beg=0;CAMPUS.wet=0;CAMPUS.wipe=0;CAMPUS.pileSeen=false;
function campusSeat(){let best=null,bd=1.9;for(const s of SEATS){if((s.lv||0)!==level)continue;if(s.occ)continue;const d=Math.hypot(pos.x-s.x,pos.z-s.z);if(d>=bd)continue;if(guests.some(g=>g.a.g.visible&&Math.hypot(g.a.g.position.x-s.x,g.a.g.position.z-s.z)<.35))continue;bd=d;best=s;}return best;}
let cPrevZone=null,cPrevPool=null,cGateX=null;
function campusFrame(dt){
 const z=level===0?campusZone(pos.x,pos.z):null;
 if(SIT.on){pos.x=SIT.on.x;pos.z=SIT.on.z;pos.y=SIT.on.y;me.soak=true;}
 $('sitBtn').classList.toggle('show',!!SIT.on||(!!campusSeat()&&!cur&&!lying));
 // 수건은 로비 프런트에서 지배인 심에게 직접 받음. 받아야 유리 복도 문이 열림: front.js
 if(z&&z.k==='change'&&!CAMPUS.pileSeen&&CAMPUS.beg>=4&&Math.hypot(pos.x-CAMPUS.pile.x,pos.z-CAMPUS.pile.z)<4){CAMPUS.pileSeen=true;showNotice('……수건이 산더미처럼 쌓여 있다.',3200);}
 // 수건 게이트: 탈의실 쪽(서) ↔ 탕 쪽(동)으로 지나가면 옷이 바뀜
 const GATE=GATES.find(G=>level===0&&pos.z>G.z0-2&&pos.z<G.z1+2&&Math.abs(pos.x-G.x)<3);
 if(!GATE)cGateX=null;
 else if(pos.z>GATE.z0&&pos.z<GATE.z1&&Math.abs(pos.x-GATE.x)<1.2){const side=pos.x>GATE.x?1:-1;
  if(cGateX!==null&&side!==cGateX){gateSnd();if(side>0&&me.outfit!=='towel'){setOutfit(me,'towel');popText('🧺 수건 차림으로 갈아입었어요');}else if(side<0&&me.outfit==='towel'){setOutfit(me,'clothes');popText('👕 내 옷으로 갈아입었어요');}if(typeof updDress==='function')updDress();}
  cGateX=side;}
 for(const f of GFLAPS){const near=level===0&&Math.abs(pos.x-f.x)<1.4&&Math.abs(pos.z-f.zc)<.5;f.g.rotation.y+=((near?f.s*1.5:0)-f.g.rotation.y)*Math.min(1,dt*8);}
 // 탕에서 나오면 젖음 → 수건으로 닦기
 if(cPrevPool&&!cur){CAMPUS.wet=1;}cPrevPool=cur;
 if(CAMPUS.wipe>0){CAMPUS.wipe-=dt;me.arms[1].rotation.x=-2+Math.sin(CAMPUS.wipe*18)*.5;}
 $('wipeBtn').classList.toggle('show',!!CAMPUS.wet&&!cur);
 if(z&&z.k==='sauna'&&pos.x<CAMPUS.saltX){CAMPUS.hissT=(CAMPUS.hissT||0)-dt;if(CAMPUS.hissT<=0){saunaHiss();CAMPUS.hissT=20;}}else CAMPUS.hissT=0;
 campusNight();
 if(z!==cPrevZone){if(z){const N={link:'유리 복도',change:'탈의실',bath:'실내탕',sauna:pos.x<CAMPUS.saltX?'건식 사우나':'소금방',snack:'울랄라! 스낵바 · 쉼터'};popText(`🏯 ${N[z.k]}`);}cPrevZone=z;}
}

// ===== 날개채 밤·손님 (2026-12-09) =====
// 밤(nightF)엔 마당 쪽 창호지 칸에 따뜻한 빛, 처마 밑 등 3개씩. 안에는 가상 손님(수건·찜질복)을 앉혀 둠.
const CNIGHT={paper:new THREE.MeshBasicMaterial({color:0xffd89a,transparent:true,opacity:0,depthWrite:false}),lamps:[]};
{const lg=new THREE.SphereGeometry(.12,10,8);
 WING.forEach(w=>{const c=Math.cos(w.rz),s=Math.sin(w.rz),G=(lx,ly)=>[w.cx+lx*c-ly*s,w.cz-(lx*s+ly*c)],ry=w.rz;
  for(let i=0;i<w.n;i++){if(w.op.includes(i))continue;const [x,z]=G(-w.L/2+w.bx*(i+.5),-w.D/2-.13);
   const m=new THREE.Mesh(new THREE.PlaneGeometry(w.bx-.5,2.3),CNIGHT.paper);m.position.set(x,CAMPUS.FY+.26+.6+1.15,z);m.rotation.y=ry+Math.PI;m.userData.dyn=1;scene.add(m);}
  for(const f of [-.33,0,.33]){const [x,z]=G(w.L*f,-w.D/2-.7);const l=new THREE.Mesh(lg,lampMat);l.position.set(x,w.ZT-.35,z);l.visible=false;l.userData.dyn=1;scene.add(l);CNIGHT.lamps.push(l);}});}
function campusNight(){const nf=nightF;CNIGHT.paper.opacity=nf*.55;const on=nf>.4;if(CNIGHT.on!==on){CNIGHT.on=on;CNIGHT.lamps.forEach(l=>l.visible=on);}}
// 가상 손님: 실내탕 샤워 2, 사우나 3, 소금방 2, 매점 2, 탈의실 화장대 1
{const F=CAMPUS.FY,sit=()=>{const G=guests[guests.length-1];G.a.legs.forEach(l=>l.rotation.x=-1.45);G.a.arms.forEach(a=>a.rotation.x=-.4);};
 guest(-43.1,F-.03,-29.45,0xffd6a5,'towel','towel',-Math.PI/2);sit();guest(-43.1,F-.03,-23.3,0xcdb4db,'towel',null,-Math.PI/2);sit();
 guest(-30,F+.1,-42.65,0xb7e4c7,'towel','towel',0);sit();guest(-25.8,F+.1,-42.65,0xffd6a5,'towel',null,0);sit();guest(-21.6,F+.1,-42.65,0xcdb4db,'towel','towel',0);sit();
 guest(-5.6,F+.35,-41.7,0xb7e4c7,'jjim','yang',0,'lie');guest(1.6,F,-41.7,0xffd6a5,'jjim','yang',0);sit();guests[guests.length-1].a.legs.forEach(l=>l.rotation.x=-Math.PI/2);
 guest(38.25,F-.25,8,0xcdb4db,'jjim',null,Math.PI/2);sit();guest(40.95,F-.25,20,0xb7e4c7,'jjim','yang',-Math.PI/2);sit();
 guest(-42.2,F+.095,32.3,0xffd6a5,'clothes',null,0);sit();}

// ===== 실내탕 꾸밈 · 온돌 휴게실 · 찻방 (2026-12-09) =====
{// 실내탕(서쪽 작은 채): 앞벽 쪽 낮은 나무 칸막이, 바가지 선반, 수건 바구니, 탕 이용 안내, 따뜻한 등
 const W=lam(0x9a7656);
 var NXBUSH=[];for(const z of [-33,-2.2]){NXBUSH.push([-35.9,cFY,z,solid(-36.4,-35.4,cFY,cFY+1.1,z-.6,z+.6,lam(0x6a8a4a,{flatShading:true}),1,0)]);} // 화분(대나무 대신 낮은 덤불)
 solid(-36.2,-35.6,cFY,cFY+1.3,-31.8,-24.2,W,1,0);for(let k=0;k<7;k++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.16,.12,.14,12),lam(0xf5c542));b.position.set(-35.9,cFY+1.38,-31.4+k*1.05);scene.add(b);} // 바가지 선반
 for(const z of [-14.4,-8]){const bk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.28,.4,14,1,true),lam(0xb08a5a,{side:THREE.DoubleSide}));bk.position.set(-36,cFY+.2,z);scene.add(bk);for(let i=0;i<5;i++)cBox(.42,.1,.3,cWhite,-36+rnd(-.08,.08),cFY+.15+i*.07,z,rnd(0,3));}
 const ru=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.1),signMat('탕 이용 안내 · 샤워 먼저 · 수건은 탕 밖에','#f6efe0','#5a3a1e',640,440,34));ru.position.set(-35.45,cFY+1.9,-19.6);ru.rotation.y=-Math.PI/2;scene.add(ru);
 for(const z of [-28,-16,-5]){const l=new THREE.PointLight(0xffd9a8,.6,9,1.8);l.position.set(-39.5,2.6,z);scene.add(l);}}
{// 본채 뒤 서쪽(x -24~-12, z 52~76): 온돌 휴게실 — 평상·목침·좌식 상
 const pyM=lam(0xc8a878),pillow=lam(0x8a3a2a),tb=lam(0x6a4426);
 for(const [x,z] of [[-21.5,56],[-21.5,62],[-21.5,68],[-15.5,56],[-15.5,62]]){pys(x-1.2,x+1.2,0,.35,z-1.6,z+1.6,pyM);cBox(.5,.14,.22,pillow,x,.42,z-1.2);seat(x-.5,z+.4,0,.35,{flat:1});seat(x+.5,z+.4,0,.35,{flat:1});}
 for(const [x,z] of [[-15.5,69.5]]){solid(x-.7,x+.7,0,.38,z-.5,z+.5,tb,1,0);for(const dx of [-1.1,1.1]){cBox(.6,.08,.6,lam(0xc0392b),x+dx,.04,z);seat(x+dx,z,dx<0?Math.PI/2:-Math.PI/2,0,{y:cFY,top:.08,flat:1});}}
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(2,.42),signMat('온돌 휴게실','#5a3a1e','#ffe6b8',520,110,56));sg.position.set(-18,2.95,52.18);scene.add(sg);
 const l=new THREE.PointLight(0xffc890,.9,16,1.6);l.position.set(-18,3,63);scene.add(l);}
{// 본채 뒤 동쪽(x 12~24, z 52~76): 찻방 — 좌식 상·방석·다기·찻장
 const tb=lam(0x5a3a22),cush=lam(0x2f6e5a),cup=lam(0xf4efe2);
 for(const [x,z] of [[15.5,57],[20.5,57],[15.5,64],[20.5,64],[18,70.5]]){solid(x-.8,x+.8,0,.36,z-.55,z+.55,tb,1,0);
  for(const dz of [-1,1]){cBox(.6,.08,.6,cush,x,.04,z+dz);seat(x,z+dz,dz<0?0:Math.PI,cFY,{top:.08,flat:1});}
  const pot=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),lam(0x8a5a3a));pot.position.set(x,.44,z);scene.add(pot);for(const dx of [-.3,.3]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.04,.035,.06,10),cup);c.position.set(x+dx,.39,z);scene.add(c);}}
 solid(23.1,23.7,0,1.9,55,73,lam(0x7a5236),1,0); // 찻장
 for(let i=0;i<24;i++){const j=new THREE.Mesh(new THREE.CylinderGeometry(.08,.07,.18,8),lam([0x2f6e5a,0xc9b48e,0x8a3a2a,0xf4efe2][i%4]));j.position.set(23.05,.5+(i%3)*.55,55.6+(i/3|0)*2.2);scene.add(j);}
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.42),signMat('찻방 🍵','#2f4a3a','#e9f0d8',440,110,56));sg.position.set(18,2.95,52.18);scene.add(sg);
 const l=new THREE.PointLight(0xffe2b8,.8,16,1.6);l.position.set(18,3,63);scene.add(l);}
