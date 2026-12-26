// ================= B1 찜질방 (3x) =================
const RH=3.4; // room wall height
const hallWall=lam(0xc99a63);
// perimeter walls
solid(BBX0,BBX1,Y1,-.3,BBZ0,BBZ0+T,hallWall,1,-1);
solid(BBX0,-1.25,Y1,-.3,BBZ1-T,BBZ1,hallWall,1,-1);solid(1.25,BBX1,Y1,-.3,BBZ1-T,BBZ1,hallWall,1,-1); // 가운데 x±1.25는 엘리베이터 칸이 벽 안으로 들어옴(2026-12-26)
solid(BBX0,BBX0+T,Y1,-.3,BBZ0,BBZ1,hallWall,1,-1);
solid(BBX1-T,BBX1,Y1,-.3,BBZ0,BBZ1,hallWall,1,-1);
// ceilings outside the 1F footprint
const ceilM=lam(0x8a6a4a);
// (지하 천장은 1층 바닥판이 덮음)
// floor 장판
const jangTex=canvasTex(256,256,(g)=>{g.fillStyle='#c08a4a';g.fillRect(0,0,256,256);g.strokeStyle='rgba(120,70,20,.28)';g.lineWidth=2;for(let i=0;i<=256;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(256,i);g.stroke();}for(let k=0;k<300;k++){g.fillStyle=`rgba(255,240,200,${Math.random()*.08})`;g.fillRect(Math.random()*256,Math.random()*256,4,1);}},[12,6]);
const b1floor=new THREE.Mesh(new THREE.PlaneGeometry(BBX1-BBX0,BBZ1-BBZ0,24,12),lam(0xffffff,{map:jangTex}));b1floor.rotation.x=-Math.PI/2;b1floor.position.set(0,Y1,(BBZ0+BBZ1)/2);scene.add(b1floor);
// hall lights
const hallLights=[[-12,40],[4,38],[0,48.5],[-18,40]].map(([x,z])=>{const l=new THREE.PointLight(0xffd9a8,1.1,16,2);l.position.set(x,-.9,z);scene.add(l);plane(1,1,glowM,x,-.31,z).rotation.x=Math.PI/2;return l;});
// room texture painters
function texWalls(kind){return canvasTex(512,256,(g,w,h)=>{
 if(kind==='clay'){g.fillStyle='#a8602c';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${Math.random()<.5?60:220},${Math.random()<.5?30:140},20,${Math.random()*.12})`;g.beginPath();g.arc(Math.random()*w,Math.random()*h,rnd(2,10),0,7);g.fill();}}
 else if(kind==='love'){g.fillStyle='#b8243e';g.fillRect(0,0,w,h);g.fillStyle='rgba(255,170,190,.5)';for(let y=20;y<h;y+=48)for(let x=(y/48%2)*24+12;x<w;x+=48){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-14,-6,-6,-16,0,-8);g.bezierCurveTo(6,-16,14,-6,0,6);g.fill();g.restore();}}
 else if(kind==='salt'){g.fillStyle='#d98a7a';g.fillRect(0,0,w,h);const bw=64,bh=32;for(let r=0;r<h/bh;r++)for(let c=-1;c<w/bw+1;c++){const x=c*bw+(r%2?bw/2:0),y=r*bh;const hue=8+Math.random()*18,l=62+Math.random()*16;g.fillStyle=`hsl(${hue},70%,${l}%)`;g.fillRect(x+2,y+2,bw-4,bh-4);g.fillStyle=`rgba(255,255,255,${Math.random()*.25})`;g.fillRect(x+6,y+5,bw*.5,4);}}
 else if(kind==='hinoki'){for(let x=0;x<w;x+=32){const v=210+Math.random()*25|0;g.fillStyle=`rgb(${v},${v*.84|0},${v*.6|0})`;g.fillRect(x,0,32,h);g.strokeStyle='rgba(140,100,50,.25)';g.lineWidth=1;for(let k=0;k<5;k++){g.beginPath();const xx=x+rnd(3,29);g.moveTo(xx,0);g.bezierCurveTo(xx+rnd(-5,5),h*.3,xx+rnd(-5,5),h*.7,xx+rnd(-4,4),h);g.stroke();}g.fillStyle='rgba(120,80,40,.35)';g.fillRect(x,0,2,h);}}
 else if(kind==='jade'){g.fillStyle='#2f7a5a';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const r=rnd(5,13);const x=Math.random()*w,y=Math.random()*h;const c=['#3fa078','#5cc095','#1e5a40','#9ad8b8','#e8f0e8','#7a5aa0','#c8a050'][(Math.random()*7)|0];g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*rnd(.6,1),rnd(0,3),0,7);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(x-r*.3,y-r*.3,r*.25,0,7);g.fill();}}
 else if(kind==='tile'){g.fillStyle='#9fb3bb';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){const v=200+Math.random()*25|0;g.fillStyle=`rgb(${v-20},${v},${v+8})`;g.fillRect(x+2,y+2,28,28);}}
});}
const rooms=[];
function makeRoom(o){ // o:{key,name,x0,x1,z0,z1,door:'n'|'s',kind,floorCol,temp,sub,light}
 const {x0,x1,z0,z1}=o,cx=(x0+x1)/2,dw=1.2,t=.2;const wt=texWalls(o.kind);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.repeat.set((x1-x0)/4,1);
 const wm=o.kind==='salt'||o.kind==='jade'?lam(0xffffff,{map:wt,emissive:0xffffff,emissiveMap:wt,emissiveIntensity:o.kind==='salt'?.55:.25}):lam(0xffffff,{map:wt});
 const wtz=wt.clone();wtz.needsUpdate=true;wtz.wrapS=wtz.wrapT=THREE.RepeatWrapping;wtz.repeat.set((z1-z0)/4,1);
 const wmz=o.kind==='salt'||o.kind==='jade'?lam(0xffffff,{map:wtz,emissive:0xffffff,emissiveMap:wtz,emissiveIntensity:o.kind==='salt'?.55:.25}):lam(0xffffff,{map:wtz});
 const fz=o.door==='n'?z1:z0,bz=o.door==='n'?z0:z1;
 // front wall with door gap (hall side colour outside via thin inner liner)
 solid(x0,cx-dw/2,Y1,Y1+RH,fz-t/2,fz+t/2,wm,1,-1);solid(cx+dw/2,x1,Y1,Y1+RH,fz-t/2,fz+t/2,wm,1,-1);solid(cx-dw/2,cx+dw/2,Y1+2.25,Y1+RH,fz-t/2,fz+t/2,wm,1);
 // back (inner liner on basement wall)
 if(o.door==='n')solid(x0,x1,Y1,Y1+RH,z0,z0+.05,wm,0);else solid(x0,x1,Y1,Y1+RH,z1-.05,z1,wm,0);
 // side walls
 [x0,x1].forEach(x=>solid(x-t/2,x+t/2,Y1,Y1+RH,Math.min(z0,z1),Math.max(z0,z1),wmz,1,-1));
 // ceiling
 solid(x0,x1,Y1+RH,Y1+RH+.15,z0,z1,lam(o.kind==='love'?0x8a1a30:o.kind==='salt'?0xc87868:0x6a5040),1);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),lam(o.floorCol));fl.rotation.x=-Math.PI/2;fl.position.set(cx,Y1+.012,(z0+z1)/2);scene.add(fl);o.fl=fl;
 plane(.9,.9,glowM,cx,Y1+RH-.01,(z0+z1)/2).rotation.x=Math.PI/2;
 // door (swings into the room)
 const inward=o.door==='n'?-1:1;
 makeDoor({hx:cx-dw/2,hz:fz,dx:1,dz:0,w:dw,h:2.2,y:Y1,lv:-1,swingX:0,swingZ:inward,mat:lam(o.doorCol||0x8a6a4a)});
 // exit signs both sides + name plate outside
 const out=-inward;exitSign(cx,Y1+2.55,fz+out*(t/2+.02),out>0?0:Math.PI);exitSign(cx,Y1+2.55,fz-out*(t/2+.02),out>0?Math.PI:0);
 plane(2.0,.5,signMat(o.name,'#3a2a20','#ffd9a0',640,160,o.name.length>9?50:60),cx+1.75,Y1+1.85,fz+out*(t/2+.02),out>0?0:Math.PI);
 if(o.light){const l=new THREE.PointLight(o.light,1.6,9,2);l.position.set(cx,Y1+2.4,(z0+z1)/2);scene.add(l);o.pl=l;}
 o.wm=wm;o.wmz=wmz;o.cx=cx;o.cz=(z0+z1)/2;rooms.push(o);return o;}
const rA=makeRoom({key:'kiln',name:'불가마 · 75℃',x0:BBX0+T,x1:-16.2,z0:BBZ0+T,z1:34.6,door:'n',kind:'clay',floorCol:0x7a4a2a,temp:'75℃',light:0xff7a30,doorCol:0x6a3a1e,sub:'황토가 뜨끈뜨끈… 오래 있진 마세요'});
const rB=makeRoom({key:'love',name:'사랑방',x0:-16.2,x1:-8.6,z0:BBZ0+T,z1:34.6,door:'n',kind:'love',floorCol:0xd86a7a,light:0xff4060,doorCol:0xa02040,sub:'사랑의 온도 ∞℃ · 숨이 턱 막혀요'});
const rC=makeRoom({key:'salt',name:'Alaska Pink Salt 방',x0:-8.6,x1:-1.0,z0:BBZ0+T,z1:34.6,door:'n',kind:'salt',floorCol:0xf0c8c0,doorCol:0xc07a6a,sub:'분홍 소금벽이 은은하게 빛나요 · 52℃'});
const rD=makeRoom({key:'hinoki',name:'편백열방 · 58℃',x0:12.3,x1:BBX1-T,z0:BBZ0+T,z1:34.6,door:'n',kind:'hinoki',floorCol:0xd8b47e,doorCol:0xb08a5a,sub:'편백 향 가득… 숲속에 온 것 같아요'});
const rE=makeRoom({key:'jade',name:'옥보석방 · 48℃',x0:BBX0+T,x1:-13.5,z0:45.4,z1:BBZ1-T,door:'s',kind:'jade',floorCol:0x3a8a66,doorCol:0x2f6a4a,sub:'옥과 천연석이 반짝반짝'});
const rF=makeRoom({key:'wet',name:'습식사우나 · 45℃',x0:13.5,x1:BBX1-T,z0:45.4,z1:BBZ1-T,door:'s',kind:'tile',floorCol:0xb8c8cc,doorCol:0x9ab0b8,sub:'습도 90% · 앞이 잘 안 보여요'});
// 불가마 inner dome + embers
{const gap=1.1,pS=Math.PI/2+gap/2;const dome=new THREE.Mesh(new THREE.SphereGeometry(2.9,26,12,pS,Math.PI*2-gap,0,Math.PI/2),lam(0x9a5028,{side:THREE.DoubleSide}));dome.scale.y=.98;dome.position.set(rA.cx,Y1,rA.cz);scene.add(dome);blockers.push(dome);for(let a=pS;a<=pS+Math.PI*2-gap;a+=.3)circles.push({x:rA.cx-Math.cos(a)*2.9,z:rA.cz+Math.sin(a)*2.9,r:.3,lv:-1});
 const ember=new THREE.Mesh(new THREE.CircleGeometry(1.4,24),new THREE.MeshBasicMaterial({color:0x6a2a10}));ember.rotation.x=-Math.PI/2;ember.position.set(rA.cx,Y1+.02,rA.cz-.5);scene.add(ember);
 for(let k=0;k<14;k++){const e=new THREE.Mesh(new THREE.SphereGeometry(rnd(.06,.12),6,5),new THREE.MeshBasicMaterial({color:0xff6a1a}));e.position.set(rA.cx+rnd(-1,1),Y1+.05,rA.cz-.5+rnd(-1,1));scene.add(e);}}
// 사랑방: cushions + low table + heart lamp
{const cushM=lam(0xffd0dc);for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.BoxGeometry(.6,.1,.6),cushM);c.position.set(rB.cx+(k%2?1:-1)*1.1,Y1+.05,rB.cz+(k<2?-1:1)*.9);scene.add(c);}
 solid(rB.cx-.6,rB.cx+.6,Y1,Y1+.38,rB.cz-.4,rB.cz+.4,lam(0x6a2a1e));
 const hs=new THREE.Shape();hs.moveTo(0,-.35);hs.bezierCurveTo(-.6,.05,-.3,.45,0,.18);hs.bezierCurveTo(.3,.45,.6,.05,0,-.35);
 const heart=new THREE.Mesh(new THREE.ShapeGeometry(hs),new THREE.MeshBasicMaterial({color:0xff5a7a,side:THREE.DoubleSide}));heart.position.set(rB.cx,Y1+2.2,BBZ0+T+.25);heart.scale.setScalar(1.6);scene.add(heart);}
// 편백열방: logs
{const logGeo=new THREE.CylinderGeometry(.13,.13,1.8,10);const logM=lam(0xc9a06a);const n=64;const logs=new THREE.InstancedMesh(logGeo,logM,n);let i=0;
 for(let row=0;row<4;row++)for(let c=0;c<2;c++)for(let k=0;k<5;k++){dm.position.set(rD.x0+1.1+k*1.9,Y1+.13+row*.24,BBZ0+T+.18+c*.26+(row%2)*.06);dm.rotation.set(0,0,Math.PI/2);dm.updateMatrix();logs.setMatrixAt(i++,dm.matrix);}
 for(let row=0;row<3;row++)for(let c=0;c<3;c++){dm.position.set(rD.x1-.2-c*.26,Y1+.13+row*.24,30.8);dm.rotation.set(Math.PI/2,0,0);dm.updateMatrix();logs.setMatrixAt(i++,dm.matrix);}
 for(;i<0;i++){dm.position.set(rnd(rD.x0+1,rD.x1-1.5),Y1+.13,rnd(30.5,32.2));dm.rotation.set(0,rnd(0,3),Math.PI/2);dm.updateMatrix();logs.setMatrixAt(i,dm.matrix);}
 logs.count=i;scene.add(logs);
 const cubeM=lam(0xe6c48e);const cubes=new THREE.InstancedMesh(new THREE.BoxGeometry(.14,.14,.14),cubeM,44);for(let k=0;k<44;k++){dm.position.set(rnd(rD.x0+.6,rD.x1-.6),Y1+.07,rnd(BBZ0+T+.5,34.2));dm.rotation.set(rnd(0,1),rnd(0,3),rnd(0,1));dm.updateMatrix();cubes.setMatrixAt(k,dm.matrix);}scene.add(cubes);
 solid(rD.x0+.3,rD.x1-.3,Y1,Y1+.42,32.6,33.2,woodMat);}
// 옥보석방: sparkles
const sparkU={t:shared.t};let sparkPts;
{const N=420,P=new Float32Array(N*3),PH=new Float32Array(N);for(let i=0;i<N;i++){const side=Math.random();let x,z;if(side<.4){x=rnd(rE.x0+.2,rE.x1-.2);z=BBZ1-T-.12;}else if(side<.7){x=rE.x0+.12;z=rnd(45.6,BBZ1-.4);}else{x=rE.x1-.12;z=rnd(45.6,BBZ1-.4);}P[i*3]=x;P[i*3+1]=Y1+rnd(.2,RH-.1);P[i*3+2]=z;PH[i]=Math.random();}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(P,3));gg.setAttribute('ph',new THREE.BufferAttribute(PH,1));
 sparkPts=new THREE.Points(gg,new THREE.ShaderMaterial({uniforms:sparkU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute float ph;uniform float t;varying float a;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float s=pow(max(sin(t*1.7+ph*40.),0.),10.);a=.25+s;gl_PointSize=(3.+16.*s)*(6./-mv.z);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying float a;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float c=smoothstep(.5,0.,d)+smoothstep(.06,0.,abs(q.x))*smoothstep(.5,0.,abs(q.y))+smoothstep(.06,0.,abs(q.y))*smoothstep(.5,0.,abs(q.x));gl_FragColor=vec4(vec3(.85,1.,.9)*c,c*a);}'}));scene.add(sparkPts);
 solid(rE.x0+.4,rE.x1-.4,Y1,Y1+.3,BBZ1-T-1.2,BBZ1-T-.4,lam(0x3a7a5a));}
// 습식사우나: tiered benches + steam
{solid(rF.x0+.4,rF.x1-.4,Y1,Y1+.45,BBZ1-T-2.0,BBZ1-T-1.2,woodMat);solid(rF.x0+.4,rF.x1-.4,Y1,Y1+.9,BBZ1-T-1.2,BBZ1-T-.3,woodMat);
 for(let i=0;i<26;i++)steam.push({s:mkSprite(),life:Math.random(),sp:rnd(.08,.15),x:rnd(rF.x0+.5,rF.x1-.5),z:rnd(45.8,BBZ1-.6),drift:rnd(-.4,.4),kind:3});}
// hall: mats, shop, TV, signs
const mats=[];const matCols=[0x9b7fb3,0x8a6a54];
[4.5,7.5,10.5].forEach((x,i)=>[47.2,50.2].forEach((z,j)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.1,.06,2),lam(matCols[(i+j)%2]));m.position.set(x,Y1+.03,z);scene.add(m);
 const pil=new THREE.Mesh(new THREE.BoxGeometry(.45,.16,.22),woodMat);pil.position.set(x,Y1+.14,z-.8);scene.add(pil);mats.push({x,z});}));
solid(.5,6.8,Y1,Y1+1,BBZ0+T,29.8,woodMat,0,-1);
solid(5.6,7.0,Y1,Y1+2,BBZ0+T,29.1,lam(0xeeeeea));
plane(1.1,1.6,new THREE.MeshBasicMaterial({color:0xdff3ff}),6.3,Y1+1.05,29.12);
for(let k=0;k<8;k++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.28,10),lam([0xb5784a,0xf3d36b,0xefe3c4,0x86ad55][k%4]));b.position.set(.9+k*.4,Y1+1.14,29.4);scene.add(b);}
{const eg=new THREE.SphereGeometry(.09,10,8),em=lam(0x8a5a36);for(let k=0;k<9;k++){const e=new THREE.Mesh(eg,em);e.scale.set(1,1.25,1);e.position.set(4.3+(k%3)*.18,Y1+1.08+Math.floor(k/3)*.05,29.15+Math.floor(k/3)*.15);scene.add(e);}}
plane(4.2,.7,signMat('💃 울랄라! 스낵바 · 본점','#ffd23a','#d0201a',900,150,60),3.6,Y1+2.6,BBZ0+T+.02);
const tvC=document.createElement('canvas');tvC.width=192;tvC.height=108;const tvG=tvC.getContext('2d');const tvTex=new THREE.CanvasTexture(tvC);
solid(-9.1,-5.9,Y1+1.1,Y1+2.9,BBZ1-T-.12,BBZ1-T,lam(0x111111)); // 엘리베이터가 가운데로 들어와 TV는 왼쪽 벽으로
plane(3,1.7,new THREE.MeshBasicMaterial({map:tvTex}),-7.5,Y1+2.0,BBZ1-T-.13,Math.PI);
const TVN=['오늘 밤 전국 첫눈 소식','귤탕 오픈! 오렌지 쥬스 주의보','속보: 626호 개발자 아직 출근 전','세신 사장님 행방 묘연','사랑방 실내온도 측정 불가'];
function drawTV(t){const h=(t*15)%360;tvG.fillStyle=`hsl(${h},40%,40%)`;tvG.fillRect(0,0,192,108);tvG.fillStyle=`hsl(${(h+50)%360},55%,70%)`;tvG.beginPath();tvG.arc(96+Math.sin(t*.7)*45,44+Math.cos(t)*12,20,0,7);tvG.fill();tvG.fillStyle='rgba(0,0,0,.6)';tvG.fillRect(0,80,192,28);tvG.fillStyle='#fff';tvG.font='bold 12px sans-serif';tvG.fillText('노곤TV · '+TVN[Math.floor(t/6)%TVN.length],6,99);tvTex.needsUpdate=true;}
plane(2.6,.6,signMat('찜질방','#3a2a20','#ffd9a0'),9.65,Y1+3.0,43.68,Math.PI);
plane(2.4,.55,signMat('↑ 1층 로비','#3a2a20','#ffd9a0'),9.65,Y1+2.3,SZ1+.02,0);

// ================= outdoor shop =================
const shop=new THREE.Group();
[[new THREE.BoxGeometry(5,2.8,.2),lam(0x6b513c),0,1.4,-1.3],[new THREE.BoxGeometry(3.6,1,.9),woodMat,0,.5,.5],[new THREE.BoxGeometry(1.3,2,.8),lam(0xeeeeea),1.7,1,-.7],[new THREE.BoxGeometry(5.6,.2,3.2),darkWood,0,2.9,0]].forEach(([g,m,x,y,z])=>{const me=new THREE.Mesh(g,m);me.position.set(x,y,z);shop.add(me);});
{const fg=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.6),new THREE.MeshBasicMaterial({color:0xdff3ff}));fg.position.set(1.7,1.05,-.29);shop.add(fg);
 const ss=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),signMat('💃 울랄라! 스낵바 · 야외점','#ffd23a','#d0201a',768,192,52));ss.position.set(0,2.45,1.62);shop.add(ss);
 for(let k=0;k<6;k++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.3,10),lam([0xb5784a,0xf3d36b,0xefe3c4,0x86ad55][k%4]));b.position.set(-1.2+k*.3,1.15,.5);shop.add(b);}}
shop.position.set(-18,0,10);shop.rotation.y=Math.PI/2;scene.add(shop);
circles.push({x:-18.2,z:10,r:2.3,lv:0});
const benchO=new THREE.Mesh(new THREE.BoxGeometry(3,.45,.7),woodMat);benchO.position.set(-12.6,.35,12.6);scene.add(benchO);circles.push({x:-12.6,z:12.6,r:1,lv:0});
const shops=[{x:-15.6,z:10,lv:0,r:3.4,k:'out'},{x:3.6,z:31.0,lv:-1,r:2.6,k:'main'},{x:41.8,z:29.4,lv:0,r:2.4,k:'wing'}]; // 💃 울랄라! 스낵바: 야외점 · 본점(찜질방) · 쉼터점(동쪽 한옥)

// ================= 🏸 v4.2 배드민턴 잘치는 성민서상 (statue, 예전 노지감귤상 자리·받침대 그대로) =================
const ST={x:-8.5,z:22.5};
// 2026-12-09 노곤: 성민서상 삭제(받침대 포함) — 코드만 남기고 안 그림
if(0){const gran=lam(0xd4cfc4),granD=lam(0xb9b3a6);
 const plat=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.2,.3,24),granD);plat.position.set(ST.x,.15,ST.z);scene.add(plat);
 const plat2=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,2.2),gran);plat2.position.set(ST.x,.55,ST.z);scene.add(plat2);
 const pedTex=canvasTex(128,512,(g,w,h)=>{g.fillStyle='#d8d3c8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,110,95,.45)';g.lineWidth=2;for(let y=0;y<h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}for(let k=0;k<400;k++){g.fillStyle=`rgba(${Math.random()<.5?60:255},${Math.random()<.5?60:255},60,${Math.random()*.08})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}});
 const ped=new THREE.Mesh(new THREE.BoxGeometry(1.4,4.2,1.4),lam(0xffffff,{map:pedTex}));ped.position.set(ST.x,.8+2.1,ST.z);scene.add(ped);blockers.push(ped);
 const cap=new THREE.Mesh(new THREE.BoxGeometry(1.6,.2,1.6),gran);cap.position.set(ST.x,5.1,ST.z);scene.add(cap);
 const txt=canvasTex(128,1024,(g,w,h)=>{g.clearRect(0,0,w,h);const s='배드민턴 잘치는 성민서상';const chars=[...s];let y=52;g.textAlign='center';g.textBaseline='middle';
  chars.forEach(ch=>{if(ch===' '){y+=34;return;}g.font='bold 68px serif';g.fillStyle='#7a5a14';g.fillText(ch,w/2+2,y+2);g.fillStyle='#e0b444';g.fillText(ch,w/2,y);y+=77;});});
 const tp2=new THREE.Mesh(new THREE.PlaneGeometry(.55,4.0),new THREE.MeshLambertMaterial({map:txt,transparent:true}));tp2.position.set(ST.x,2.95,ST.z-.705);tp2.rotation.y=Math.PI;scene.add(tp2);
 // 청동 성민서: 라켓 들고 점프 스파이크(스매시) — 공중에 뜬 몸, 앞발 끝만 청동 받침에 닿음. 앞(+z)이 탕 쪽
 const bz=lam(0x4a4636,{emissive:0x0e0d08}),bz2=lam(0x3a3a2c),bzG=lam(0x8a7434,{emissive:0x2a2208});const F=new THREE.Group();F.position.set(ST.x,5.2,ST.z);F.rotation.y=Math.PI;
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),_u=V(0,1,0);
 const seg=(a,b,r0,r1,m,cap)=>{const d=b.clone().sub(a),L=d.length();const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,L,10),m||bz);c.position.copy(a).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(_u,d.normalize());F.add(c);
  if(cap!==0){const j=new THREE.Mesh(new THREE.SphereGeometry(r1*1.02,10,8),m||bz);j.position.copy(b);F.add(j);}return c;};
 const ball=(p,r,m,sx,sy,sz)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m||bz);o.position.copy(p);if(sx)o.scale.set(sx,sy,sz);F.add(o);return o;};
 // 받침(작은 청동 원판 + 발끝을 받치는 소용돌이 기둥)
 const disc=new THREE.Mesh(new THREE.CylinderGeometry(.55,.6,.1,22),bz2);disc.position.y=.05;F.add(disc);
 seg(V(.02,.08,.02),V(.1,.3,.14),.13,.07,bz2);seg(V(.1,.3,.14),V(.15,.44,.24),.07,.045,bz2);
 // 몸: 골반·몸통(뒤로 활처럼 젖힘)·가슴
 const hip=V(0,1.24,0),chest=V(0,1.86,-.14),neck=V(0,2.04,-.16);
 ball(hip,.2,bz,1.15,.8,.85);seg(hip,chest,.17,.2);ball(chest,.22,bz,1.18,.95,.8);seg(chest,neck,.07,.06);
 // 배드민턴 치마(플레어)
 const sk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.36,.3,16,1,true),bz);sk.material.side=THREE.DoubleSide;sk.position.set(0,1.12,.01);sk.rotation.x=-.12;F.add(sk);
 // 머리 + 휘날리는 포니테일
 const hc=V(0,2.24,-.12);ball(hc,.17,bz,1,1.08,1);
 ball(V(0,2.31,-.16),.165,bz2,1.04,.9,1.02); // 머리카락
 seg(V(0,2.34,-.3),V(0,2.3,-.5),.07,.06,bz2);seg(V(0,2.3,-.5),V(.04,2.18,-.72),.06,.025,bz2);
 for(let s2=-1;s2<=1;s2+=2){const e=new THREE.Mesh(new THREE.BoxGeometry(.05,.02,.02),bz2);e.position.set(s2*.065,2.27,.04);F.add(e);} // 눈
 const mo=new THREE.Mesh(new THREE.BoxGeometry(.06,.025,.02),bz2);mo.position.set(0,2.16,.035);F.add(mo); // 입(기합!)
 // 오른팔(라켓 팔, -x쪽): 높이 뻗어 휘두르는 순간
 const shR=V(-.25,1.92,-.14),elR=V(-.36,2.3,-.14),wrR=V(-.24,2.66,.04);
 ball(shR,.09);seg(shR,elR,.075,.065);seg(elR,wrR,.065,.055);ball(wrR,.065);
 // 라켓(청동, 손에서 위쪽 뒤로)
 const rk=new THREE.Group();rk.position.copy(wrR);rk.quaternion.setFromUnitVectors(_u,V(.25,1,.45).normalize());rk.scale.setScalar(1.25);F.add(rk);
 const hdl=new THREE.Mesh(new THREE.CylinderGeometry(.022,.026,.3,8),bz2);hdl.position.y=.12;rk.add(hdl);
 const shf=new THREE.Mesh(new THREE.CylinderGeometry(.009,.012,.34,6),bzG);shf.position.y=.43;rk.add(shf);
 const fr=new THREE.Mesh(new THREE.TorusGeometry(.13,.017,6,24),bzG);fr.scale.set(1,1.3,1);fr.position.y=.76;rk.add(fr);
 for(let q=-2;q<=2;q++){const a=new THREE.Mesh(new THREE.BoxGeometry(.004,.31,.004),bzG);a.position.set(q*.045,.76,0);rk.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(.24,.004,.004),bzG);b.position.set(0,.76+q*.055,0);rk.add(b);}
 // 왼팔: 가슴 앞으로 끌어당겨 몸을 비트는 순간
 const shL=V(.25,1.92,-.14),elL=V(.38,1.74,.16),wrL=V(.22,1.92,.36);
 ball(shL,.09);seg(shL,elL,.075,.065);seg(elL,wrL,.065,.055);ball(wrL,.06);
 // 다리: 왼다리는 무릎을 앞으로 끌어올리고, 오른다리는 뒤로 접어 차올림(가위 차기)
 const hpL=V(.11,1.16,.02),knL=V(.15,.86,.34),ftL=V(.15,.47,.26),hpR=V(-.11,1.16,0),knR=V(-.13,.74,-.12),ftR=V(-.13,.66,-.56);
 seg(hpL,knL,.1,.085);seg(knL,ftL,.085,.06);seg(hpR,knR,.1,.085);seg(knR,ftR,.085,.06);
 const shoeL=new THREE.Mesh(new THREE.BoxGeometry(.11,.08,.22),bz2);shoeL.position.set(.15,.43,.3);shoeL.rotation.x=.9;F.add(shoeL);
 const shoeR=new THREE.Mesh(new THREE.BoxGeometry(.11,.08,.22),bz2);shoeR.position.set(-.13,.7,-.63);shoeR.rotation.x=-1.25;F.add(shoeR);
 // 셔틀콕(금빛, 라켓 면 바로 앞 — 맞는 순간)
 const shG=new THREE.Group();shG.position.set(-.04,3.5,.68);shG.rotation.x=2.3;F.add(shG);
 const ck=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),bzG);shG.add(ck);
 const ft=new THREE.Mesh(new THREE.CylinderGeometry(.1,.04,.13,12,1,true),bzG);ft.material=bzG;ft.position.y=.09;shG.add(ft);
 F.scale.setScalar(1.18);scene.add(F);circles.push({x:ST.x,z:ST.z,r:1.9,lv:0});}

// ================= 세신 corner (outdoor, right-back) =================
const SS={x0:24.6,x1:33.6,z0:20.8,z1:27.6};
{const tile=texWalls('tile');tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.repeat.set(3,1);
 solid(SS.x0,SS.x1,0,2.5,SS.z1-.2,SS.z1,lam(0xffffff,{map:tile}),1,0);
 const tileFloor=new THREE.Mesh(new THREE.PlaneGeometry(SS.x1-SS.x0,SS.z1-SS.z0),lam(0xb7c4c6));tileFloor.rotation.x=-Math.PI/2;tileFloor.position.set((SS.x0+SS.x1)/2,.015,(SS.z0+SS.z1)/2);scene.add(tileFloor);
 const partT=canvasTex(128,128,(g)=>{g.fillStyle='#7d8a96';g.fillRect(0,0,128,128);for(let k=0;k<900;k++){g.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;g.fillRect(Math.random()*128,Math.random()*128,1,1);}g.strokeStyle='#c9ced3';g.lineWidth=8;g.strokeRect(0,0,128,128);});
 const partM=lam(0xffffff,{map:partT});
 for(let i=0;i<4;i++)solid(SS.x0,SS.x0+.06,0,1.55,SS.z0+i*1.68+.02,SS.z0+(i+1)*1.68-.02,partM,0,0);
 for(let i=0;i<3;i++)solid(SS.x0+i*1.68+.02,SS.x0+(i+1)*1.68-.02,0,1.55,SS.z0,SS.z0+.06,partM,0,0);
 // 세신대
 const legM=lam(0xb08a3a);[[-.9,-.32],[.9,-.32],[-.9,.32],[.9,.32]].forEach(([dx,dz])=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.06,.62,.06),legM);l.position.set(28.6+dx,.31,24.4+dz);scene.add(l);});
 solid(27.5,29.7,.62,.68,23.95,24.85,lam(0xc9a46a));solid(27.55,29.65,.68,.84,24.0,24.8,lam(0x235a8a),0,0);
 // buckets, 바가지, shelf, faucets, bell
 const bucketM=lam(0xf4f4f0);[[31.4,25.9],[32.2,26.6],[26.2,26.6]].forEach(([x,z],k)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.26,.21,.5,16,1,true),new THREE.MeshLambertMaterial({color:0xf4f4f0,side:THREE.DoubleSide}));b.position.set(x,.25,z);scene.add(b);
  const wtr=new THREE.Mesh(new THREE.CircleGeometry(.24,16),lam(0x8fc8d8));wtr.rotation.x=-Math.PI/2;wtr.position.set(x,.42,z);scene.add(wtr);circles.push({x,z,r:.3,lv:0});
  if(k<2){const bg=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8,0,Math.PI*2,Math.PI/2,Math.PI/2),new THREE.MeshLambertMaterial({color:k?0xf0c040:0xf07a3a,side:THREE.DoubleSide}));bg.position.set(x+.05,.62,z);bg.rotation.x=.4;scene.add(bg);}});
 solid(33.0,33.5,0,1.5,25.3,26.3,lam(0x222222),0,0);
 for(let k=0;k<4;k++){const btl=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.2,8),lam([0xffffff,0xff9ac0,0x9ad0ff,0xfff0a0][k]));btl.position.set(33.25,1.6,25.45+k*.25);scene.add(btl);}
 const chrome=lam(0xd8dde2);[[27,1.0],[30.2,1.0]].forEach(([x,y])=>{const f=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.25,8),chrome);f.rotation.x=Math.PI/2;f.position.set(x,y,SS.z1-.32);scene.add(f);
  for(let k=-1;k<=1;k+=2){const hnd=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.06,10),lam(k<0?0xd83a3a:0x3a6ad8));hnd.rotation.x=Math.PI/2;hnd.position.set(x+k*.15,y+.12,SS.z1-.24);scene.add(hnd);}
  const hose=new THREE.Mesh(new THREE.TorusGeometry(.25,.015,4,16,Math.PI),lam(0x9aa0a6));hose.position.set(x+.35,y-.25,SS.z1-.25);hose.rotation.z=Math.PI;scene.add(hose);});
 solid(32.3,32.6,1.3,1.6,SS.z1-.24,SS.z1-.2,lam(0xf4f4f4));
 const btn=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.04,12),lam(0xe02020,{emissive:0x400000}));btn.rotation.x=Math.PI/2;btn.position.set(32.45,1.45,SS.z1-.26);scene.add(btn);
 plane(1.4,.35,signMat('세신 · 호출벨 ▶','#ffffff','#2a5a9a',512,128,64),31.2,1.95,SS.z1-.21,Math.PI);
 plane(.75,.94,slipMat,26.2,1.75,SS.z1-.21,Math.PI);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.4),signMat('세신 코너','#1e5bd8','#ffffff',512,128,72));sign.position.set(SS.x0+1.2,1.75,SS.z0-.04);sign.rotation.y=Math.PI;scene.add(sign);}
const BELL={x:32.45,z:26.7};
