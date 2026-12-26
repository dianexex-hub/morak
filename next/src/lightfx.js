// ===== 🌑 빛·그림자 시험 (2026-12-26, 로비·식당만) =====
// 실시간 그림자 없이 그림 몇 장으로 입체감을 냄(그리기 2번 추가): ① 가구 밑 접촉 그림자·벽 구석 어두움 ② 등 둘레 빛무리·식탁 위 따뜻한 빛 웅덩이 ③ 실내 불빛 색을 살짝 더 따뜻하게.
// 밝기를 올리지 않음(그림자는 어둡게만, 빛무리는 밤에 더 보이고 낮엔 거의 안 보임). 주소에 &nofx 를 붙이면 끔(비교용).
if(!NX.old&&!/nofx/.test(location.search+location.hash)){
 // 그림 한 장에 두 무늬: 왼쪽 = 둥근 접촉 그림자, 오른쪽 = 벽 쪽이 진한 띠
 const fxTex=canvasTex(256,128,g=>{
  let gr=g.createRadialGradient(64,64,6,64,64,62);gr.addColorStop(0,'rgba(26,14,6,.78)');gr.addColorStop(.55,'rgba(26,14,6,.42)');gr.addColorStop(1,'rgba(30,18,8,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  gr=g.createLinearGradient(128,0,256,0);gr.addColorStop(0,'rgba(26,14,6,.72)');gr.addColorStop(.4,'rgba(26,14,6,.30)');gr.addColorStop(1,'rgba(30,18,8,0)');g.fillStyle=gr;g.fillRect(128,0,128,128);});
 fxTex.generateMipmaps=false;fxTex.minFilter=THREE.LinearFilter;fxTex.needsUpdate=true; // 두 무늬가 이웃해서 가장자리가 번지지 않게
 const glowTx=canvasTex(128,128,g=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.45)');gr.addColorStop(.6,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);});
 const P=[],U=[],I=[];
 // 바닥에 눕힌 네모: 가운데(cx,cz), 반폭 hw(로컬 x)·hd(로컬 z), 회전 ry, 그림 칸 u0~u1
 function quad(cx,cz,hw,hd,ry,u0,u1,y,flipU){const c=Math.cos(ry),s=Math.sin(ry),b=P.length/3;
  [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]].forEach(([a,d,uu,vv])=>{const lx=a*hw,lz=d*hd;P.push(cx+lx*c+lz*s,y,cz-lx*s+lz*c);U.push(u0+(u1-u0)*(flipU?1-uu:uu),vv);});
  I.push(b,b+2,b+1,b,b+3,b+2);}
 const blob=(x,z,w,d,ry)=>quad(x,z,w/2,d/2,ry||0,.01,.49,.025);
 // 벽 구석 띠: 벽에서 안쪽으로 폭 wd (그림의 진한 쪽이 벽)
 const edge=(x0,z0,x1,z1,nx,nz,wd)=>{const len=Math.hypot(x1-x0,z1-z0),mx=(x0+x1)/2+nx*wd/2,mz=(z0+z1)/2+nz*wd/2;
  // 로컬 x = 벽에서 안쪽(법선) 방향, 로컬 z = 벽을 따라
  quad(mx,mz,wd/2,len/2,Math.atan2(-nz,nx),.51,.99,.022);};
 // 로비(x ±12, z 28~52): 양옆·뒷벽 구석
 edge(-11.85,28.2,-11.85,51.8,1,0,1.9);edge(11.85,28.2,11.85,51.8,-1,0,1.9);edge(-11.85,51.85,11.85,51.85,0,-1,1.7);
 // 식당(x ±12, z 52~?): 양옆·뒷벽
 const DZ1=(typeof DINE_Z1==='number')?DINE_Z1:76.3;
 edge(-11.85,52.2,-11.85,DZ1,1,0,1.9);edge(11.85,52.2,11.85,DZ1,-1,0,1.9);edge(-11.85,DZ1-.1,11.85,DZ1-.1,0,-1,1.7);
 // 로비 물확·검은 낮은 탁자·화분(로비 6개·식당 4개) 밑
 blob(0,43.6,3.3,3.3);blob(0,47.4,2.7,1.9);
 [[-11,50.8],[11,50.8],[-11,47.4],[11,44.9],[-3.2,28.9],[3.2,28.9],[-11,53.2],[11,53.2],[-11,74.6],[11,74.6]].forEach(([x,z])=>blob(x,z,1.2,1.2));
 // 가구 밑
 OLDF.sofa.forEach(f=>{if(f.y0)return;blob(f.x,f.z+0,f.w*.62,1.7,f.ry+Math.PI/2);});
 OLDF.table.forEach(f=>blob(f.x,f.z,2.4,1.7,0));
 OLDF.chair.forEach(f=>blob(f.x,f.z,.8,.8,0));
 for(const x of [-7,0,7])for(const z of [57.5,64])blob(x,z,2.6,1.9,0);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const sh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:fxTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 sh.renderOrder=2;sh.userData.dyn=1;sh.frustumCulled=false;scene.add(sh);
 // 불빛 둘레 빛무리(더하기 섞기): 한지 등 5개의 빌보드 + 바닥 웅덩이, 식탁 위 웅덩이. 낮엔 아주 약하게, 밤엔 또렷하게.
 const glowM=new THREE.SpriteMaterial({map:glowTx,color:0xffc680,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.3});
 const poolM=new THREE.MeshBasicMaterial({map:glowTx,color:0xffb868,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 [[-6,33.5,5.05],[-3,36.5,5.65],[0,34,4.75],[3,36.5,5.45],[6,33.5,5.15]].forEach(([x,z,y])=>{
  const sp=new THREE.Sprite(glowM);sp.position.set(x,y,z);sp.scale.set(5,5,1);if(!glowM.userData.o)glowM.userData.o=sp;sp.userData.dyn=1;scene.add(sp);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(5.5,5.5),poolM);pl.rotation.x=-Math.PI/2;pl.position.set(x,.03,z);pl.userData.dyn=1;pl.renderOrder=3;scene.add(pl);});
 for(const x of [-7,0,7])for(const z of [57.5,64]){const pl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.0),poolM);pl.rotation.x=-Math.PI/2;pl.position.set(x,.815,z);pl.userData.dyn=1;pl.renderOrder=3;scene.add(pl);}
 // 캐릭터 발밑: 작은 그림자를 몸 그룹에 달아 따라다니게(공유 도형·재질)
 const fg=new THREE.PlaneGeometry(1,1);fg.rotateX(-Math.PI/2);const ft=fxTex.clone();ft.repeat.set(.48,1);ft.offset.set(.01,0);ft.needsUpdate=true;
 const fm=new THREE.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 function footShadow(a){if(!a||!a.g||a.g.userData.fsh)return;const m=new THREE.Mesh(fg,fm);m.scale.set(.95,1,.95);m.position.y=.035;m.userData.dyn=1;m.renderOrder=2;a.g.add(m);a.g.userData.fsh=m;}
 footShadow(me);try{footShadow(MGR.a);}catch(e){}try{footShadow(STAFF2.a);}catch(e){}try{DINERS.forEach(d=>footShadow(d.a));}catch(e){}
 const _ba=buildAvatar;buildAvatar=function(){const a=_ba.apply(this,arguments);footShadow(a);return a;};
 // 밤일수록 진하게(밝아지는 양은 작게)
 glowM.userData.o.onBeforeRender=()=>{const n=(typeof nightF==='number')?nightF:0;glowM.opacity=.10+.5*n;poolM.opacity=.07+.26*n;};
 // 색감: 실내 불빛을 살짝 더 깊은 호박색으로(밝기는 같게)
 if(typeof in1!=='undefined')in1.forEach(l=>l.color.setHex(0xffd9a8));
 NX.loaded.push('lightfx');
}
