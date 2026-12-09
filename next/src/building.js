// ================= building (v4.0 NOGON: 48×48m, 1층 로비·탈의실·목욕탕·식당 / 2층 갤러리·방들) =================
// 땅 위 건물: x -24~24, z 28~76. 앞쪽 절반(z 28~52)은 지하 찜질방 바로 위. 엘리베이터는 지하·1층·2층 모두 (0,44).
// 1층: 로비(x -12~12, z 28~52; 앞쪽 z<40은 2층까지 뚫린 높은 천장), 남탕 탈의실(서쪽), 여탕 탈의실(동쪽),
//      뒤쪽 z 52~76: 남탕 목욕탕 · 노곤 식당 · 여탕 목욕탕.
// 2층(바닥 UH=4): 로비 위 갤러리(z 40~44)와 살롱(z 44~52), 서쪽 수면실·626호, 동쪽 안마의자 라운지·만화방. 입구 양옆 대계단으로 올라감.
const BX0=-24,BX1=24,BZ0=28,BZ1=76,T=.3,H1=3.7,H2=8,UH=4,Y1=-4;
const extMat=lam(0x5a4332),inWood=lam(0x9a7656);
const L01=[0,1];
const graniteTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#cdbfa6';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=Math.random();g.fillStyle=v<.3?'rgba(90,70,50,.35)':v<.6?'rgba(250,245,235,.45)':'rgba(140,110,80,.3)';g.fillRect(Math.random()*w,Math.random()*h,2,2);}},[8,3]);
const graniteM=lam(0xffffff,{map:graniteTex});
const marbleTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#efece6';g.fillRect(0,0,w,h);g.strokeStyle='rgba(150,140,130,.35)';g.lineWidth=1.5;for(let i=0;i<14;i++){g.beginPath();let x=Math.random()*w,y=0;g.moveTo(x,y);while(y<h){x+=rnd(-30,30);y+=rnd(20,60);g.lineTo(x,y);}g.stroke();}
 g.strokeStyle='rgba(120,110,100,.25)';g.lineWidth=2;for(let k=0;k<=w;k+=128){g.beginPath();g.moveTo(k,0);g.lineTo(k,h);g.stroke();g.beginPath();g.moveTo(0,k);g.lineTo(w,k);g.stroke();}},[6,6]);
const lobbyFloorM=lam(0xffffff,{map:marbleTex}),partM=lam(0xdfe1e3),slabM=lam(0xf2efe8),blackTopM=lam(0x1c1c1e),goldM=lam(0xd9b45a,{emissive:0x2a1e00}),carpetM=lam(0x8a1c24);
const tileT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#9fb3bb';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){const v=205+Math.random()*25|0;g.fillStyle=`rgb(${v-18},${v},${v+8})`;g.fillRect(x+2,y+2,28,28);}},[10,10]);
const bathFloorM=lam(0xffffff,{map:tileT}),bathWallM=lam(0xc9d6da);
// 벽 도우미: 문 구멍(gaps)을 뺀 조각으로 세움. lv=충돌 층.
function wallZ(z,x0,x1,y0,y1,mat,lv,gaps,dh){let a=x0;(gaps||[]).concat([[x1,x1]]).forEach(([g0,g1])=>{if(g0>a)solid(a,g0,y0,y1,z-T/2,z+T/2,mat,1,lv);if(g1>g0&&dh!==undefined&&y1>y0+dh)solid(g0,g1,y0+dh,y1,z-T/2,z+T/2,mat,1);a=Math.max(a,g1);});}
function wallX(x,z0,z1,y0,y1,mat,lv,gaps,dh){let a=z0;(gaps||[]).concat([[z1,z1]]).forEach(([g0,g1])=>{if(g0>a)solid(x-T/2,x+T/2,y0,y1,a,g0,mat,1,lv);if(g1>g0&&dh!==undefined&&y1>y0+dh)solid(x-T/2,x+T/2,y0+dh,y1,g0,g1,mat,1);a=Math.max(a,g1);});}
const flat=(w,d,m,x,z,y)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);scene.add(o);return o;};
const ceilPanel=(x,z,y,s)=>{plane(s||1.2,s||1.2,glowM,x,y,z).rotation.x=Math.PI/2;};
// ---- 바깥벽(화강암) · 지붕 ----
const glassWallM=lam(0x8fa9b6,{emissive:0x0c1418}); // 본채 = 모던 통유리(2026-12-09). 멀리언·층 띠는 campus.js
wallZ(BZ0+T/2,BX0,BX1,0,H2,glassWallM,L01,[[-1.6,1.6]],2.9); // 2026-12-09 예전 남탕·여탕 앞문(±18)은 막음: 탕은 한옥 탈의실·수건 게이트로만
wallZ(BZ1-T/2,BX0,BX1,0,H2,glassWallM,L01);wallX(BX0+T/2,BZ0,BZ1,0,H2,glassWallM,0,[[28.7,32.9]],3.2);solid(BX0,BX0+T,0,H2,BZ0,BZ1,glassWallM,0,1).visible=false; // 서쪽 벽: 유리 복도(→ 한옥 탈의실) 입구wallX(BX1-T/2,BZ0,BZ1,0,H2,glassWallM,L01);
solid(BX0-.4,BX1+.4,H2,H2+.35,BZ0-.4,BZ1+.4,lam(0x3a3d42),1);
// ---- 바닥판: 1층 바닥(지하 천장), 2층 바닥(1층 천장) ----
const maruTex=canvasTex(512,512,(g,w,h)=>{const rows=8,rh=h/rows;for(let r=0;r<rows;r++){let x=-(r*97)%160;while(x<w){const len=rnd(140,220),v=150+Math.random()*30|0;g.fillStyle=`rgb(${v},${v*.72|0},${v*.45|0})`;g.fillRect(x,r*rh,len,rh);
 for(let k=0;k<6;k++){g.strokeStyle=`rgba(90,50,20,${rnd(.08,.18)})`;g.lineWidth=1.5;g.beginPath();const yy=r*rh+rnd(4,rh-4);g.moveTo(x,yy);g.bezierCurveTo(x+len*.3,yy+rnd(-4,4),x+len*.6,yy+rnd(-4,4),x+len,yy+rnd(-3,3));g.stroke();}
 g.fillStyle='rgba(60,35,15,.55)';g.fillRect(x,r*rh,2,rh);x+=len;}g.fillStyle='rgba(60,35,15,.6)';g.fillRect(0,r*rh,w,2);}},[6,4]);
const maruMat=lam(0xffffff,{map:maruTex});
const SX0=7.6,SX1=11.7,SZ0=33,SZ1=41;
solid(BX0,SX0,-.3,0,BZ0,BZ1,slabM,1);solid(SX1,BX1,-.3,0,BZ0,BZ1,slabM,1);solid(SX0,SX1,-.3,0,BZ0,SZ0,slabM,1);solid(SX0,SX1,-.3,0,SZ1,BZ1,slabM,1);
solid(BX0,-10.5,H1,UH,BZ0,BZ1,slabM,1);solid(10.5,BX1,H1,UH,BZ0,BZ1,slabM,1);solid(-10.5,10.5,H1,UH,40,BZ1,slabM,1);
// ---- 지하로 내려가는 계단 (예전 자리 그대로) ----
const stepMat=lam(0x8a6a4a);
for(let i=0;i<15;i++){const top=-(i+1)*.25;solid(SX0,SX1,-4,top,SZ0+i*.5,SZ0+(i+1)*.5,i%2?stepMat:woodMat,1);}
solid(SX0-.25,SX0-.15,0,1,SZ0,SZ1,darkWood,0,0);[SZ0,37,SZ1-.05].forEach(z=>solid(SX0-.26,SX0-.14,0,1.05,z-.05,z+.05,darkWood));
solid(SX0,SX1,0,1,SZ1-.1,SZ1,darkWood,0,0);
boxes.push({x0:SX0-.3,x1:12,z0:BBZ0,z1:SZ1-.4,lv:-1});
solid(11.7,12,Y1,-.3,BZ0,SZ1,inWood,1); // B1 wall east of stairs
nbSign(6.6,34.6,[2,34.6],['↓ 찜질방 B1','불가마 · 사랑방 · 소금방','편백 · 옥보석 · 습식사우나','탁구대 · TV · 매점'],'#f6efe0','#8a3b22');
// ---- 1층 칸막이 ----
wallX(-12,BZ0+T,52,0,H1,graniteM,0,[[42,43.6]],2.5);wallX(12,BZ0+T,52,0,H1,graniteM,0,[[42,43.6]],2.5);
wallZ(52,-12,12,0,H1,graniteM,0,[[-4.5,-2.5],[2.5,4.5]],2.5);
wallZ(52,BX0+T,-12,0,H1,partM,0);wallZ(52,12,BX1-T,0,H1,partM,0); // 예전 목욕탕 문은 막음(대욕장 리뉴얼 중)
for(const x of [-18,18])plane(2.4,.5,signMat('🚧 대욕장 리뉴얼 중','#2a2d31','#ffd9a0',560,116,56),x,1.9,51.82,Math.PI);
wallX(-12,52,BZ1-T,0,H1,bathWallM,0);wallX(12,52,BZ1-T,0,H1,bathWallM,0);
// ---- 2층 칸막이 (바닥 4 ~ 천장 8) ----
wallZ(52,BX0+T,BX1-T,UH,H2,partM,1);
wallX(-15,BZ0+T,52,UH,H2,partM,1,[[33.2,34.6],[44.9,46.1]],2.4);wallZ(40,BX0+T,-15,UH,H2,partM,1);
wallX(15,BZ0+T,52,UH,H2,partM,1,[[33.2,34.6],[44.9,46.1]],2.4);wallZ(40,15,BX1-T,UH,H2,partM,1);
// ---- 바닥 무늬 ----
// 로비 대리석: 지하 계단 구멍(SX0~SX1, SZ0~SZ1)을 비우고 네 조각으로 깖 (무늬는 한 장처럼 이어지게 UV를 월드 좌표로)
[[-11.85,SX0,28.15,51.85],[SX0,11.85,28.15,SZ0],[SX0,11.85,SZ1,51.85]].forEach(([x0,x1,z0,z1])=>{const o=flat(x1-x0,z1-z0,lobbyFloorM,(x0+x1)/2,(z0+z1)/2,.012);
 const uv=o.geometry.attributes.uv,ps=o.geometry.attributes.position;for(let i=0;i<uv.count;i++){const wx=(x0+x1)/2+ps.getX(i),wz=(z0+z1)/2-ps.getY(i);uv.setXY(i,(wx+11.85)/23.7,1-(wz-28.15)/23.7);}uv.needsUpdate=true;});
flat(11.55,23.55,maruMat,-17.93,40.08,.012);flat(11.55,23.55,maruMat,17.93,40.08,.012);
flat(11.55,23.55,bathFloorM,-17.93,63.93,.012);flat(11.55,23.55,bathFloorM,17.93,63.93,.012);flat(23.7,23.55,maruMat,0,63.93,.012);
flat(30,11.85,carpetM,0,45.93,UH+.012);flat(4.5,11.7,carpetM,-12.75,34.15,UH+.012);flat(4.5,11.7,carpetM,12.75,34.15,UH+.012);
flat(8.7,11.7,lam(0x1f2540),-19.35,34.15,UH+.012);flat(8.7,11.85,lam(0xd8c8a8),19.35,34.15,UH+.012);flat(8.7,11.85,maruMat,19.35,45.93,UH+.012);
// ---- 입구 양옆 대계단 (레드카펫, 대리석 난간) ----
const GS={x0:2.5,x1:10.5,z0:28.6,z1:31,n:16};const stairWhite=lam(0xf4f1ea);
for(const s of [-1,1])for(let i=0;i<GS.n;i++){const a=GS.x0+i*.5,b=a+.5,top=(i+1)*UH/GS.n;const x0=s>0?a:-b,x1=s>0?b:-a;solid(x0,x1,0,top,GS.z0,GS.z1,stairWhite,1);solid(x0,x1,top,top+.01,GS.z0+.45,GS.z1-.45,carpetM);}
{const post=new THREE.CylinderGeometry(.05,.07,.9,8),pm=lam(0xf4f1ea);
 for(const s of [-1,1]){for(let i=0;i<=GS.n;i+=2){const x=s*(GS.x0+i*.5),y=i*UH/GS.n;const p=new THREE.Mesh(post,pm);p.position.set(x,y+.45,GS.z1+.05);scene.add(p);}
  const L=Math.hypot(GS.x1-GS.x0,UH),rail=new THREE.Mesh(new THREE.BoxGeometry(L,.08,.12),goldM);rail.position.set(s*(GS.x0+GS.x1)/2,UH/2+.92,GS.z1+.05);rail.rotation.z=s*Math.atan2(UH,GS.x1-GS.x0);scene.add(rail);
  solid(s>0?GS.x0:-GS.x1,s>0?GS.x1:-GS.x0,0,.01,GS.z1,GS.z1+.15,pm,0,0);}}
// ---- 2층 갤러리 난간 (로비 위 뚫린 곳) ----
{const R=[[-10.5,31,-10.5,40],[-10.5,40,10.5,40],[10.5,31,10.5,40],[-10.5,BZ0+T,-10.5,GS.z0],[10.5,BZ0+T,10.5,GS.z0]];const pts=[];
 R.forEach(([x0,z0,x1,z1])=>{boxes.push({x0:Math.min(x0,x1)-.08,x1:Math.max(x0,x1)+.08,z0:Math.min(z0,z1)-.08,z1:Math.max(z0,z1)+.08,lv:1});
  const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/.32));for(let k=0;k<=n;k++)pts.push([x0+(x1-x0)*k/n,z0+(z1-z0)*k/n]);
  const r=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1-x0)+.14,.08,Math.abs(z1-z0)+.14),goldM);r.position.set((x0+x1)/2,UH+1.02,(z0+z1)/2);scene.add(r);});
 const bal=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.08,.98,8),stairWhite,pts.length);bal.userData.dyn=1;pts.forEach((p,i)=>{dm.position.set(p[0],UH+.49,p[1]);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();bal.setMatrixAt(i,dm.matrix);});scene.add(bal);}
// 샹들리에 2개 (뚫린 천장)
for(const x of [-4.5,4.5]){const z=34.5,y=6.6;const rod=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,H2-y,5),goldM);rod.position.set(x,(H2+y)/2,z);scene.add(rod);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.75,.05,6,24),goldM);ring.rotation.x=Math.PI/2;ring.position.set(x,y,z);scene.add(ring);
 for(let k=0;k<8;k++){const b=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),lampMat);b.position.set(x+Math.cos(k*.785)*.75,y+.1,z+Math.sin(k*.785)*.75);scene.add(b);}
 const c=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),lampMat);c.position.set(x,y-.25,z);scene.add(c);}
// ---- 정면 (바깥) ----
const norenTex=canvasTex(512,220,(g,w,h)=>{g.fillStyle='#1d2a58';g.fillRect(0,0,w,h);g.fillStyle='#0c1230';g.fillRect(w/2-3,30,6,h);g.fillStyle='#f3efe6';g.font='bold 120px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('溫',w*.27,h*.55);g.fillText('泉',w*.73,h*.55);});
plane(3.2,1.15,lam(0xffffff,{map:norenTex,side:THREE.DoubleSide}),0,2.35,BZ0-.06,Math.PI);
// 노곤 간판: 인트로 시안 B(밤 노천탕) 글씨 그대로 — 큰 「노곤」(HS활공명조) + 띄어 쓴 NOGON + 「잠깐 담그고 가세요」 (2026-12-09 다이앤)
function bLogo(g,w,h,sub){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0e1630');gr.addColorStop(1,'#1d2a4e');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.strokeStyle='rgba(201,176,138,.7)';g.lineWidth=Math.max(3,h*.02);g.strokeRect(h*.06,h*.06,w-h*.12,h-h*.12);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f3e6cf';g.font=`700 ${h*.46|0}px HsGlidingSerif, serif`;g.fillText('노곤',w/2,h*.4);
 g.fillStyle='#c9b08a';g.font=`700 ${h*.11|0}px SUIT, sans-serif`;const L='NOGON',sp=h*.11*1.6;for(let i=0;i<5;i++)g.fillText(L[i],w/2+(i-2)*sp,h*.72);
 if(sub){g.fillStyle='rgba(243,230,207,.85)';g.font=`${h*.075|0}px HsGlidingSerif, serif`;g.fillText('잠깐 담그고 가세요',w/2,h*.86);}}
function bLogoTex(w,h,sub){const t=canvasTex(w,h,g=>bLogo(g,w,h,sub));
 if(document.fonts)document.fonts.load('700 80px HsGlidingSerif').then(()=>{bLogo(t.image.getContext('2d'),w,h,sub);t.needsUpdate=true;}).catch(()=>{});return t;}
const facadeSign=bLogoTex(1024,200,false);
plane(9,1.75,lam(0xffffff,{map:facadeSign,emissive:0x221a08}),0,5.6,BZ0-.04,Math.PI);
solid(-4.4,4.4,3.25,3.42,25.6,BZ0,lam(0x2a2d31),1);for(const x of [-4.2,4.2])solid(x-.06,x+.06,0,3.25,25.7,25.82,lam(0x2a2d31));circles.push({x:-4.2,z:25.76,r:.15,lv:0},{x:4.2,z:25.76,r:.15,lv:0});
for(const [x,t,bg] of [[-18,'신발장','#2a2d31'],[18,'휴게실','#2a2d31']]){const nt=canvasTex(320,200,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 64px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2);});plane(1.7,1.05,lam(0xffffff,{map:nt,side:THREE.DoubleSide}),x,2.4,BZ0-.06,Math.PI);}
exitSign(0,3.0,BZ0+T+.02,0);
plane(.75,.94,slipMat,-10,1.6,BZ0-.04,Math.PI);plane(.75,.94,slipMat,10,1.6,BZ0-.04,Math.PI);
// 풍경 (wind chimes) under the entrance canopy
const chimes=[];const bronze=lam(0x4d4535);
for(const x of [-3.2,3.2]){const g=new THREE.Group();g.position.set(x,3.22,26.2);const bell=new THREE.Mesh(new THREE.CylinderGeometry(.06,.16,.26,10,1,true),new THREE.MeshLambertMaterial({color:0x5a4f3a,side:THREE.DoubleSide}));bell.position.y=-.2;g.add(bell);
 const str=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.35,4),darkWood);str.position.y=-.5;g.add(str);
 const fish=new THREE.Mesh(new THREE.PlaneGeometry(.16,.2),new THREE.MeshLambertMaterial({color:0x6a5a40,side:THREE.DoubleSide}));fish.position.y=-.75;g.add(fish);scene.add(g);chimes.push(g);}
// ---- 로비: 프런트 카운터 (지배인 심) ----
const lockerTex=canvasTex(512,256,(g)=>{g.fillStyle='#c9cdd2';g.fillRect(0,0,512,256);for(let r=0;r<4;r++)for(let c=0;c<8;c++){const x=c*64,y=r*64;g.fillStyle='#b4bac1';g.fillRect(x+3,y+3,58,58);g.strokeStyle='#8d939a';g.lineWidth=2;g.strokeRect(x+3,y+3,58,58);g.fillStyle='#4a4f55';g.font='bold 14px sans-serif';g.fillText(String(r*8+c+1),x+9,y+20);g.fillStyle='#6f757c';g.fillRect(x+48,y+26,5,14);}});
function lockerMat(rep){const t=lockerTex.clone();t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;t.repeat.set(rep,1);return lam(0xffffff,{map:t});}
const mirTex=canvasTex(256,128,(g)=>{const gr=g.createLinearGradient(0,0,256,128);gr.addColorStop(0,'#cfdbe4');gr.addColorStop(.5,'#eef4f8');gr.addColorStop(1,'#aebdca');g.fillStyle=gr;g.fillRect(0,0,256,128);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=6;g.beginPath();g.moveTo(40,120);g.lineTo(90,10);g.moveTo(70,120);g.lineTo(110,30);g.stroke();});
const FRONT={x0:-11.85,x1:-9.15,z0:33,z1:40,mgr:{x:-10.7,z:36.5}};
solid(-9.85,-9.25,0,1.02,33,40,graniteM,1);solid(-9.95,-9.1,1.02,1.1,32.9,40.1,blackTopM);boxes.push({x0:FRONT.x0,x1:FRONT.x1,z0:FRONT.z0,z1:FRONT.z1,lv:0});
{const backTex=bLogoTex(1024,320,true);
 plane(7,2.2,lam(0xffffff,{map:backTex}),-11.83,2.55,36.5,Math.PI/2);
 const shelf=lam(0xb8905a);solid(-11.84,-11.35,0,1.35,33.3,39.7,shelf,1);
 const towelR=lam(0x9a2a30),towelG=lam(0x4a4e55);for(let k=0;k<6;k++)for(let r=0;r<2;r++)solid(-11.75,-11.42,.08+r*.66,.55+r*.66,33.5+k*1.03,34.3+k*1.03,(k+r)%2?towelR:towelG);
 solid(-9.75,-9.35,1.1,1.42,35.2,35.7,lam(0xf2f3f5));solid(-9.7,-9.4,1.1,1.45,37.8,38.2,lam(0x2a2d31));
 const bell=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8,0,Math.PI*2,0,Math.PI/2),lam(0xd9b45a));bell.position.set(-9.5,1.1,39.4);scene.add(bell);}
// 무인 키오스크: 지배인의 왼쪽 앞 데스크 위
const KIO={x:-8.4,z:32.1,ry:Math.PI/2};let kMode='kiosk';
solid(-8.95,-7.85,0,.74,31.55,32.65,lam(0x7a5a3a),1,0);
{const g=new THREE.Group();g.position.set(KIO.x,.74,KIO.z);g.rotation.y=KIO.ry;g.scale.setScalar(.62);scene.add(g);
 const wh=lam(0xf2f3f5),gr=lam(0x3a3f4a),orM=lam(0xe88046);
 const bx=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(p||g).add(o);return o;};
 bx(.62,.08,.46,gr,0,.04,0);bx(.46,1.0,.28,wh,0,.58,0);bx(.47,.05,.29,orM,0,.95,0);
 const head=new THREE.Group();head.position.set(0,1.42,.02);head.rotation.x=-.16;g.add(head);
 bx(.68,.96,.14,wh,0,0,0,head);bx(.69,.06,.15,orM,0,.5,0,head);
 const scrTex=canvasTex(256,352,(c,w,h)=>{const gd=c.createLinearGradient(0,0,0,h);gd.addColorStop(0,'#1d2a58');gd.addColorStop(1,'#2c3f7a');c.fillStyle=gd;c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#f3efe6';c.font='bold 30px serif';c.fillText('♨',w/2,62);c.font='bold 54px serif';c.fillText('노곤',w/2,128);c.font='bold 22px sans-serif';c.fillStyle='#ffd9a0';c.fillText('셀프 체크인',w/2,170);c.fillStyle='#e88046';if(c.roundRect){c.beginPath();c.roundRect(38,206,180,54,27);c.fill();}else c.fillRect(38,206,180,54);c.fillStyle='#fff';c.font='bold 22px sans-serif';c.fillText('터치하여 시작',w/2,241);c.fillStyle='rgba(255,255,255,.5)';c.font='13px sans-serif';c.fillText('SELF CHECK-IN · 무인 운영',w/2,310);});
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(.56,.77),new THREE.MeshBasicMaterial({map:scrTex}));scr.position.z=.072;head.add(scr);
 bx(.24,.025,.04,gr,0,.84,.15);bx(.12,.08,.05,gr,.13,.74,.15);}
// 남탕·여탕 입구 표지
for(const [x,t,bg,ry] of [[-11.84,'← 탈의실 가는 길','#2f9e6e',Math.PI/2],[11.84,'휴게실 →','#2a2d31',-Math.PI/2]])plane(1.5,.45,signMat(t,bg,'#ffffff',512,154,80),x,2.95,42.8,ry);
plane(1.4,.4,signMat('노곤 식당','#3a2a20','#ffd9a0',512,146,70),-3.5,2.95,51.84,Math.PI);plane(1.4,.4,signMat('노곤 식당','#3a2a20','#ffd9a0',512,146,70),3.5,2.95,51.84,Math.PI);
// 신발장 · 소파 · 화분
const shoeM=lam(0x8b6b4b);solid(-9.6,-3.4,0,1.05,31.25,31.75,shoeM,1,0);solid(3.4,7.2,0,1.05,31.25,31.75,shoeM,1,0);
const sofaM=lam(0x6a2a32),sofaLeg=lam(0x2a1e14);
function sofa(x,z,ry,w,lv,y0){const g=new THREE.Group();g.position.set(x,y0||0,z);g.rotation.y=ry;scene.add(g);const b=(sx,sy,sz,px,py,pz,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m||sofaM);o.position.set(px,py,pz);g.add(o);};
 b(w,.42,.85,0,.3,0);b(w,.55,.22,0,.72,-.34);b(.2,.32,.85,-w/2+.1,.6,0);b(.2,.32,.85,w/2-.1,.6,0);circles.push({x,z,r:Math.max(.6,w/2),lv});return g;}
sofa(-6.2,47.5,Math.PI/2,2.4,0);sofa(6.2,47.5,-Math.PI/2,2.4,0);solid(-.9+0,.9,0,.42,46.9,47.9,lam(0x2a1e14),1,0);
const potM=lam(0xe8e2d6),plantM=lam(0x2f6a32,{flatShading:true});
function potPlant(x,z,y0){const p=new THREE.Mesh(new THREE.CylinderGeometry(.32,.25,.6,12),potM);p.position.set(x,(y0||0)+.3,z);scene.add(p);for(let k=0;k<3;k++){const l=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,0),plantM);l.position.set(x+rnd(-.15,.15),(y0||0)+.95+k*.32,z+rnd(-.15,.15));scene.add(l);}circles.push({x,z,r:.35,lv:y0?1:0});}
[[-11,50.8],[11,50.8],[-11,41],[11,44.9],[-3.2,28.9],[3.2,28.9]].forEach(([x,z])=>potPlant(x,z));
// ---- 남탕/여탕 탈의실 (회색 사물함을 가운데 세움) ----
const LOCKERS=[];const islandM=lockerMat(2.4),wallLockM=lockerMat(5);
for(const s of [-1,1]){const X=v=>s*v;const lo=(a,b)=>[Math.min(X(a),X(b)),Math.max(X(a),X(b))];
 const [wx0,wx1]=lo(23.7,23.15),wz0=s<0?33.6:30;solid(wx0,wx1,0,2.1,wz0,50,wallLockM,1,0);LOCKERS.push({x0:wx0,x1:wx1,z0:wz0,z1:50});
 for(const [a,b] of [[20.4,19.2],[16.6,15.4]]){const [x0,x1]=lo(a,b);solid(x0,x1,0,2.25,32,42,islandM,1,0);LOCKERS.push({x0,x1,z0:32,z1:42});solid(x0-.02,x1+.02,2.25,2.3,31.98,42.02,lam(0x9aa0a6));}
 {const [x0,x1]=lo(18.3,17.5);solid(x0,x1,0,.45,33.5,40.5,woodMat,0,0);}
 {const [x0,x1]=lo(12.75,12.15);solid(x0,x1,0,.85,30,39.5,woodMat,0,0);plane(9,1.3,new THREE.MeshBasicMaterial({map:mirTex}),X(12.16+.0),1.65,34.75,s<0?-Math.PI/2:Math.PI/2);}
 const sg=plane(2.6,.6,signMat(s<0?'신발장 · 탈의실은 ↙ 유리 복도로':'신발장 · 휴게실','#2a2d31','#ffffff',640,148,64),X(18),2.85,30.6,0);{const k=sg.clone();k.rotation.y+=Math.PI;scene.add(k);}hangRods(X(18),2.85+.3,30.6,0,2.6,H1);
 ceilPanel(X(18),36,H1-.01);ceilPanel(X(18),46,H1-.01);ceilPanel(X(18),58,H1-.01);ceilPanel(X(18),68,H1-.01);}
// 세신 맛사지 가격표 (탈의실 뒷벽, 남·여 모두)
const menuTex=canvasTex(900,1060,(g,w,h)=>{
 const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#bfe6ff');bg.addColorStop(.45,'#e8f7ff');bg.addColorStop(1,'#9bd67a');g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.fillStyle='#4aa83a';for(let i=0;i<40;i++){g.save();g.translate(rnd(0,w),rnd(0,140));g.rotate(rnd(0,6));g.beginPath();g.ellipse(0,0,26,12,0,0,7);g.fill();g.restore();}
 g.fillStyle='#fff';g.beginPath();g.roundRect?g.roundRect(30,130,w-60,h-170,26):g.rect(30,130,w-60,h-170);g.fill();
 const pill=(x,y,ww,hh,c,t,fs)=>{g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x,y,ww,hh,hh/2):g.rect(x,y,ww,hh);g.fill();g.fillStyle='#fff';g.font=`bold ${fs}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+ww/2,y+hh/2+2);};
 pill(230,40,440,80,'#1e5bd8','세신 맛사지 가격표',46);
 g.strokeStyle='#e03030';g.lineWidth=4;g.beginPath();g.moveTo(w/2,170);g.lineTo(w/2,h-150);g.stroke();
 const col=(x0,head,headC,items)=>{let y=180;pill(x0+60,y,300,52,headC,head,30);y+=86;
  items.forEach(it=>{if(it.sec){pill(x0+100,y-10,220,46,'#9b4fd0',it.sec,26);y+=62;return;}
   g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='#1a2a8a';g.font='bold 27px sans-serif';g.fillText('★ '+it.n,x0+20,y);
   g.fillStyle='#333';g.font='18px sans-serif';if(it.d)g.fillText(it.d,x0+48,y+26);
   g.fillStyle='#e02020';g.font='bold 30px sans-serif';g.textAlign='right';g.fillText(it.p,x0+420,y+(it.d?12:0));y+=it.d?66:50;});};
 col(20,'A (사장님)','#e0303a',[{n:'때+얼굴해초',d:'(30분)',p:'20,000'},{n:'기본세신',d:'(때 다 나올때 까지)',p:'15,000'},{n:'건강세신',d:'세신+목+어께',p:'25,000'},{n:'노지감귤스크럽',d:'(귤탕 할인 업슴)',p:'18,000'},{sec:'맛 사 지'},{n:'오일미니맛사지',d:'(50분)',p:'30,000'},{n:'등맛사지',d:'목+어께+날개',p:'35,000'},{n:'전신맛사지',d:'(코골아도 됨)',p:'45,000'}]);
 col(460,'B (견습생)','#e0303a',[{n:'때+얼굴해초',d:'(30분)',p:'15,000'},{n:'살살밀기',d:'(아프면 말하세여)',p:'12,000'},{n:'박박밀기',d:'(울어도 안멈춤)',p:'13,000'},{n:'등만밀기',d:'(손 안닿는곳 전문)',p:'8,000'},{sec:'맛 사 지'},{n:'발각질제거',d:'(냄새 책임 못짐)',p:'10,000'},{n:'특오일',d:'(견습생 연습용)',p:'20,000'}]);
 g.textAlign='center';g.fillStyle='#e02020';g.font='bold 30px serif';g.fillText('※ 사장님 안계시면 벨 누르세요 (오래걸림)',w/2,h-108);
 g.fillStyle='#e03030';g.font='bold 56px serif';g.fillText('감사합니다',w/2+120,h-40);
 const bfly=(x,y,s,c)=>{g.fillStyle=c;g.save();g.translate(x,y);g.scale(s,s);[[-1,1],[1,1]].forEach(([sx])=>{g.beginPath();g.ellipse(sx*14,-8,14,18,sx*.5,0,7);g.fill();g.beginPath();g.ellipse(sx*10,12,9,12,-sx*.4,0,7);g.fill();});g.fillStyle='#222';g.fillRect(-2,-16,4,32);g.restore();};
 bfly(180,h-60,1.4,'#2b2b40');bfly(720,h-150,1,'#6a4aa0');bfly(110,140,1,'#2b2b40');
 g.fillStyle='#e8c23a';for(let i=0;i<10;i++){g.save();g.translate(w-rnd(20,170),h-rnd(10,90));g.rotate(rnd(0,6));g.beginPath();for(let k=0;k<5;k++){g.lineTo(Math.cos(k*1.256)*16,Math.sin(k*1.256)*16);g.lineTo(Math.cos(k*1.256+.63)*7,Math.sin(k*1.256+.63)*7);}g.fill();g.restore();}
 g.fillStyle='#444';g.font='bold 22px sans-serif';g.fillText('세신대는 야외 오른쪽 구석 →',w/2-110,h-60);});
const MENUB=[{x:-21.4,z:51.83},{x:21.4,z:51.83}];MENUB.forEach(m=>plane(1.7,2.0,lam(0xffffff,{map:menuTex}),m.x,1.75,m.z,Math.PI));
// ---- 1층 뒤쪽: 남탕·여탕 목욕탕 (실내탕) ----
const BATHS=[];
for(const s of [-1,1]){const nm=s<0?'대욕장 서쪽':'대욕장 동쪽',X=v=>s*v;
 [{n:`${nm} 온탕`,t:'40℃',x:X(18),z:63.5,w:6,d:4,deep:0x2a6f80,sh:0x8fd0d8,desc:'뜨끈한 실내 온탕'},{n:`${nm} 열탕`,t:'43℃',x:X(14.8),z:70.5,w:2.6,d:2.6,deep:0x7a4a2a,sh:0xd0a070,desc:'앗 뜨거! 어르신 전용(?)'},{n:`${nm} 냉탕`,t:'18℃',x:X(21.2),z:70.5,w:2.6,d:2.6,deep:0x2f78a8,sh:0xc8ecff,desc:'실내 냉탕 · 30초가 국룰',cold:true}].forEach(b=>{
  const p={name:b.n,temp:b.t,type:'rect',x:b.x,z:b.z,w:b.w,d:b.d,desc:b.desc,cold:b.cold};pools.push(p);BATHS.push(p);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(b.w,b.d),waterMat(b.deep,b.sh,1));m.rotation.x=-Math.PI/2;m.position.set(b.x,.05,b.z);scene.add(m);
  const rim=lam(0xe6ecee);solid(b.x-b.w/2-.25,b.x+b.w/2+.25,0,.35,b.z-b.d/2-.25,b.z-b.d/2,rim);solid(b.x-b.w/2-.25,b.x+b.w/2+.25,0,.35,b.z+b.d/2,b.z+b.d/2+.25,rim);solid(b.x-b.w/2-.25,b.x-b.w/2,0,.35,b.z-b.d/2,b.z+b.d/2,rim);solid(b.x+b.w/2,b.x+b.w/2+.25,0,.35,b.z-b.d/2,b.z+b.d/2,rim);
  if(!b.cold)for(let i=0;i<10;i++){const [x,z]=randInPool(p);steam.push({s:mkSprite(),p,life:Math.random(),sp:rnd(.08,.16),x,z,drift:rnd(-.3,.3),kind:0});}});
 // 샤워 자리 6개 (바깥벽 쪽)
 const chrome=lam(0xd8dde2),stoolM=lam(0xe86a3a);for(let k=0;k<6;k++){const z=54.6+k*1.2,wx=X(23.68);
  plane(.55,.75,new THREE.MeshBasicMaterial({map:mirTex}),wx-s*.0,1.3,z,s<0?Math.PI/2:-Math.PI/2);
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,.06,10),chrome);sh.position.set(X(23.5),1.95,z);scene.add(sh);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.18,.16,.36,12),stoolM);st.position.set(X(22.9),.18,z);scene.add(st);
  const bk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.13,.22,12),lam(0xf0c040));bk.position.set(X(23.35),.11,z+.35);scene.add(bk);}
 circles.push({x:X(23.1),z:57.6,r:.01,lv:0});
 // 건식 사우나 (구석)
 const sw=lam(0xc9a06a);const [ax,bx2]=[Math.min(X(23.7),X(19.6)),Math.max(X(23.7),X(19.6))];
 wallX(X(19.6),72.6,BZ1-T,0,2.5,sw,0);wallZ(72.6,ax,bx2,0,2.5,sw,0,[[Math.min(X(22.2),X(21)),Math.max(X(22.2),X(21))]],2.1);
 solid(ax,bx2,2.5,2.6,72.45,BZ1-T,sw,1);solid(ax+.1,bx2-.1,0,.45,74.6,BZ1-T,sw,0,0);
 const ht=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),lam(0x3a3a3a));ht.position.set(X(20.2),.25,73.2);scene.add(ht);for(let k=0;k<6;k++){const r=new THREE.Mesh(new THREE.IcosahedronGeometry(.1,0),lam(0x7a6a5a));r.position.set(X(20.2)+rnd(-.15,.15),.56,73.2+rnd(-.15,.15));scene.add(r);}
 plane(1.4,.36,signMat('건식 사우나 · 90℃','#5a3a1e','#ffd9a0',512,132,56),X(21.6),2.3,72.43,Math.PI);
 const bs=plane(1.6,.5,signMat(nm,s<0?'#1d3a8a':'#b0243a','#ffffff',512,160,96),X(18),2.85,53,0);{const k=bs.clone();k.rotation.y+=Math.PI;scene.add(k);}hangRods(X(18),2.85+.25,53,0,1.6,H1);}
// ---- 1층 가운데 뒤쪽: 노곤 식당 ----
{const tb=lam(0x6a4426),st=lam(0xc8a46a);for(const x of [-7,0,7])for(const z of [57.5,64]){solid(x-.8,x+.8,.74,.8,z-.55,z+.55,tb);const lg=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,.74,8),tb);lg.position.set(x,.37,z);scene.add(lg);circles.push({x,z,r:.8,lv:0});
  for(const [dx,dz] of [[-1.2,0],[1.2,0]]){const s2=new THREE.Mesh(new THREE.CylinderGeometry(.2,.18,.46,10),st);s2.position.set(x+dx,.23,z+dz);scene.add(s2);}}
 solid(-6,6,0,1.05,72.4,73.2,lam(0x7a4a2a),1,0);solid(-6.1,6.1,1.05,1.12,72.3,73.3,blackTopM);
 const mt=canvasTex(900,420,(g,w,h)=>{g.fillStyle='#2a1e14';g.fillRect(0,0,w,h);g.strokeStyle='#e9cf8a';g.lineWidth=6;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#ffd9a0';g.font='bold 58px serif';g.textAlign='center';g.fillText('노곤 식당',w/2,84);
  g.font='bold 34px sans-serif';g.textAlign='left';[['🍜 라면','3,500'],['🍙 김밥','3,000'],['🥚 맥반석 계란','2,000'],['🍚 식혜','2,500'],['🍧 팥빙수 (여름만)','6,000']].forEach(([a,b],i)=>{g.fillStyle='#fff';g.fillText(a,70,160+i*52);g.textAlign='right';g.fillText(b,w-70,160+i*52);g.textAlign='left';});});
 plane(4.2,2.0,lam(0xffffff,{map:mt}),0,2.3,BZ1-T-.01,Math.PI);
 for(const x of [-8,0,8])ceilPanel(x,61,H1-.01,1.4);
 for(const [x,z] of [[-11,53.2],[11,53.2],[-11,74.6],[11,74.6]])potPlant(x,z);}
// ---- 2층: 수면실 · 626호 · 안마의자 라운지 · 만화방 · 살롱 ----
const SLEEP=[];{const mc=[0x3a4a7a,0x4a3a6a];[-22.3,-20.4,-18.5,-16.6].forEach((x,i)=>[31.6,36.6].forEach((z,j)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.1,.08,2),lam(mc[(i+j)%2]));m.position.set(x,UH+.04,z);scene.add(m);
  const pil=new THREE.Mesh(new THREE.BoxGeometry(.45,.16,.22),lam(0xe8e4dc));pil.position.set(x,UH+.15,z-.8);scene.add(pil);SLEEP.push({x,z});}));
 plane(1.6,.42,signMat('수면실 · 쉿! 🤫','#1f2540','#c8d0ff',560,146,60),-14.83,UH+2.75,33.9,Math.PI/2);}
const labTex=canvasTex(512,330,(g,w,h)=>{g.fillStyle='#3a2a1c';g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#e9cf8a');gr.addColorStop(.5,'#c9a65a');gr.addColorStop(1,'#a8843e');g.fillStyle=gr;g.fillRect(20,20,w-40,h-40);
 g.strokeStyle='#7a5c22';g.lineWidth=6;g.strokeRect(34,34,w-68,h-68);g.fillStyle='#3a2a10';g.textAlign='center';g.font='bold 52px sans-serif';g.fillText('626호',w/2,112);g.font='bold 118px serif';g.fillText('RxN Lab',w/2,248);});
const LAB={x:-15,z:45.5,w:1.15,h:2.05,sx:-14.2,sz:45.5};
// 🧪 feature/rxn-lab: 626호 개방 시험 — 잠긴 판문 대신 여닫이문(문 만들기는 makeDoor 정의 뒤, RXN 구역)
plane(.62,.4,lam(0xffffff,{map:labTex}),-14.93,UH+1.42,LAB.z,Math.PI/2);
exitSign(-14.83,UH+LAB.h+.3,LAB.z,Math.PI/2);
const MCH=[];{const cm=lam(0x3a2a24),cs=lam(0x6a4a3a);[30.6,33.2,36,38.4].forEach(z=>{const x=21.8,g=new THREE.Group();g.position.set(x,UH,z);g.rotation.y=-Math.PI/2;scene.add(g);
  const b=(sx,sy,sz,px,py,pz,rx,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m||cm);o.position.set(px,py,pz);o.rotation.x=rx||0;g.add(o);};
  b(.8,.45,.9,0,.22,0);b(.8,.9,.25,0,.85,-.42,-.25);b(.18,.3,.9,-.42,.6,0,0,cs);b(.18,.3,.9,.42,.6,0,0,cs);b(.6,.35,.5,0,.2,.6,.4);MCH.push({x:x-.3,z,f:-Math.PI/2});circles.push({x,z,r:.6,lv:1});});
 plane(2.2,.5,signMat('안마의자 라운지 · 15분 ₩0','#3a2a24','#ffd9a0',680,156,52),14.83,UH+2.75,33.9,-Math.PI/2);}
{const shelfM=lam(0x8a6a4a);solid(23.1,23.7,UH,UH+2.2,41,51,shelfM,1,1);solid(16,23.7,UH,UH+2.2,51.2,51.85,shelfM,1,1);
 const books=new THREE.InstancedMesh(new THREE.BoxGeometry(.06,.3,.22),lam(0xffffff),260);books.userData.dyn=1;let bi=0;const c=new THREE.Color();
 for(let r=0;r<5;r++){for(let k=0;k<30&&bi<260;k++){dm.position.set(23.05,UH+.25+r*.42,41.3+k*.32);dm.rotation.set(0,0,rnd(-.08,.08));dm.scale.set(1,rnd(.8,1.15),1);dm.updateMatrix();books.setMatrixAt(bi,dm.matrix);books.setColorAt(bi++,c.setHSL(Math.random(),.6,.5));}
  for(let k=0;k<22&&bi<260;k++){dm.position.set(16.3+k*.32,UH+.25+r*.42,51.15);dm.rotation.set(0,Math.PI/2,0);dm.updateMatrix();books.setMatrixAt(bi,dm.matrix);books.setColorAt(bi++,c.setHSL(Math.random(),.6,.5));}}
 books.count=bi;scene.add(books);
 for(const [x,z,col] of [[18,44,0xe86a3a],[20,47,0x3a7ad8],[17.5,48.5,0x6ac04a]]){const bb=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),lam(col));bb.scale.set(1,.6,1);bb.position.set(x,UH+.3,z);scene.add(bb);circles.push({x,z,r:.5,lv:1});}
 plane(1.4,.42,signMat('만화방 📚','#2a3a5a','#ffffff',512,154,72),14.83,UH+2.75,45.5,-Math.PI/2);}
sofa(-7,48.6,Math.PI/2,2.4,1,UH);sofa(7,48.6,-Math.PI/2,2.4,1,UH);[[-13.5,51],[13.5,51]].forEach(([x,z])=>potPlant(x,z,UH));
for(const [x,z] of [[-12.5,34],[12.5,34],[-19,34],[19,46],[0,48],[-8,46],[8,46]])ceilPanel(x,z,H2-.01);
// ---- 조명 (로비 2 + 탈의실 2) ----
const in1=[new THREE.PointLight(0xffe2b8,1.3,24,2),new THREE.PointLight(0xffe2b8,1.0,18,2)];in1[0].position.set(0,6.2,35);in1[1].position.set(0,3.3,48);in1.forEach(l=>scene.add(l));
const wingL=[new THREE.PointLight(0xfff0dc,1.0,30,2),new THREE.PointLight(0xfff0dc,1.0,30,2)];wingL[0].position.set(-18,3.3,52);wingL[1].position.set(18,3.3,52);wingL.forEach(l=>scene.add(l));
for(const [x,z] of [[0,46],[-6,44],[6,44]])ceilPanel(x,z,H1-.01);
// stand fans (탈의실)
const fans=[];const fanWhite=lam(0xeef0ee),fanBlue=lam(0x7fb2d8);
for(const [x,z] of [[-13.6,47.5],[13.6,47.5]]){const g=new THREE.Group();g.position.set(x,0,z);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,.06,18),fanWhite);base.position.y=.03;g.add(base);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.3,8),fanWhite);pole.position.y=.7;g.add(pole);
 const head=new THREE.Group();head.position.y=1.42;g.add(head);
 const motor=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),fanWhite);motor.scale.set(1,1,1.3);motor.position.z=-.12;head.add(motor);
 const cage=new THREE.Mesh(new THREE.TorusGeometry(.32,.012,6,32),fanWhite);cage.position.z=.04;head.add(cage);
 const blades=new THREE.Group();blades.position.z=.03;head.add(blades);
 for(let k=0;k<3;k++){const b=new THREE.Mesh(new THREE.CircleGeometry(.14,10),new THREE.MeshLambertMaterial({color:0x7fb2d8,side:THREE.DoubleSide,transparent:true,opacity:.85}));b.scale.set(1.5,.7,1);b.position.set(Math.cos(k*2.094)*.15,Math.sin(k*2.094)*.15,0);b.rotation.z=k*2.094;blades.add(b);}
 scene.add(g);fans.push({g,head,blades,ph:Math.random()*6});circles.push({x,z,r:.35,lv:0});}
// ---- 1층·2층 위치 도우미 (HUD·카메라·사물함) ----
function ceilY(x,z){return (Math.abs(x)<10.5&&z<40)?H2:H1;}
function lockerNearFn(){if(level!==0||!inBldg(pos.x,pos.z))return false;return LOCKERS.some(r=>{const dx=Math.max(r.x0-pos.x,0,pos.x-r.x1),dz=Math.max(r.z0-pos.z,0,pos.z-r.z1);return Math.hypot(dx,dz)<1.35;});}
function f1Hud(){const x=pos.x,z=pos.z;
 if(Math.abs(x)<12&&z<52){const pl='1층 · 로비';
  if(Math.hypot(x-KIO.x,z-KIO.z)<2)return [pl,'셀프 체크인 키오스크 · 모습을 다시 꾸밀 수 있어요'];
  if(x<-6&&z>32.5&&z<40.5)return [pl,'프런트 · 지배인 심이 직접 도와드려요'];
  if(Math.hypot(x,z-42.9)<2.5)return [pl,'엘리베이터 · 지하 1층부터 옥상까지'];
  if(x>6.5&&z>31&&z<42)return [pl,'계단으로 내려가면 찜질방이에요'];
  if(Math.abs(x)<3&&z<30)return [pl,'정문 · 탕은 서쪽 한옥 탈의실을 거쳐 가요'];
  return [pl,'NOGON · 양옆 대계단으로 2층, 안쪽은 엘리베이터'];}
 if(z<52){const nm=x<0?'신발장':'휴게실';if(lockerNearFn())return [`1층 · ${nm}`,`신발장 · 지금은 ${OUT_LABEL[me.outfit]} 차림`];
  if(MENUB.some(m=>Math.hypot(x-m.x,z-m.z)<3))return [`1층 · ${nm}`,'세신 맛사지 가격표 · 세신대는 야외 오른쪽 구석'];
  return [`1층 · ${nm}`,x<0?'서쪽 유리 복도로 가면 한옥 탈의실':'잠깐 쉬어 가요'];}
 if(Math.abs(x)<12)return ['1층 · 노곤 식당','라면 끓는 냄새… (주문은 아직 못 해요)'];
 return ['1층 · 대욕장','리뉴얼 중이에요'];}
function f2Hud(){const x=pos.x,z=pos.z;
 if(x<-15&&z>RXN.z0&&z<RXN.z1)return ['2층 · 626호 RxN Lab',"Jang's Favorite LAB 2026 · 사랑넘치는 연구실!"];
 if(Math.hypot(x-LAB.sx,z-LAB.sz)<2.5)return ['2층 · 626호 앞','RxN Lab · 문이 열려 있어요'];
 if(x<-15&&z<40)return ['2층 · 수면실',lying?'쿨쿨… 💤':'쉿… 매트에 누울 수 있어요'];
 if(x>15&&z<40)return ['2층 · 안마의자 라운지','의자 앞에서 안마를 받아 보세요'];
 if(x>15)return ['2층 · 만화방','빈백에 기대 만화책 한 권'];
 if(z>44)return ['2층 · 살롱','엘리베이터 · 소파에서 잠깐 쉬어요'];
 return ['2층 · 갤러리','아래로 로비가 내려다보여요 · 양옆 계단으로 내려가요'];}

// ================= front double door + generic swing doors =================
const doors=[];
// ===== 🧪 626호 RxN Lab (feature/rxn-lab 시험) =====
// Blender 모형 assets/rxn_lab.glb (tools/rxn_lab.py). 약 15평(7.5×6.6m): 방 안쪽 x -22.65~-15.15, z 40.15~46.75, 천장 2.7m. 문은 북서 구석(포스터 벽 옆). 게임 좌표 그대로 짜서 y만 UH로 올림.
const RXN={x0:-22.65,x1:-15.15,z0:40.15,z1:46.75,hc:2.7,box:[[-17.5, -16.0, 46.0, 46.75], [-19.0, -17.5, 46.0, 46.75], [-20.5, -19.0, 46.0, 46.75], [-20.2, -19.4, 44.8, 46.0], [-21.9, -20.65, 46.1, 46.7], [-22.65, -21.7, 44.85, 46.15], [-22.65, -22.15, 43.95, 44.8], [-18.85, -17.35, 42.55, 43.32], [-20.35, -18.85, 42.55, 43.32], [-18.85, -17.35, 43.32, 44.1], [-20.35, -18.85, 43.32, 44.1], [-21.5, -20.35, 42.8, 43.95], [-18.67, -16.03, 40.15, 40.65], [-19.2, -18.7, 40.2, 40.75], [-19.55, -18.85, 40.95, 41.65], [-19.78, -19.62, 40.15, 41.6], [-21.4, -19.75, 40.15, 40.9], [-22.65, -21.4, 40.15, 40.71], [-15.71, -15.2, 40.25, 40.9], [-15.65, -15.15, 41.2, 41.7], [-15.65, -15.2, 41.9, 42.7], [-15.61, -15.2, 42.75, 43.15], [-17.35, -15.75, 41.05, 42.35], [-15.65, -15.2, 46.15, 46.65]]};
(function(){
 [[BX0,-15,46.75,47.1],[BX0,-22.65,40,46.75]].forEach(([x0,x1,z0,z1])=>{solid(x0,x1,UH,H2,z0,z1,lam(0xd8d0bf),1,1).visible=false;}); // 칸막이·창 벽: 충돌·카메라 막기(모양은 모형에)
 RXN.box.forEach(b=>boxes.push({x0:b[0],x1:b[1],z0:b[2],z1:b[3],lv:1}));
 if(!THREE.GLTFLoader)return;
 new THREE.GLTFLoader().load('assets/rxn_lab.glb',gl=>{
  gl.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,map=m.map;
   if(map)map.encoding=THREE.LinearEncoding;
   const c=m.color.clone().convertLinearToSRGB();
   o.material=m.emissive&&m.emissive.r>.5?new THREE.MeshBasicMaterial({color:0xffffff}):new THREE.MeshLambertMaterial({map,color:map?0xffffff:c,side:m.side,emissive:m.name==='ceilT'?0x8a8a86:0,emissiveMap:m.name==='ceilT'?map:null});
   o.userData.dyn=1;});
  gl.scene.position.y=UH;scene.add(gl.scene);RXN.g=gl.scene;
 },undefined,e=>console.warn('RxN Lab 모형 불러오기 실패',e));
})();
function makeDoor(o){ // o:{hx,hz,dx,dz,w,h,y,lv,swingX,swingZ,mat,locked}
 const piv=new THREE.Group();piv.position.set(o.hx,o.y,o.hz);const base=Math.atan2(-o.dz,o.dx);piv.rotation.y=base;
 const leaf=new THREE.Mesh(new THREE.BoxGeometry(o.w,o.h,.06),o.mat||lam(0x8a6a4a));leaf.position.set(o.w/2,o.h/2,0);piv.add(leaf);
 const kn=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),lam(0xd9b45a));kn.position.set(o.w-.12,o.h*.47,.06);piv.add(kn);const kn2=kn.clone();kn2.position.z=-.06;piv.add(kn2);
 scene.add(piv);const perp=[-Math.sin(base),-Math.cos(base)];const sgn=Math.sign(perp[0]*o.swingX+perp[1]*o.swingZ)||1;
 const d={piv,base,sgn,open:0,cx:o.hx+o.dx*o.w/2,cz:o.hz+o.dz*o.w/2,lv:o.lv,locked:!!o.locked};doors.push(d);return d;}
const glassDoorM=lam(0xc9b48e);
// 정문: 유리 자동문 (양쪽으로 미끄러져 열림, 사람이 가까이 오면). 움직임은 메인 루프의 doors 갱신에서 sdoors도 같이
const sdoors=[];
{const gl=new THREE.MeshLambertMaterial({color:0xbfe3ee,transparent:true,opacity:.32,depthWrite:false}),fr=lam(0x9aa3ab),zz=BZ0+T+.06;
 [-1,1].forEach(k=>{const g=new THREE.Group();g.userData.dyn=1;
  const pane=new THREE.Mesh(new THREE.BoxGeometry(1.56,2.84,.03),gl);pane.position.y=1.45;g.add(pane);
  for(const x of [-.79,.79]){const v=new THREE.Mesh(new THREE.BoxGeometry(.05,2.9,.06),fr);v.position.set(x,1.45,0);g.add(v);}
  for(const y of [.03,2.88]){const h=new THREE.Mesh(new THREE.BoxGeometry(1.62,.06,.06),fr);h.position.set(0,y,0);g.add(h);}
  const hd=new THREE.Mesh(new THREE.BoxGeometry(.04,.5,.05),fr);hd.position.set(-k*.66,1.1,.05);g.add(hd);
  g.position.set(k*.8,0,zz);scene.add(g);sdoors.push({g,k,open:0,cx:0,cz:zz,lv:0});});
 const head=new THREE.Mesh(new THREE.BoxGeometry(3.4,.22,.18),fr);head.position.set(0,3.0,zz);scene.add(head);
 const eye=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.05),new THREE.MeshBasicMaterial({color:0x5dff8a}));eye.position.set(0,2.88,zz+.1);scene.add(eye);
 const lab=new THREE.Mesh(new THREE.PlaneGeometry(.9,.18),lam(0xffffff,{map:canvasTex(256,52,(g,w,h)=>{g.fillStyle='#1c1c1e';g.fillRect(0,0,w,h);g.fillStyle='#ffd9a0';g.font='bold 26px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('자동문 AUTO',w/2,h/2+1);})}));
 lab.position.set(0,1.55,zz-.03);lab.rotation.y=Math.PI;scene.add(lab);}

