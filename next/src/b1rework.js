// ===== 🧖 지하 찜질방 정리 (2026-12-26 feature/b1-rework) =====
// ① 엘리베이터가 남쪽 벽 가운데 안으로(elevator.js EFL[0], sauna-outdoor.js 벽 틈) · TV는 왼쪽 벽으로
// ② 계단 아래 수건 게이트(찜질복으로 갈아입기) ③ 방마다 앉는 자리 ④ 열기·소금 불빛·눕기 어둡게 같은 몸 연출(점수 없음)
// ⑤ 홀 바닥·방 바닥 질감, 천장 한지 등. 새 파일이라 loop.js의 b1Frame(dt) 한 줄로만 이어짐.
const B1X={heat:0,note:{},dim:0,gateSide:null,prevLv:0,t:0};
const b1Seat=(x,z,ry,h,o)=>SEATS.push(Object.assign({x,z,ry,y:Y1+(h||0),lv:-1},o));
const b1Pink=lam(0xe9b0a6),b1Wood=lam(0x9a7656);
// ---- 바닥 질감: 홀(온돌 장판 널), 방마다 ----
function b1PlankTex(base,line,rep){return canvasTex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let r=0;r<4;r++){const y=r*64,sh=(Math.random()-.5)*26;g.fillStyle=`rgba(${sh>0?255:60},${sh>0?240:30},${sh>0?210:10},${Math.abs(sh)/200})`;g.fillRect(0,y,w,64);
  g.strokeStyle=line;g.lineWidth=2;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();
  const cx=((r*97)%200)+20;g.beginPath();g.moveTo(cx,y);g.lineTo(cx,y+64);g.stroke();
  for(let k=0;k<7;k++){g.strokeStyle='rgba(90,50,20,.10)';g.lineWidth=1;g.beginPath();const yy=y+8+Math.random()*48;g.moveTo(Math.random()*w,yy);g.lineTo(Math.random()*w,yy+(Math.random()-.5)*4);g.stroke();}}
 },rep);}
b1floor.material.map=b1PlankTex('#c6924f','rgba(110,62,22,.5)',[24,12]);b1floor.material.needsUpdate=true;
{const fx={kiln:['#7a4a2a','rgba(40,20,8,.5)',[3,3]],love:['#d86a7a','rgba(120,30,50,.35)',[3,3]],salt:['#f0c8c0','rgba(200,130,120,.45)',[3,3]],hinoki:['#d8b47e','rgba(140,100,50,.4)',[3,3]],jade:['#3a8a66','rgba(20,70,50,.5)',[3,3]],wet:['#b8c8cc','rgba(120,150,160,.55)',[4,4]]};
 for(const r of rooms){const f=fx[r.key];if(!f||!r.fl)continue;const t=b1PlankTex(f[0],f[1],[Math.max(1,(r.x1-r.x0)/3),Math.max(1,Math.abs(r.z1-r.z0)/3)]);r.fl.material.map=t;r.fl.material.color.set(0xffffff);r.fl.material.needsUpdate=true;}}
// ---- 천장 한지 등(점광원은 늘리지 않고 빛나는 판만) ----
{const paper=new THREE.MeshBasicMaterial({color:0xffe6b8}),frame=lam(0x5a3e28);
 for(const x of [-12,-4,4,12])for(const z of [38.2,45.2]){if(Math.abs(x-9.65)<2&&z<40)continue;
  const p=plane(1.9,1.0,paper,x,-.32,z);p.rotation.x=Math.PI/2;
  solid(x-1.05,x+1.05,-.4,-.3,z-.58,z-.5,frame);solid(x-1.05,x+1.05,-.4,-.3,z+.5,z+.58,frame);solid(x-1.05,x-.97,-.4,-.3,z-.5,z+.5,frame);solid(x+.97,x+1.05,-.4,-.3,z-.5,z+.5,frame);}}
// ---- 엘리베이터 앞: 작은 깔개 + 화분(앞이 트이게) ----
{const rug=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.4),lam(0x8a3a2a));rug.rotation.x=-Math.PI/2;rug.position.set(0,Y1+.02,50.6);scene.add(rug);
 for(const x of [-2.3,2.3]){potPlant(x,51.0,Y1);circles.pop();circles.push({x,z:51.0,r:.35,lv:-1});}}
// ---- 계단 아래 수건 게이트: 지나면 찜질복, 되돌아오면 내 옷 ----
const B1G={x0:7.6,x1:11.7,zv0:41,zg:42.7,flaps:[]};
{const wm=lam(0xd9b98a);
 solid(B1G.x0-.2,B1G.x0,Y1,Y1+2.4,B1G.zv0,B1G.zg+.3,wm,1,-1);solid(B1G.x1,B1G.x1+.2,Y1,Y1+2.4,B1G.zv0,B1G.zg+.3,wm,1,-1);
 const lanes=[B1G.x0,B1G.x0+(B1G.x1-B1G.x0)/3,B1G.x0+(B1G.x1-B1G.x0)*2/3,B1G.x1],post=lam(0xd8dce0),fl=lam(0x2a8a6a);
 for(const x of [lanes[1],lanes[2]]){solid(x-.07,x+.07,Y1,Y1+1.0,B1G.zg-.25,B1G.zg+.25,post,1,-1);}
 for(let i=0;i<3;i++){const xc=(lanes[i]+lanes[i+1])/2;for(const s of [-1,1]){const g=new THREE.Group();g.position.set(xc+s*.5,Y1+.8,B1G.zg);const f=new THREE.Mesh(new THREE.BoxGeometry(.32,.5,.04),fl);f.position.x=-s*.16;g.add(f);g.userData.dyn=1;scene.add(g);B1G.flaps.push({g,s,xc});}}
 solid(B1G.x0,B1G.x1,Y1+2.2,Y1+2.4,B1G.zv0,B1G.zg+.3,wm);
 plane(2.6,.5,signMat('🧺 수건 게이트 · 찜질복','#3a2a20','#ffd9a0',640,125,50),(B1G.x0+B1G.x1)/2,Y1+1.85,B1G.zg+.32,0);}
// ---- 앉는 자리 ----
{ // TV 소파
 for(const dx of [-.9,0,.9])b1Seat(-7.5+dx,49.25,0,.1,{top:Y1+.47});
 // 소금방: 뒷벽 벤치
 solid(rC.x0+1,rC.x1-1,Y1,Y1+.42,28.3,29.1,b1Pink,0);for(const x of [-6.5,-4.8,-3.1])b1Seat(x,28.75,0,.4,{top:Y1+.42});
 boxes.push({x0:rC.x0+1,x1:rC.x1-1,z0:28.3,z1:29.0,lv:-1});
 // 편백열방: 긴 벤치(이미 있음)에 앉기 — 통나무 쪽을 보고
 for(const x of [14.4,16.9,19.4,21.9])b1Seat(x,32.9,Math.PI,.4,{top:Y1+.42});
 // 사랑방: 방석 4개
 for(const [dx,dz] of [[-1.1,-.9],[1.1,-.9],[-1.1,.9],[1.1,.9]]){const x=rB.cx+dx,z=rB.cz+dz;b1Seat(x,z,Math.atan2(rB.cx-x,rB.cz-z),.1,{flat:1});}
 // 옥보석방: 뒷벽 벤치
 for(const x of [-21,-19.2,-17.4,-15.6])b1Seat(x,BBZ1-T-.8,Math.PI,.3);
 // 습식사우나: 2단 벤치
 for(const x of [15.4,18.6,21.2]){b1Seat(x,BBZ1-T-.75,Math.PI,.9);b1Seat(x,BBZ1-T-1.6,Math.PI,.45);}
 // 불가마: 입구 옆 통나무 의자 2개
 for(const dx of [-2.4,2.4]){const st=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.4,12),lam(0xb98a5a));st.position.set(rA.cx+dx,Y1+.2,33.6);scene.add(st);boxes.push({x0:rA.cx+dx-.3,x1:rA.cx+dx+.3,z0:33.3,z1:33.9,lv:-1});b1Seat(rA.cx+dx,33.6,Math.PI,.4);}}
// ---- 소금방 장식: 소금 덩어리 ----
{const sm=lam(0xf0b8a8,{emissive:0x7a3a30,flatShading:true});for(const [x,z,s] of [[-8.0,33.6,.5],[-1.7,33.8,.4],[-7.6,32.4,.28],[-2.2,32.6,.3]]){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(s,0),sm);m.position.set(x,Y1+s*.7,z);m.rotation.set(rnd(0,3),rnd(0,3),0);scene.add(m);circles.push({x,z,r:s*.8,lv:-1});}}
// ---- 매 프레임 ----
const B1HEAT={kiln:1/80,love:1/70,hinoki:1/200,wet:1/150};
{const d=document.createElement('div');d.id='b1Heat';d.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;background:radial-gradient(ellipse at center,rgba(255,90,40,0) 35%,rgba(255,70,20,.55) 100%);transition:opacity .6s';document.body.appendChild(d);
 const e=document.createElement('div');e.id='b1Dim';e.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;background:rgba(10,6,20,.55);transition:opacity 1.2s';document.body.appendChild(e);}
function b1Say(k,txt,gap){const t=performance.now();if(B1X.note[k]&&t-B1X.note[k]<gap)return;B1X.note[k]=t;popText(txt);}
function b1Frame(dt){B1X.t+=dt;const inB=level===-1,room=inB?curRoom:null;
 // 계단 수건 게이트
 for(const f of B1G.flaps){const near=inB&&Math.abs(pos.x-f.xc)<.8&&Math.abs(pos.z-B1G.zg)<.9;f.g.rotation.y+=((near?f.s*1.5:0)-f.g.rotation.y)*Math.min(1,dt*8);}
 if(inB&&pos.x>B1G.x0&&pos.x<B1G.x1&&pos.z>B1G.zv0&&pos.z<B1G.zg+1.6&&!ELV.on){const side=pos.z>B1G.zg?1:-1;
  if(B1X.gateSide!==null&&side!==B1X.gateSide){gateSnd();
   if(side>0&&me.outfit!=='jjim'){setOutfit(me,'jjim');popText('🧺 찜질복으로 갈아입었어요');if(typeof updDress==='function')updDress();}
   else if(side<0&&me.outfit==='jjim'){setOutfit(me,'clothes');popText('👕 내 옷으로 갈아입었어요');if(typeof updDress==='function')updDress();}}
  B1X.gateSide=side;}else B1X.gateSide=null;
 // 엘리베이터로 드나들 때도 같은 옷 규칙
 if(ELV.on&&ELV.ph==='arrive'&&!B1X.elvDone){B1X.elvDone=true;if(level===-1&&me.outfit!=='jjim'){setOutfit(me,'jjim');popText('🧺 찜질복으로 갈아입었어요');}else if(level!==-1&&me.outfit==='jjim')setOutfit(me,'clothes');}
 if(!ELV.on)B1X.elvDone=false;
 // 열기: 뜨거운 방에 오래 있으면 가장자리가 붉어지고, 나가면 식음
 const rate=room?B1HEAT[room.key]||0:0;B1X.heat=Math.max(0,Math.min(1,B1X.heat+(rate?rate:-1/50)*dt));
 $('b1Heat').style.opacity=B1X.heat>.25?String((B1X.heat-.25)/.75):'0';
 if(B1X.heat>.8)b1Say('hot','🥵 머리가 핑~ 돌아요. 잠깐 나가서 식혀요',40000);
 else if(B1X.heat>.45&&room)b1Say('warm','♨ 땀이 송글송글 맺혀요',50000);
 // 소금방 불빛은 천천히 숨 쉬듯, 앉으면 더 느리고 깊게
 if(rC.pl){const k=room===rC?(SIT.on||lying?.45:.3):.3;rC.pl.intensity=1.5+Math.sin(B1X.t*(SIT.on?.5:.9))*k;}
 if(room===rC&&SIT.on)b1Say('salt','🧂 분홍빛이 천천히 숨을 쉬어요',70000);
 if(room===rD&&SIT.on)b1Say('hinoki','🌲 편백 향이 은은하게 퍼져요',70000);
 if(room===rE&&SIT.on)b1Say('jade','✨ 옥이 따뜻하게 데워져요',70000);
 // 홀에서 누우면 불빛이 낮아지고 화면이 어두워짐(낮잠 모드)
 const sleep=inB&&!room&&!!lying;B1X.dim+=((sleep?1:0)-B1X.dim)*Math.min(1,dt*1.5);
 $('b1Dim').style.opacity=String(B1X.dim*.8);hallLights.forEach(l=>{l.intensity=1.1*(1-.65*B1X.dim);});}

// ---- Blender 질감 그림(next/tools/b1_tex.py → assets/b1_*.jpg)을 방 벽·바닥에 덮음. 못 불러오면 위의 캔버스 무늬가 그대로 남음 ----
{const TL=new THREE.TextureLoader();
 const img=(f,rx,ry,cb)=>{TL.load('assets/'+f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;cb(t);},undefined,()=>{});};
 const WALL={kiln:'b1_clay.jpg',salt:'b1_salt.jpg',hinoki:'b1_hinoki.jpg',jade:'b1_jade.jpg',wet:'b1_tile.jpg'};
 const FLOOR={kiln:['b1_clay.jpg',.55],salt:['b1_salt.jpg',1],hinoki:['b1_hinoki.jpg',1],jade:['b1_jade.jpg',.55],wet:['b1_tile.jpg',1]};
 for(const r of rooms){const wf=WALL[r.key];if(wf){const glow=r.wm.emissiveMap;
   img(wf,(r.x1-r.x0)/4,1,t=>{r.wm.map=t;if(glow)r.wm.emissiveMap=t;r.wm.needsUpdate=true;});
   img(wf,Math.abs(r.z1-r.z0)/4,1,t=>{r.wmz.map=t;if(glow)r.wmz.emissiveMap=t;r.wmz.needsUpdate=true;});}
  const ff=FLOOR[r.key];if(ff&&r.fl)img(ff[0],Math.max(1,(r.x1-r.x0)/3),Math.max(1,Math.abs(r.z1-r.z0)/3),t=>{r.fl.material.map=t;r.fl.material.color.setScalar(ff[1]);r.fl.material.needsUpdate=true;});}
 img('b1_floor.jpg',24,12,t=>{b1floor.material.map=t;b1floor.material.needsUpdate=true;});}
