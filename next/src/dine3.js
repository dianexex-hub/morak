// ================= 🏮 노곤 우걱우걱 분위기 (2026-12-30) =================
// 식당(x ±12, z 52~75.7, 천장 H1=3.7)이 밋밋해서 따뜻한 색만 덧붙임(밝기는 올리지 않음).
//  1) 벽 아래 어두운 호두나무 판벽(돋을무늬 판 + 위쪽 테두리 몰딩)  2) 붓글씨 현판 3개 + 족자 2개(+붉은 낙관)
//  3) 천장 검은 들보 4줄  4) 식탁 위 한지 등 6개(낮엔 은은, 밤엔 또렷. 점광원은 늘리지 않음)
// 전부 정적 도형 + 캔버스 그림 1~2장씩이라 가볍다. 평상·음식·충돌은 건드리지 않음.
{const WZ0=52.18,WZ1=75.7,WX=11.82,PH=1.1;
 const wood=lam(0x2c1a10);
 // ---- 1) 판벽 ----
 const panelTex=canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#3b2416';g.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){g.fillStyle=`rgba(${rnd(0,1)<.5?'20,10,4':'96,62,36'},${rnd(.05,.16)})`;g.fillRect(rnd(0,w),0,rnd(1,3),h);}
  g.fillStyle='#2e1c10';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle=`rgba(${rnd(0,1)<.5?'12,6,2':'110,72,42'},${rnd(.05,.13)})`;g.fillRect(rnd(0,w),0,rnd(1,2.5),h);}
  const m=16;g.fillStyle='#4a2f1c';g.fillRect(m,m,w-2*m,h-2*m);
  for(let i=0;i<50;i++){g.fillStyle=`rgba(${rnd(0,1)<.5?'20,10,4':'120,80,48'},${rnd(.05,.12)})`;g.fillRect(rnd(m,w-m),m,rnd(1,2.5),h-2*m);}
  g.fillStyle='#6a4228';g.fillRect(m,m,w-2*m,5);g.fillRect(m,m,5,h-2*m);          // 위·왼 모서리 빛
  g.fillStyle='#1c0f07';g.fillRect(m,h-m-5,w-2*m,5);g.fillRect(w-m-5,m,5,h-2*m);  // 아래·오른 모서리 그늘
  g.strokeStyle='#150b05';g.lineWidth=5;g.strokeRect(m-4,m-4,w-2*m+8,h-2*m+8);});
 const pmat=len=>{const t=panelTex.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(len/PH)),1);return lam(0xffffff,{map:t});};
 const railG=new THREE.BoxGeometry(1,.05,.09);
 // 벽 따라 판 하나: (cx,cz)=중심, len=길이, ry=벽을 마주 보는 방향
 const panel=(cx,cz,len,ry,nx,nz)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(len,PH),pmat(len));p.position.set(cx,PH/2,cz);p.rotation.y=ry;scene.add(p);
  const r=new THREE.Mesh(railG,wood);r.scale.set(len,1,1);r.position.set(cx+nx*.03,PH+.02,cz+nz*.03);r.rotation.y=ry;scene.add(r);
  const sk=new THREE.Mesh(railG,wood);sk.scale.set(len,1.6,.8);sk.position.set(cx+nx*.025,.04,cz+nz*.025);sk.rotation.y=ry;scene.add(sk);};
 panel(-WX,(WZ0+WZ1)/2,WZ1-WZ0,Math.PI/2,1,0);           // 서쪽 벽
 panel(WX,(WZ0+WZ1)/2,WZ1-WZ0,-Math.PI/2,-1,0);          // 동쪽 벽
 for(const [a,b] of [[-11.85,-4.5],[-2.5,-.62],[.62,2.5],[4.5,11.85]])panel((a+b)/2,WZ0,b-a,0,0,1); // 북쪽 벽(문 사이사이)
 // ---- 2) 현판·족자 ----
 const inkSeal=(g,x,y,s)=>{g.fillStyle='#b3261e';g.beginPath();g.roundRect?g.roundRect(x,y,s,s,s*.12):g.rect(x,y,s,s);g.fill();
  g.fillStyle='#f6dcc8';g.font=`${s*.46}px "SgYeonsung",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('노',x+s*.3,y+s*.3);g.fillText('곤',x+s*.7,y+s*.3);g.fillText('우',x+s*.3,y+s*.72);g.fillText('걱',x+s*.7,y+s*.72);};
 // 붓글씨: 글자마다 크기·높이를 조금씩 달리하고, 마른 붓 자국(가는 가로줄)을 지움
 const brush=(txt,w,h,col,vert)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  const ch=[...txt.replace(/ /g,'')],n=ch.length;g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';
  const fs=vert?Math.min(w*.8,h/n*.88):Math.min(h*.72,w/n*.92);
  ch.forEach((t,i)=>{const j=1+((i*37%7)-3)*.025;g.font=`${fs*j}px "SgYeonsung","SgJua",serif`;
   if(vert)g.fillText(t,w/2+((i*11%5)-2)*2,h*(i+.5)/n+((i*13%5)-2)*2);else g.fillText(t,w*(i+.5)/n,h/2+((i*13%5)-2)*h*.012);});
  g.globalCompositeOperation='destination-out';
  for(let i=0;i<(vert?70:110);i++){g.fillStyle=`rgba(0,0,0,${rnd(.25,.6)})`;if(vert)g.fillRect(rnd(0,w),rnd(0,h),rnd(.6,1.6),rnd(8,40));else g.fillRect(rnd(0,w),rnd(0,h),rnd(14,70),rnd(.8,1.8));}
  return c;};
 const boardTex=(txt,w,h,fg)=>canvasTexF(w,h,(g,W,H)=>{
  g.fillStyle='#2a190f';g.fillRect(0,0,W,H);for(let i=0;i<120;i++){g.fillStyle=`rgba(${rnd(0,1)<.5?'10,4,0':'110,72,40'},${rnd(.05,.14)})`;g.fillRect(0,rnd(0,H),W,rnd(1,2.5));}
  g.strokeStyle='#8a6a3a';g.globalAlpha=.55;g.lineWidth=4;g.strokeRect(14,14,W-28,H-28);g.globalAlpha=1;
  g.drawImage(brush(txt,W-120,H-50,fg,false),40,25);inkSeal(g,W-88,H-92,56);},['SgYeonsung','SgJua']);
 const scrollTex=(txt,w,h)=>canvasTexF(w,h,(g,W,H)=>{
  g.fillStyle='#e6d6b0';g.fillRect(0,0,W,H);for(let i=0;i<260;i++){g.fillStyle=`rgba(${rnd(0,1)<.6?'120,92,50':'255,248,226'},${rnd(.04,.1)})`;g.fillRect(rnd(0,W),rnd(0,H),rnd(1,3),rnd(6,26));}
  g.fillStyle='#5a3a22';g.fillRect(0,0,W,10);g.fillRect(0,H-10,W,10);
  g.drawImage(brush(txt,W-50,H-130,'#16110d',true),25,40);inkSeal(g,W-80,H-100,44);},['SgYeonsung','SgJua']);
 // 가로 현판: (cx,cy,cz)=벽 앞 중심, ry=바라보는 방향
 const plaque=(txt,w,h,cx,cy,cz,ry,fg)=>{const G=new THREE.Group();
  G.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(w+.1,h+.1,.05),wood),{}));
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),lam(0xffffff,{map:boardTex(txt,Math.round(w*400),Math.round(h*400),fg||'#e9c986')}));f.position.z=.028;G.add(f);
  for(const sx of [-.34,.34]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.32,5),wood);c.position.set(sx*w,h/2+.15,-.01);G.add(c);}   // 매다는 끈
  G.position.set(cx,cy,cz);G.rotation.y=ry;scene.add(G);};
 const scroll=(txt,w,h,cx,cy,cz,ry)=>{const G=new THREE.Group();
  const f=new THREE.Mesh(new THREE.PlaneGeometry(w,h),lam(0xffffff,{map:scrollTex(txt,Math.round(w*380),Math.round(h*380))}));f.position.z=.012;G.add(f);
  for(const y of [h/2,-h/2]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,w+.12,8),wood);r.rotation.z=Math.PI/2;r.position.set(0,y,.016);G.add(r);}
  const k=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.35,4),wood);k.position.set(0,h/2+.17,.01);G.add(k);
  G.position.set(cx,cy,cz);G.rotation.y=ry;scene.add(G);};
 plaque('우걱우걱',2.1,.66,0,3.0,54.64,0);
 scroll('밥이 보약',.62,1.62,-1.56,1.95,WZ0+.03,0);
 scroll('맛있게 드세요',.62,1.95,1.56,2.1,WZ0+.03,0);
 plaque('밥심이 최고',1.9,.6,WX-.03,2.75,57,-Math.PI/2);
 plaque('한 그릇 뚝딱',1.9,.6,-WX+.03,2.75,72,Math.PI/2);
 // ---- 3) 천장 들보 ----
 const beam=new THREE.BoxGeometry(23.6,.2,.26),bmat=lam(0x33200f);
 for(const z of [55.4,57.5,64,69.5]){const b=new THREE.Mesh(beam,bmat);b.position.set(0,3.6,z);scene.add(b);}
 // ---- 4) 한지 등 ----
 const lanTex=canvasTex(128,128,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#d9a35a');gr.addColorStop(.5,'#f7d89a');gr.addColorStop(1,'#d9a35a');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=8){g.fillStyle='rgba(120,70,20,.35)';g.fillRect(x,0,1.5,h);}
  for(let i=0;i<120;i++){g.fillStyle=`rgba(255,250,226,${rnd(.04,.12)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(2,9));}
  g.fillStyle='rgba(110,60,20,.5)';g.fillRect(0,h*.42,w,2);g.fillRect(0,h*.58,w,2);});
 const prof=[[.1,.22],[.17,.2],[.23,.12],[.25,0],[.23,-.12],[.17,-.2],[.1,-.22]].map(([r,y])=>new THREE.Vector2(r,y));
 const lanG=new THREE.LatheGeometry(prof,14),capG=new THREE.CylinderGeometry(.09,.09,.04,10),cordG=new THREE.CylinderGeometry(.007,.007,1,4);
 const lanM=new THREE.MeshBasicMaterial({map:lanTex,color:0x999999});lanM.userData.keep=1;
 const gl=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,200,120,.9)');r.addColorStop(.35,'rgba(255,170,80,.3)');r.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=r;g.fillRect(0,0,w,h);});
 const glM=new THREE.SpriteMaterial({map:gl,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.1});
 let first=null;
 for(const x of [-7,0,7])for(const z of [57.5,64]){const y=2.85,g=new THREE.Mesh(lanG,lanM);g.position.set(x,y,z);g.userData.dyn=1;scene.add(g);if(!first)first=g;
  for(const dy of [.23,-.23]){const c=new THREE.Mesh(capG,wood);c.position.set(x,y+dy,z);c.userData.dyn=1;scene.add(c);}
  const cd=new THREE.Mesh(cordG,wood);cd.scale.y=3.6-(y+.25);cd.position.set(x,(3.6+y+.25)/2,z);scene.add(cd);
  const s=new THREE.Sprite(glM);s.position.set(x,y,z);s.scale.set(3.4,3.4,1);s.userData.dyn=1;scene.add(s);}
 first.onBeforeRender=()=>{const n=(typeof nightF==='number')?nightF:0;lanM.color.setScalar(.82+.18*n);glM.opacity=.07+.3*n;};
}
