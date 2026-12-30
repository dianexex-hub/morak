// ===== 노곤: 출발역 마당 소품 · 바닥 가장자리 디테일 호출 (2026-12-30) =====
{const OUT=['노천탕','폭포탕','히노키탕','탄산탕','귤탕','슬라이드탕','바나나우유탕','쑥탕','얼음 냉탕','폭포 전망탕','연못 온탕'];
 const rims=pools.filter(p=>OUT.includes(p.name)&&p.type);
 nxGroundDetail({edges:NXPAVE,rims});}

// ===== 출발역 마당 소품 (2026-12-30 다이앤 「마당이 넓은데 비어 보여요」): 자판기 코너 · 화단 쉼터 · 파라솔 탁자 =====
// 마당 가운데(걸어 다니는 길)는 비우고 동쪽·가운데 아래쪽에 모아 둠. 의자·벤치는 전부 앉을 수 있음(SEATS). 부딪힘은 boxes·circles.
// 자판기 앞면은 캔버스 그림(밤에도 읽히게 살짝 발광), 화분·덤불은 nx-load.js가 Blender 모형(nature.glb plant·bush)으로 바꿔 끼움.
if(!NX.old){
 const wood=lam(0x6b4a2a),bodyM=lam(0xdad6cc),darkM=lam(0x3a3a3e),soilM=lam(0x4a3524);
 const vmTex=(kind)=>canvasTex(256,512,(g,w,h)=>{
  const bg=kind?'#2d6b88':'#d0642a';g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,0,w,70);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText(kind?'시원한 물':'귤 주스',w/2,48);
  g.fillStyle='#14202a';g.fillRect(16,84,w-32,290);
  const cols=kind?['#4aa3d8','#e8f4fb','#7fd0a0','#f2cf55']:['#f08a1f','#f6d9a0','#d9d2c3','#b8452c'];
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=26+c*54,y=94+r*70;g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x-3,y+58,50,4);g.fillStyle=cols[(r+c*3)%4];g.fillRect(x,y,34,58);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x+4,y+6,7,46);g.fillStyle='#fff';g.fillRect(x,y+22,34,12);}
  g.fillStyle='#e9e6df';g.fillRect(16,386,w-32,24);g.fillStyle='#555';g.font='bold 18px sans-serif';g.fillText('￦ 500   ￦ 1,000',w/2,404);
  g.fillStyle='#0c0c10';g.fillRect(58,428,w-116,64);g.fillStyle='#2a2a30';g.fillRect(64,434,w-128,52);});
 const vmMats=[0,1].map(k=>{const t=vmTex(k);return lam(0xffffff,{map:t,emissive:0x77706a,emissiveMap:t});});
 const vm=(x,z,k)=>{ // 자판기: 가로 1.0·높이 1.9·깊이 .8, 앞(+z)을 보게
  solid(x-.5,x+.5,0,1.9,z-.4,z+.4,bodyM,0,0);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(.92,1.82),vmMats[k]);f.position.set(x,.96,z+.404);scene.add(f);
  solid(x-.5,x+.5,1.9,1.96,z-.42,z+.42,darkM,0,0);};
 const bin=(x,z,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.26,.9,10),lam(c));m.position.set(x,.45,z);scene.add(m);const l=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.06,10),darkM);l.position.set(x,.93,z);scene.add(l);circles.push({x,z,r:.34,lv:0});};
 const plant=(x,z)=>{const pot=solid(x-.28,x+.28,0,.5,z-.28,z+.28,lam(0xc2b196),0,0),ball=new THREE.Mesh(new THREE.IcosahedronGeometry(.4,0),lam(0x3f6b3a,{flatShading:true}));ball.position.set(x,.85,z);scene.add(ball);NXPLANTS.push([x,z,0,[pot,ball]]);circles.push({x,z,r:.34,lv:0});};
 const bench=(x,z,ry)=>{const bn=solid(x-1.5,x+1.5,0,.42,z-.25,z+.25,wood,0,0);bn.userData.dyn=1;(OLDF.bench=OLDF.bench||[]).push({old:[bn],alongX:1,x0:x-1.5,x1:x+1.5,z,y:0,ry});for(const d of [-.9,0,.9])seat(x+d,z,ry+Math.PI,.42);};
 // ① 자판기 코너(동쪽): 자판기 둘 + 분리수거통 둘 + 화분 + 마주 보는 벤치
 vm(20.5,11.6,0);vm(21.7,11.6,1);bin(23.2,11.7,0x3b6a8c);bin(23.9,11.7,0x4f8a4c);plant(19.4,11.9);plant(25.1,11.9);bench(21.6,14.6,0);
 // ② 화단 쉼터(가운데 아래): 긴 화단(덤불 셋)과 등을 맞댄 벤치 둘
 {const px=2.5,pz=9.5,pm=solid(px-2.6,px+2.6,0,.45,pz-.55,pz+.55,lam(0x7a5a38),0,0);solid(px-2.5,px+2.5,.42,.5,pz-.47,pz+.47,soilM,0,0);
  for(const dx of [-1.7,0,1.7]){const sh=solid(px+dx-.55,px+dx+.55,.5,1.3,pz-.4,pz+.4,lam(0x4c7a3e,{flatShading:true}),0,0);sh.userData.dyn=1;NXBUSH.push([px+dx,.46,pz,sh]);}
  bench(px,pz-1.35,Math.PI);bench(px,pz+1.35,0);}
 // ③ 파라솔 탁자 둘(귤색·남색 줄무늬): 둥근 탁자 + 의자 셋
 const stripe=(a,b)=>canvasTex(128,16,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?a:b;g.fillRect(i*16,0,16,h);}});
 const sunset=(x,z,a,b)=>{const t=stripe(a,b);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,2.3,6),lam(0x8a7a66));pole.position.set(x,1.15,z);scene.add(pole);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(1.7,.55,8,1,true),lam(0xffffff,{map:t,side:THREE.DoubleSide}));roof.position.set(x,2.3,z);scene.add(roof);
  const tb=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.06,12),lam(0xf0e6d2));tb.position.set(x,.74,z);scene.add(tb);
  const leg=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,.72,6),darkM);leg.position.set(x,.36,z);scene.add(leg);
  circles.push({x,z,r:.62,lv:0});
  for(let k=0;k<3;k++){const an=k*2.094+.5,sx=x+Math.cos(an)*.95,sz=z+Math.sin(an)*.95;
   const st=new THREE.Mesh(new THREE.CylinderGeometry(.24,.2,.44,10),lam(k%2?0xb7633a:0xc98a4e));st.position.set(sx,.22,sz);scene.add(st);
   seat(sx,sz,Math.atan2(x-sx,z-sz),.46,{top:.44});circles.push({x:sx,z:sz,r:.25,lv:0});}};
 sunset(12,5,'#e0792a','#f5e8d0');sunset(-8,6.5,'#2c4d73','#f5e8d0');
}
