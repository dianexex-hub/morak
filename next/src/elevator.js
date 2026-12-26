// ================= 🛗 엘리베이터 + 🇫🇷 23층 옥상 (Toit-terrasse) =================
// 엘리베이터: 층마다 문·실내 칸이 따로 있고, 문이 닫힌 뒤 층수가 올라가다 도착 층의 칸으로 옮겨진다(ELV, elvFrame).
// 옥상: level 2, 높이 RY. ROOF.g 안에 모두 넣고 옥상에 있을 때만 그린다. 옥상에 오르면 땅 위 물체는 숨긴다(enterRoof/leaveRoof).
// 옥상의 글씨(팻말·안내·화면 글씨)는 모두 불어.
const RY=69,RX0=-23,RX1=23,RZ0=16,RZ1=55;
const ROOF={g:new THREE.Group(),hidden:[],on:false,merged:false,skip:new Set()};ROOF.g.position.y=RY;ROOF.g.visible=false;scene.add(ROOF.g);
const roofLight=new THREE.PointLight(0xffe2b8,0,70,1.2);roofLight.position.set(0,RY+10,36);scene.add(roofLight);
{const st=document.createElement('style');st.textContent=`
#elvPanel{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);background:linear-gradient(#5c6066,#3a3d42);border:2px solid #9aa0a8;border-radius:16px;padding:12px 16px;color:#fff;font:600 14px 'Noto Sans KR',sans-serif;text-align:center;display:none;z-index:30;box-shadow:0 8px 24px rgba(0,0,0,.4)}
#elvPanel.show{display:block}#elvB{display:flex;gap:10px;justify-content:center;margin:10px 0}
#elvB button{width:54px;height:54px;border-radius:50%;border:2px solid #c9ced4;background:radial-gradient(#e9ecef,#aab0b7);font:800 18px sans-serif;color:#2a2d31;cursor:pointer}
#elvB button:disabled{opacity:.35;cursor:default}#elvB button.lit{background:radial-gradient(#fff3c0,#ffb23a);box-shadow:0 0 12px #ffb23a}
#elvX{border:0;border-radius:999px;padding:7px 14px;background:rgba(255,255,255,.18);color:#fff;font:500 12px 'Noto Sans KR',sans-serif;cursor:pointer}`;document.head.appendChild(st);
 const p=document.createElement('div');p.id='elvPanel';p.innerHTML='<div id="elvT"></div><div id="elvB"></div><button id="elvX"></button>';document.body.appendChild(p);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='elvBtn';b.textContent='🛗 엘리베이터';$('peelBtn').after(b);}

// ---- 엘리베이터 공통 재질·텍스처 ----
const steelTex=canvasTex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#b9bec4');gr.addColorStop(.5,'#dfe3e7');gr.addColorStop(1,'#aeb3b9');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<300;i++){g.fillStyle=`rgba(${Math.random()<.5?255:90},${Math.random()<.5?255:95},${Math.random()<.5?255:100},.06)`;g.fillRect(0,Math.random()*h,w,1);}});
const steelM=lam(0xffffff,{map:steelTex,emissive:0x2a2a2a}),steelDoorM=lam(0xd8dce0,{map:steelTex,emissive:0x1a1a1a}),cabFloorM=lam(0x3a3430),cabCeilM=new THREE.MeshBasicMaterial({color:0xfff4dc}),chromeM2=lam(0xe8ecef,{emissive:0x333333});
const elvC=document.createElement('canvas');elvC.width=128;elvC.height=64;const elvG=elvC.getContext('2d');const elvTex=new THREE.CanvasTexture(elvC);const elvLedM=new THREE.MeshBasicMaterial({map:elvTex});
const panelTex=canvasTex(128,360,(g,w,h)=>{g.fillStyle='#c9ced4';g.fillRect(0,0,w,h);g.strokeStyle='#8a9097';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);
 const labs=['R','22','21','20','19','18','17','16','15','14','13','12','11','10','9','8','7','6','5','4','3','2','1','B1'];
 labs.forEach((l,i)=>{const c=i%2,r=(i/2)|0,x=36+c*56,y=24+r*24;const main=['R','2','1','B1'].includes(l);g.fillStyle=main?'#fff':'#e4e7ea';g.beginPath();g.arc(x,y,10,0,7);g.fill();g.strokeStyle=main?'#ffb23a':'#9aa0a6';g.lineWidth=2;g.stroke();g.fillStyle=main?'#222':'#888';g.font=`bold ${l.length>1?10:12}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(l,x,y+1);});
 g.fillStyle='#333';g.font='bold 16px sans-serif';g.fillText('◀|▶',w/2-26,h-22);g.fillText('▶|◀',w/2+26,h-22);});
const panelM=lam(0xffffff,{map:panelTex,emissive:0x202020});
const ELV={on:false,ph:'',t:0,at:null,dst:null,steps:null,si:0,st:0,disp:'B1',arrow:0,from:null,hum:null};
function elvLabel(n){return n===23?'R':n===-1?'B1':String(n);}
function drawElv(){elvG.fillStyle='#140a06';elvG.fillRect(0,0,128,64);elvG.fillStyle='#ff9a2a';elvG.font='bold 38px monospace';elvG.textAlign='center';elvG.textBaseline='middle';elvG.fillText((ELV.arrow>0?'▲':ELV.arrow<0?'▼':'')+ELV.disp,64,35);elvTex.needsUpdate=true;}
drawElv();
// 1·2층 칸은 로비 뒷벽(z 52) 가운데 벽 안으로 밀어 넣음(2026-12-09, 다이앤). 지하·옥상은 그대로 (0,44).
// 층 정보: 문 가운데(x,z), 복도 쪽 방향 n, 바닥 높이 y. 칸 안은 문에서 -n 쪽으로 0.15~2.35m.
const EFL=[
 {k:'B1',num:-1,lv:-1,y:Y1,x:0,z:51.85,n:[0,-1],wall:hallWall,SH:3.68,kr:true}, // 2026-12-26 지하도 1층처럼 벽 안으로(찜질방 남쪽 벽 가운데)
 {k:'1',num:1,lv:0,y:0,x:0,z:51.85,n:[0,-1],wall:graniteM,SH:H1-.01,kr:true},
 {k:'2',num:2,lv:1,y:UH,x:0,z:51.85,n:[0,-1],wall:partM,SH:H2-UH-.01,kr:true}, // 2026-12-09 노곤: 1·2층 운행 재개
 {k:'R',num:23,lv:2,y:RY,x:0,z:44,n:[0,1],wall:lam(0xece4d4),SH:3.2,kr:false,off:1}, // 옥상: 노곤에서는 제외(off)
];
function cabWorld(F,lx,lz){const th=Math.atan2(F.n[0],F.n[1]),c=Math.cos(th),s=Math.sin(th);return [F.x+lx*c+lz*s,F.z-lx*s+lz*c];}
function buildCab(F){const W=1.1,D0=.15,D1=2.35,H=2.5,HD=2.15,TW=.15;
 const g=new THREE.Group();const par=F.lv===2?ROOF.g:scene;g.position.set(F.x,F.lv===2?0:F.y,F.z);g.rotation.y=Math.atan2(F.n[0],F.n[1]);par.add(g);
 const inner=new THREE.Group();g.add(inner);inner.visible=false;
 const box=(p,w,h,d,m,x,y,z,blk)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);if(blk)blockers.push(o);return o;};
 const pl=(p,w,h,m,x,y,z,ry,rx,blk)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,0,'YXZ');p.add(o);if(blk)blockers.push(o);return o;};
 // 실내 (안쪽을 바라보는 판)
 pl(inner,2*W-.04,H-.03,steelM,0,H/2,-D1+.025,0,0,1);pl(inner,D1-D0-.05,H-.03,steelM,-W+.025,H/2,-(D0+D1)/2,Math.PI/2,0,1);pl(inner,D1-D0-.05,H-.03,steelM,W-.025,H/2,-(D0+D1)/2,-Math.PI/2,0,1);
 pl(inner,2*W-.04,D1-D0-.05,cabCeilM,0,H-.03,-(D0+D1)/2,0,Math.PI/2,1);pl(inner,2*W-.04,D1-D0-.05,cabFloorM,0,.02,-(D0+D1)/2,0,-Math.PI/2);
 pl(inner,W-.57,H-.03,steelM,-(W+.57)/2,H/2,-D0-.025,Math.PI);pl(inner,W-.57,H-.03,steelM,(W+.57)/2,H/2,-D0-.025,Math.PI);pl(inner,1.1,H-HD-.03,steelM,0,(H+HD)/2,-D0-.025,Math.PI);
 pl(inner,1.5,1.1,new THREE.MeshBasicMaterial({map:mirTex}),0,1.45,-D1+.01);
 box(inner,1.9,.04,.05,chromeM2,0,.95,-D1+.07);for(const k of [-1,1])box(inner,.05,.04,1.7,chromeM2,k*(W-.07),.95,-(D0+D1)/2);
 pl(inner,.46,.23,elvLedM,0,2.33,-D0-.04,Math.PI);pl(inner,.3,.85,panelM,W-.01,1.2,-.62,-Math.PI/2);
 pl(inner,.5,.16,lam(0xffffff,{map:canvasTex(256,80,(c,w,h)=>{c.fillStyle='#e9ecef';c.fillRect(0,0,w,h);c.fillStyle='#333';c.font='bold 24px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(F.kr?'정원 13인 · 1000kg':'Capacité 13 pers. · 1000 kg',w/2,h/2);})}),W-.01,1.78,-.62,-Math.PI/2);
 // 문짝 두 장 (가운데서 양쪽으로 열림)
 F.L=box(g,.535,HD-.02,.05,steelDoorM,-.28,HD/2,0,1);F.R=box(g,.535,HD-.02,.05,steelDoorM,.28,HD/2,0,1);F.o=0;F.want=0;
 // 바깥 껍데기 (복도 쪽 앞면 + 옆·뒤·위)
 const sm=F.wall;
 if(!F.noFront){box(g,W+TW-.55,F.SH,.3,steelM,-(W+TW+.55)/2,F.SH/2,0,1);box(g,W+TW-.55,F.SH,.3,steelM,(W+TW+.55)/2,F.SH/2,0,1);box(g,1.1,F.SH-HD,.3,steelM,0,(F.SH+HD)/2,0,1);}
 box(g,TW,F.SH,D1+TW,sm,-W-TW/2,F.SH/2,-(D1+TW)/2,1);box(g,TW,F.SH,D1+TW,sm,W+TW/2,F.SH/2,-(D1+TW)/2,1);box(g,2*W+2*TW,F.SH,TW,sm,0,F.SH/2,-D1-TW/2,1);
 box(g,2*W+2*TW,F.SH-H,D1,sm,0,(F.SH+H)/2,-D1/2,1);
 // 복도 쪽 층 표시·호출 버튼·이름판
 pl(g,.46,.23,elvLedM,0,HD+.24,.18);pl(g,.1,.2,lam(0xffffff,{map:canvasTex(32,64,(c)=>{c.fillStyle='#c9ced4';c.fillRect(0,0,32,64);c.fillStyle='#ffb23a';c.beginPath();c.moveTo(16,10);c.lineTo(26,26);c.lineTo(6,26);c.fill();c.beginPath();c.moveTo(16,54);c.lineTo(26,38);c.lineTo(6,38);c.fill();})}),.82,1.1,.18);
 pl(g,1.0,.22,signMat(F.kr?'엘리베이터':'ASCENSEUR',F.kr?'#2a2d31':'#1f2a44',F.kr?'#ffd9a0':'#e9d9a8',512,112,F.kr?62:58),0,HD+.55,.18);
 // 충돌: 복도 쪽에서 칸 안으로 못 걸어 들어가게
 const cs=[[-W-TW,.16],[W+TW,.16],[-W-TW,-D1-TW],[W+TW,-D1-TW]].map(([a,b])=>cabWorld(F,a,b));
 boxes.push({x0:Math.min(...cs.map(p=>p[0])),x1:Math.max(...cs.map(p=>p[0])),z0:Math.min(...cs.map(p=>p[1])),z1:Math.max(...cs.map(p=>p[1])),lv:F.lv});
 F.g=g;F.inner=inner;if(F.lv===2)ROOF.skip.add(g);
 const c=cabWorld(F,0,-1.25),h=cabWorld(F,0,1.1);F.C=c;F.H=h;}
EFL.forEach(buildCab);ELV.at=EFL[0];
// 🚧 1·2층 엘리베이터 수리 중: 문 앞 안내판 + 줄무늬 바리케이드(충돌). 호출 버튼이 안 뜨고, 안에서도 그 층은 못 누름
{const repTex=canvasTex(512,400,(g,w,h)=>{g.fillStyle='#ffd23a';g.fillRect(0,0,w,h);g.fillStyle='#1c1c1e';for(let x=-h;x<w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x+32-40,40);g.lineTo(x-40,40);g.fill();g.beginPath();g.moveTo(x,h-40);g.lineTo(x+32,h-40);g.lineTo(x-8,h);g.lineTo(x-40,h);g.fill();}
  g.textAlign='center';g.font='bold 92px sans-serif';g.fillText('🚧 수리 중',w/2,150);g.font='bold 40px sans-serif';g.fillText('당분간 운행하지 않아요',w/2,230);g.font='32px sans-serif';g.fillText('계단을 이용해 주세요 · 지배인 심',w/2,300);});
 const repM=lam(0xffffff,{map:repTex}),stripeT=canvasTex(128,16,(g)=>{for(let x=0;x<128;x+=32){g.fillStyle='#e8392b';g.fillRect(x,0,16,16);g.fillStyle='#f4f4f4';g.fillRect(x+16,0,16,16);}}),barM=lam(0xffffff,{map:stripeT}),postM=lam(0xe8392b);
 EFL.filter(F=>F.broken).forEach(F=>{const sg=new THREE.Mesh(new THREE.PlaneGeometry(.95,.74),repM);sg.position.set(0,1.25,.06);F.g.add(sg);
  const bar=new THREE.Group();bar.position.set(0,0,.85);F.g.add(bar);
  for(const k of [-1,1]){const p2=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1,8),postM);p2.position.set(k*.75,.5,0);bar.add(p2);const ft=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.05,10),lam(0x2b2b33));ft.position.set(k*.75,.025,0);bar.add(ft);}
  for(const y of [.95,.6]){const b=new THREE.Mesh(new THREE.BoxGeometry(1.6,.12,.03),barM);b.position.y=y;bar.add(b);}
  const a=cabWorld(F,-.85,.75),b=cabWorld(F,.85,.95);boxes.push({x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[1],b[1]),z1:Math.max(a[1],b[1]),lv:F.lv});});}
// 각 층 칸 주변 표시판 (B1·1F)
plane(1.3,.3,signMat('🛗 B1 · 1 · 2','#2a2d31','#ffd9a0',760,170,50),0,2.75,51.83,Math.PI); // 2026-12-09: 칸은 뒷벽 뒤(z 52~54.2), 로비엔 문만
function elvNear(){for(const F of EFL){if(F.lv!==level||F.broken||F.off)continue;if(Math.hypot(pos.x-F.H[0],pos.z-F.H[1])<1.7)return F;}return null;}
function elvDing(){if(!ok())return;const t=AC.currentTime;S.tone(1318.5,t,1.2,.1);S.tone(2637,t,.5,.025);}
function elvSay(F,kr,fr){const french=F.lv===2;showSub(french?fr[0]:kr[0],2000);voice(french?fr[1]:kr[1],290,.12,0,false);}
const V_OPEN_KR=[['u',.12],['i',.1],['yo',.14],['i',.1],['i',.1],['a',.3]],V_CLOSE_KR=[['u',.12],['i',.1],['a',.14],['i',.1],['i',.1],['a',.3]],V_OPEN_FR=[['e',.12],['o',.16],['eu',.1],['u',.34]],V_CLOSE_FR=[['e',.12],['o',.16],['eu',.1],['e',.12],['e',.3]];
const annOpen=F=>elvSay(F,['“문이 열립니다”',V_OPEN_KR],['« Les portes s’ouvrent »',V_OPEN_FR]),annClose=F=>elvSay(F,['“문이 닫힙니다”',V_CLOSE_KR],['« Les portes se ferment »',V_CLOSE_FR]);
function annFloor(F){elvSay(F,[F.num===-1?'“지하 1층입니다”':`“${F.num}층입니다”`,[['i',.12],['eu',.12],['i',.12],['i',.1],['a',.3]]],['« Toit-terrasse, 23ᵉ étage. Bienvenue ! »',[['o',.14],['a',.14],['e',.12],['a',.3]]]);}
function elvPanelShow(){const F=ELV.at,fr=F.lv===2;$('elvT').textContent=fr?'Choisissez un étage':'층을 선택하세요';$('elvX').textContent=fr?'◀|▶ Ouvrir · Sortir':'◀|▶ 열림 · 내리기';
 const B=$('elvB');B.innerHTML='';[...EFL].filter(D=>!D.off).reverse().forEach(D=>{const b=document.createElement('button');b.textContent=D.k;b.disabled=D===F||!!D.broken;if(D.broken)b.title='수리 중';b.onclick=()=>{b.classList.add('lit');tapSnd();setTimeout(()=>elvGo(D),250);};B.appendChild(b);});$('elvPanel').classList.add('show');}
function elvGo(D){$('elvPanel').classList.remove('show');const F=ELV.at;ELV.dst=D;ELV.ph='close';ELV.t=0;F.want=0;annClose(F);
 const st=[];const dir=D.num>F.num?1:-1;for(let n=F.num+dir;dir>0?n<=D.num:n>=D.num;n+=dir){if(n===0)continue;st.push(n);}ELV.steps=st;ELV.si=0;ELV.arrow=dir;}
$('elvX').onclick=()=>{$('elvPanel').classList.remove('show');ELV.ph='out';ELV.t=0;ELV.from=[pos.x,pos.z];};
$('elvBtn').onclick=()=>{const F=elvNear();if(!F||ELV.on)return;lying=null;ELV.on=true;ELV.at=F;ELV.ph='call';ELV.t=0;ELV.disp=elvLabel(F.num);ELV.arrow=0;drawElv();$('elvBtn').classList.remove('show');elvDing();F.want=1;setTimeout(()=>annOpen(F),250);};
function elvHum(on){if(!ok()){ELV.hum=null;return;}if(on&&!ELV.hum){const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=160;const g=AC.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.18,AC.currentTime+.6);s.connect(f);f.connect(g);g.connect(master);s.start();ELV.hum={s,g};}
 else if(!on&&ELV.hum){const h=ELV.hum;h.g.gain.linearRampToValueAtTime(0,AC.currentTime+.4);setTimeout(()=>{try{h.s.stop();}catch(_){}},500);ELV.hum=null;}}
function elvWalk(a,b,f,dt){pos.x=a[0]+(b[0]-a[0])*f;pos.z=a[1]+(b[1]-a[1])*f;if(f<1){faceYaw=angLerp(faceYaw,Math.atan2(b[0]-a[0],b[1]-a[1]),Math.min(1,dt*10));animWalk(me,true,dt);}}
function elvFrame(dt){
 EFL.forEach(F=>{F.o=Math.max(0,Math.min(1,F.o+(F.want?1:-1)*dt/.9));F.L.position.x=-.28-.55*F.o;F.R.position.x=.28+.55*F.o;F.inner.visible=F.o>.01||(ELV.on&&ELV.at===F);});
 if(!ELV.on)return;ELV.t+=dt;const F=ELV.at,face=Math.atan2(F.n[0],F.n[1]);
 if(ELV.ph==='call'){if(ELV.t>1.1){ELV.ph='in';ELV.t=0;ELV.from=[pos.x,pos.z];}}
 else if(ELV.ph==='in'){const f=Math.min(1,ELV.t/1.1);elvWalk(ELV.from,F.C,f,dt);if(f>=1){ELV.ph='choose';ELV.t=0;camYaw=face+Math.PI;elvPanelShow();}}
 else if(ELV.ph==='choose'){faceYaw=angLerp(faceYaw,face,Math.min(1,dt*6));}
 else if(ELV.ph==='close'){faceYaw=angLerp(faceYaw,face,Math.min(1,dt*6));if(ELV.t>1.2){ELV.ph='ride';ELV.t=0;ELV.st=0;elvHum(true);}}
 else if(ELV.ph==='ride'){const n=ELV.steps.length,i=ELV.si,dur=(i===0||i===n-1)?.85:.27;ELV.st+=dt;
  if(ELV.st>=dur){ELV.st=0;ELV.disp=elvLabel(ELV.steps[i]);drawElv();ELV.si++;if(ELV.si>=n){elvArrive();}}}
 else if(ELV.ph==='arrive'){if(ELV.t>1.3&&!ELV.opened){ELV.opened=true;F.want=1;annOpen(F);}if(ELV.t>2.4){ELV.ph='out';ELV.t=0;ELV.from=[pos.x,pos.z];}}
 else if(ELV.ph==='out'){const f=Math.min(1,ELV.t/1.1);elvWalk(ELV.from,F.H,f,dt);if(ELV.t<.2)F.want=1;if(f>=1){ELV.on=false;ELV.ph='';const G=F;setTimeout(()=>{if(!ELV.on||ELV.at!==G)G.want=0;},1500);}}}
function elvArrive(){const D=ELV.dst,prev=level;elvHum(false);ELV.arrow=0;drawElv();
 pos.x=D.C[0];pos.z=D.C[1];level=D.lv;pos.y=levelY(level);ELV.at=D;const face=Math.atan2(D.n[0],D.n[1]);faceYaw=face;camYaw=face+Math.PI;
 if(D.lv===2&&prev!==2)enterRoof();else if(prev===2&&D.lv!==2)leaveRoof();
 ELV.ph='arrive';ELV.t=0;ELV.opened=false;elvDing();annFloor(D);}
// 승강로: 식당(1층)·2층 뒤쪽에서 보이는 칸 바깥 벽 (2026-12-09). 앞(z 52)은 문, 나머지 세 면만 막음
{const sm=lam(0xd8d0c4);for(const [y0,y1,lv] of [[0,H1,0],[UH,H2,1]]){
 solid(-.9,.9,y0,y1-.02,54.3,54.55,sm,1,lv);solid(-.9,-.75,y0,y1-.02,52.15,54.3,sm,1,lv);solid(.75,.9,y0,y1-.02,52.15,54.3,sm,1,lv);}}
