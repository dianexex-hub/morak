// ===== 노곤 캠퍼스: 본채(통유리) + 한옥 날개채 3채 (2026-12-09) =====
// 배치도 보드대로: 본채(예전 건물 자리, z 28~76) · 서쪽 큰 채 + 그 아래 작은 채 · 남쪽 긴 채(작은 채에 붙음) · 동쪽 채(본채 쪽)
// → 남동 모서리가 빈 ㅁ자로 마당(노천탕)을 감쌈. 한옥 정면(창호·툇마루·돌계단)은 모두 마당 쪽.
// 날개채 모형: next/assets/wings.glb (next/tools/nogon_wings.py, 게임 좌표 그대로). 지금은 바깥 모습만(안으로는 아직 못 들어감).
// 본채와 날개채는 유리 복도로 이어짐. 울타리는 빈 남동 모서리에만 남김(pools.js).
const CAMPUS={wings:null};
// ---- 본채 통유리: 세로 멀리언 + 층 띠 (벽 자체 색은 building.js glassWallM) ----
{const fr=lam(0x2a2d31),pts=[];
 const run=(ax,fix,a0,a1,out,gaps)=>{for(let u=a0+.8;u<a1-.4;u+=1.6){if((gaps||[]).some(([g0,g1])=>u>g0-.1&&u<g1+.1))continue;pts.push(ax==='x'?[u,fix+out]:[fix+out,u]);}};
 run('x',BZ0,BX0,BX1,-.06,[[-18.8,-17.2],[-1.6,1.6],[17.2,18.8]]);run('x',BZ1,BX0,BX1,.06);run('z',BX0,BZ0,BZ1,-.06);run('z',BX1,BZ0,BZ1,.06);
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,H2,.09),fr,pts.length),dm=new THREE.Object3D();
 pts.forEach((p,i)=>{dm.position.set(p[0],H2/2,p[1]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});im.userData.dyn=1;scene.add(im);
 const band=lam(0xe9e6df);for(const y of [UH,H2-.1]){
  solid(BX0-.12,BX1+.12,y-.12,y+.12,BZ0-.12,BZ0+.02,band);solid(BX0-.12,BX1+.12,y-.12,y+.12,BZ1-.02,BZ1+.12,band);
  solid(BX0-.12,BX0+.02,y-.12,y+.12,BZ0,BZ1,band);solid(BX1-.02,BX1+.12,y-.12,y+.12,BZ0,BZ1,band);}}
// ---- 유리 복도: 본채 ↔ 서쪽 큰 채 · 동쪽 채 (마당 밖이라 보기만) ----
{const gl=new THREE.MeshLambertMaterial({color:0xbfe0ea,transparent:true,opacity:.35,depthWrite:false}),fr=lam(0x2a2d31),sl=lam(0xe9e6df);
 const link=(x0,x1,z0,z1)=>{solid(x0,x1,0,.15,z0,z1,sl);solid(x0,x1,3.4,3.7,z0,z1,sl);
  for(const z of [z0,z1]){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,3.25,.04),gl);m.position.set((x0+x1)/2,1.78,z);m.userData.dyn=1;scene.add(m);
   for(let x=x0;x<=x1+.01;x+=(x1-x0)/6)solid(x-.05,x+.05,.15,3.4,z-.05,z+.05,fr);}};
 link(-35.2,BX0,28.3,33);link(BX1,35.2,28.3,31.8);}
// ---- 한옥 날개채 모형 ----
if(THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/wings.glb',gl=>{
 gl.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;
  o.material=new THREE.MeshLambertMaterial({color:m.color.clone().convertLinearToSRGB(),side:THREE.DoubleSide});o.userData.dyn=1;});
 scene.add(gl.scene);CAMPUS.wings=gl.scene;
},undefined,e=>console.warn('날개채 모형 불러오기 실패',e));
