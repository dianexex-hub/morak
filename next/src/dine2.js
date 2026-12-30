// ================= 🍚 노곤 우걱우걱 2차 (2026-12-23) =================
// dine.js 위에 덧붙이는 구역: 쟁반·그릇 모형(손에 들기·테이블에 놓기·김), 손님 NPC 3명,
// 벽 TV·호출번호 전광판·신문 꽂이(기다리는 재미), 주방 소리(전부 합성), 아주머니 반응(식혜 서비스·남김 잔소리).
// 상태는 dine.js의 DINE.st('' wait ready tray eat done)를 읽기만 한다.
var DINERS=[];                       // crowd.js가 읽음(사람끼리 충돌)
const D2={tray:null,prevSt:'',carry:false,called:0,boardKey:'',tvT:0,kT:rnd(2,5),zT:rnd(10,20),cT:rnd(6,12),pT:rnd(4,8),paper:0,steamAmt:1,tvScr:null,tvTex:null,boardTex:null};

// ---- 쟁반 + 그릇 모형 ----
const D2K={miyeok:['soup',0x56602f],doenjang:['soup',0x8d5d2c],kimchi:['soup',0xc6401f],yukgae:['soup',0xb22a14],hwangtae:['soup',0xefe6c8],
 dolsot:['dol'],bori:['bowl',0xc8b27a],jeyuk:['plate','jeyuk'],omu:['plate','omu'],donkatsu:['plate','katsu'],
 ramyeon:['pot'],tteokmandu:['bowl',0xe6c060],kalguksu:['bowl',0xe8d9ab],naengmyeon:['bowl',0xdad2bb],kongguksu:['bowl',0xf3f0e1],
 gimbap:['plate','gimbap'],tteokbokki:['plate','tteok'],mandu:['plate','mandu'],gamjajeon:['plate','jeon'],
 tteokguk:['bowl',0xece4d0],patjuk:['bowl',0x6a1f1a],samgye:['pot2']};
const D2COLD={naengmyeon:1,kongguksu:1,gimbap:1};
function dyn(o){o.traverse(m=>{m.userData.dyn=1;});return o;}
function dineTrayModel(it){
 const G=new THREE.Group(),food=new THREE.Group(),steam=new THREE.Group();G.add(food,steam);
 const mesh=(geo,c,x,y,z,p)=>{const m=new THREE.Mesh(geo,lam(c));m.position.set(x,y,z);(p||food).add(m);return m;};
 const cyl=(r,r2,h)=>new THREE.CylinderGeometry(r,r2,h,14),Y0=.025;
 mesh(new THREE.BoxGeometry(.62,.025,.42),0x5a3c28,0,.0125,0,G);
 mesh(new THREE.BoxGeometry(.58,.004,.38),0x7a5238,0,.027,0,G);
 const bowl=(x,z,r,h,c,top)=>{mesh(cyl(r,r*.68,h),c,x,Y0+h/2,z);mesh(cyl(r*.88,r*.88,.012),top,x,Y0+h-.002,z);};
 const side=(x,z,c)=>{mesh(cyl(.05,.042,.022),0xf0f0ec,x,Y0+.011,z);mesh(cyl(.036,.036,.018),c,x,Y0+.02,z);};
 const sides=n=>{const cs=[0xc0392b,0xe8c040,0x9ac24a];for(let i=0;i<n;i++)side(-.2+i*(.4/Math.max(1,n-1)),-.13,cs[i%3]);};
 mesh(new THREE.BoxGeometry(.22,.008,.022),0xcfd2d6,-.05,Y0+.005,.16);                    // 수저
 const k=D2K[it.k]||['bowl',0xe8d9ab],kind=k[0];let sx=0,sz=.03;
 if(kind==='soup'){bowl(-.17,.06,.085,.075,0xf4f2ea,0xfdfbf2);bowl(.15,.06,.1,.08,0x2a2a2e,k[1]);sx=.15;sz=.06;sides(3);}
 else if(kind==='dol'){bowl(.03,.04,.12,.09,0x1e1e20,0xc9a45a);for(const [x,z,c] of [[-.04,.02,0x6a8a3a],[.05,.0,0xd8452c],[.0,.09,0xf0d060],[.08,.08,0x4a2a1a]])mesh(cyl(.026,.026,.012),c,x,Y0+.1,z);sx=.03;sz=.04;sides(3);}
 else if(kind==='pot'||kind==='pot2'){const pc=kind==='pot'?0xc2c6ca:0x1e1e22;mesh(cyl(.13,.115,.1),pc,0,Y0+.05,.03);mesh(cyl(.115,.115,.012),kind==='pot'?(it.opt==='cheese'||it.opt==='both'?0xf0cf6a:0xe8742a):0xe8dcc0,0,Y0+.098,.03);
  if(kind==='pot'&&(it.opt==='egg'||it.opt==='both'))mesh(cyl(.03,.03,.012),0xffd23a,.04,Y0+.108,.03);if(kind==='pot2')mesh(new THREE.SphereGeometry(.07,10,8),0xf0dcb0,0,Y0+.11,.03);sides(2);sz=.03;}
 else if(kind==='bowl'){let c=k[1];if(it.k==='naengmyeon'&&it.opt==='bibim')c=0xc8402a;bowl(0,.03,.145,.1,0xf2f2ee,c);if(it.k==='tteokmandu'){mesh(new THREE.SphereGeometry(.035,8,6),0xf4efe0,-.04,Y0+.11,.02);mesh(new THREE.SphereGeometry(.035,8,6),0xf4efe0,.05,Y0+.11,.05);}sides(2);sz=.03;}
 else{mesh(cyl(.17,.15,.016),0xf4f4f0,0,Y0+.008,.03);const f=k[1],y=Y0+.02;
  if(f==='gimbap')for(let i=0;i<6;i++)mesh(cyl(.034,.034,.03),0x1c1c1e,-.12+i*.048,y+.012,.03).rotation.x=Math.PI/2;
  else if(f==='omu'){const m=mesh(new THREE.SphereGeometry(.12,12,8),0xf2c43a,0,y,.03);m.scale.set(1,.45,.7);mesh(new THREE.BoxGeometry(.18,.006,.02),0xd8452c,0,y+.055,.03);}
  else if(f==='katsu'){mesh(new THREE.BoxGeometry(.2,.03,.13),0xb8803a,-.02,y+.012,.04);mesh(new THREE.SphereGeometry(.06,8,6),0x8ab04a,.09,y,-.02).scale.set(1,.5,1);}
  else if(f==='jeyuk'){mesh(cyl(.12,.1,.04),0xf8f6ee,0,y+.012,.03);mesh(new THREE.SphereGeometry(.1,10,6),0xb04a22,0,y+.05,.03).scale.set(1,.4,1);}
  else if(f==='tteok'){for(let i=0;i<8;i++)mesh(cyl(.014,.014,.07),0xd0381c,Math.cos(i*.8)*.07,y+.01,.03+Math.sin(i*.8)*.05).rotation.z=Math.PI/2;}
  else if(f==='mandu'){for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.04,8,6),0xd8a040,-.1+i*.05,y+.01,.03+(i%2)*.04).scale.set(1.2,.6,.9);}
  else if(f==='jeon')mesh(cyl(.12,.12,.014),0xe0b04a,0,y+.006,.03);
  sides(2);sz=.03;}
 // 김(뜨거운 음식만): 투명 구 셋, 매 프레임 올라가며 사라짐
 if(!D2COLD[it.k])for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.userData.sx=sx;m.userData.sz=sz;steam.add(m);}
 G.userData.food=food;G.userData.steam=steam;return dyn(G);}
function dineTrayDrop(){const g=D2.tray;if(!g)return;if(g.parent)g.parent.remove(g);g.traverse(m=>{if(m.geometry)m.geometry.dispose();});D2.tray=null;}
function dineTrayPlace(mode){const g=D2.tray;if(!g)return;
 if(mode==='carry'){me.g.add(g);g.position.set(0,.84,.5);g.rotation.set(0,0,0);}
 else{scene.add(g);const s=DINE.seat,f=[Math.sin(s.ry),Math.cos(s.ry)],d=s.low?.7:.75;g.position.set(s.x+f[0]*d,s.low?.74:.8,s.z+f[1]*d);g.rotation.set(0,s.ry+Math.PI/2*0,0);}}

// ---- 벽 TV · 호출 전광판 · 신문 꽂이 ----
{const tvDraw=(g,w,h)=>{const t=performance.now()/1000,p=((t/14)|0)%3,tk=['※ 목욕 뒤 식혜는 국룰','※ 쟁반은 퇴식구로','※ 남기지 마세요','※ 오늘도 노곤한 하루 되세요'];
  const gr=g.createLinearGradient(0,0,0,h);if(p===0){gr.addColorStop(0,'#5ab0f0');gr.addColorStop(1,'#cfe9fb');}else if(p===1){gr.addColorStop(0,'#f6d49a');gr.addColorStop(1,'#e89a58');}else{gr.addColorStop(0,'#3a2a5a');gr.addColorStop(1,'#6a4a8a');}
  g.fillStyle=gr;g.fillRect(0,0,w,h);g.textAlign='center';g.fillStyle='#fff';g.font='bold 34px "SgJua",sans-serif';
  const bob=Math.sin(t*2.4)*10;g.font='120px sans-serif';
  if(p===0){g.fillText(Math.sin(t*.7)>0?'☀️':'⛅',w/2,h*.55+bob);g.fillStyle='#14344a';g.font='bold 36px "SgYeonsung",sans-serif';g.fillText('노곤 날씨 · 오늘은 목욕하기 좋은 날',w/2,60);g.fillText('탕 수온 42℃ · 습도 높음',w/2,h-70);}
  else if(p===1){g.fillText('🍳',w/2-90,h*.55+bob);g.fillText('🥘',w/2+90,h*.55-bob);g.fillStyle='#4a2410';g.font='bold 36px "SgYeonsung",sans-serif';g.fillText('한 끼 요리교실 · 센 불에 3분',w/2,60);g.fillText('「간은 마지막에」',w/2,h-70);}
  else{g.fillText('🛁',w/2,h*.55+bob);g.fillStyle='#f4eaff';g.font='bold 36px "SgYeonsung",sans-serif';g.fillText('노곤 생활 정보 · 물은 천천히 마시자',w/2,60);g.fillText('「쉬는 것도 일정입니다」',w/2,h-70);}
  g.fillStyle='rgba(0,0,0,.65)';g.fillRect(0,h-44,w,44);g.fillStyle='#ffe9a8';g.font='bold 26px "SgYeonsung",sans-serif';g.textAlign='left';
  const s=tk.join('      '),off=(t*60)%(s.length*14+w);g.fillText(s+'      '+s,w-off,h-14);g.fillStyle='rgba(255,255,255,.08)';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1);};
 D2.tvDraw=tvDraw;D2.tvTex=canvasTexF(640,360,tvDraw,['SgJua','SgYeonsung']);
 const frame=new THREE.Mesh(new THREE.BoxGeometry(.06,1.3,2.2),lam(0x15161a));frame.position.set(-11.8,2.3,68);scene.add(frame);
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(2.04,1.15),new THREE.MeshBasicMaterial({map:D2.tvTex}));scr.position.set(-11.76,2.3,68);scr.rotation.y=Math.PI/2;scr.userData.dyn=1;scene.add(scr);D2.tvScr=scr;
 plane(.9,.2,signMat('노곤 TV','#15161a','#ffd9a0',280,64,36),-11.82,1.52,68,Math.PI/2);
 // 호출번호 전광판 (동쪽 벽, 퇴식구 아래쪽)
 D2.boardDraw=(g,w,h)=>{g.fillStyle='#14110c';g.fillRect(0,0,w,h);g.strokeStyle='#e9cf8a';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);g.textAlign='center';g.fillStyle='#e9cf8a';g.font='28px "SgYeonsung",sans-serif';g.fillText('📳 호출 번호',w/2,44);
  g.fillStyle='#ff6a3a';g.font='bold 118px "Courier New",monospace';g.fillText(D2.called?String(D2.called).padStart(2,'0'):'--',w/2,160);
  g.fillStyle='#9ac24a';g.font='26px "SgYeonsung",sans-serif';g.fillText('조리중 '+(D2.cooking||[]).map(n=>String(n).padStart(2,'0')).join(' · ')||'조리중',w/2,204);};
 D2.cooking=[];D2.boardTex=canvasTexF(420,230,D2.boardDraw,['SgYeonsung']);
 const bm=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.82),new THREE.MeshBasicMaterial({map:D2.boardTex}));bm.position.set(11.83,2.35,68.5);bm.rotation.y=-Math.PI/2;scene.add(bm);
 // 신문 꽂이 (서쪽 벽, TV 아래 바닥 쪽)
 solid(-11.83,-11.4,0,.08,65,66.2,lam(0x6a4a2a));solid(-11.83,-11.75,.08,1.1,65,66.2,lam(0x8a6a3a));
 [[0xe8e2d0,65.2],[0xd8e4ee,65.6],[0xf0e0d0,66.0]].forEach(([c,z],i)=>{const m=plane(.34,.5,lam(c),-11.72,.8-i*.02,z,Math.PI/2);m.rotation.z=(i-1)*.12;});
 plane(.9,.2,signMat('📰 신문','#3a2a1c','#ffd9a0',280,64,36),-11.82,1.3,65.6,Math.PI/2);
 D2.paperAt={x:-11.2,z:65.6};
 const b=document.createElement('button');b.className='btn hi ctx';b.id='paperBtn';b.textContent='📰 신문 보기';$('dineBtn').after(b);D2.paperBtn=b;
 const HEAD=['1면 「오늘도 탕은 따뜻했다」','사설: 식혜 밥알은 몇 톨이 적당한가','오늘의 운세: 미역국을 먹으면 길','스포츠: 냉탕·열탕 번갈아 하기 신기록 논란','생활: 쟁반을 반납하면 아주머니가 웃는다','광고: 「한 장만 더」… 수건은 충분합니다','독자 투고: 진동벨이 울릴 때마다 설렙니다'];
 b.onclick=()=>{popText('📰 '+HEAD[D2.paper%HEAD.length].split(': ')[0].split(' 「')[0]);showNotice('📰 '+HEAD[D2.paper%HEAD.length],3400);D2.paper++;};}

// ---- 손님 NPC 3명 (공유 시계로 모두 같은 장면) ----
// 한 바퀴: 입구에서 걸어와 → 카운터 대기 → 호출 → 쟁반 들고 자리 → 먹기 → 퇴식구 → 사라짐 → 쉬었다 다시.
{const SP=1.7,seatsOf=()=>DINE.seats.filter(s=>!s.low),cols=[0xf7c59f,0xb7e4c7,0xcdb4db,0xffd6a5],picks=[[7,64,1],[-7,57.5,-1],[0,64,-1]];   // [테이블 x, z, -1=왼쪽 의자 1=오른쪽]
 const len=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L;};
 picks.forEach(([tx,tz,sd],i)=>{const seat=seatsOf().find(s=>Math.abs(s.z-tz)<.01&&Math.abs(s.x-(tx+sd*1.2))<.01);if(!seat)return;
  const col=tx+sd*2.2,C=[3.6,71],E=[3.6,52.6],R=[10.4,63.5],near=[col,67.5],mid=[col,seat.z],back=[col,67.5];
  const segs=[{k:'walk',p:[E,C],tray:0},{k:'stand',d:9,at:C,tray:0,call:1},
   {k:'walk',p:[C,[3.6,67.5],near,mid,[seat.x,seat.z]],tray:1,pick:1},{k:'sit',d:30+i*4,at:[seat.x,seat.z],tray:2},
   {k:'walk',p:[[seat.x,seat.z],mid,back,[10.4,67.5],R],tray:1,leave:1},{k:'stand',d:2.2,at:R,tray:0,put:1},{k:'gone',d:9+i*3}];
  let P=0;segs.forEach(s=>{if(s.k==='walk'){s.d=len(s.p)/SP;s.L=len(s.p);}P+=s.d;s.t0=P-s.d;});
  const a=buildAvatar(cols[i%4],'jjim',null);a.g.visible=false;
  const d={a,segs,P,seat,off:i*(P/3)+7*i,tray:null,key:-1,i,num:0,ox:0,oz:0,cycle:-1};DINERS.push(d);});
 function atPoly(p,f){let L=len(p),t=f*L;for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(t<=l||i===p.length-1){const k=l?Math.min(1,t/l):1;return [p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k,Math.atan2(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])];}t-=l;}const q=p[p.length-1];return [q[0],q[1],0];}
 function dinerFrame(d,dt,near){
  const clock=Date.now()/1000+d.off,cyc=Math.floor(clock/d.P),tt=clock-cyc*d.P;let seg=d.segs[0];for(const s of d.segs)if(tt>=s.t0)seg=s;
  if(d.cycle!==cyc){d.cycle=cyc;d.num=((cyc*7+d.i*11)%30)+1;if(d.tray){dineTrayDrop2(d);}}
  const f=Math.min(1,(tt-seg.t0)/Math.max(.01,seg.d)),a=d.a,g=a.g;
  const showBell=seg.k==='stand'&&seg.call;                       // 카운터 대기 = 조리중
  if(seg.k==='gone'){g.visible=false;d.seat.taken=false;trayFor(d,0);return;}
  if(d.seat.mine){g.visible=false;trayFor(d,0);return;}
  g.visible=near;
  let x,z,ry=g.rotation.y,moving=false;
  if(seg.k==='walk'){[x,z,ry]=atPoly(seg.p,f);moving=true;d.seat.taken=seg.pick||false;}
  else if(seg.k==='stand'){x=seg.at[0];z=seg.at[1];if(seg.call)ry=0;else ry=-Math.PI/2;d.seat.taken=false;}
  else{x=seg.at[0];z=seg.at[1];ry=d.seat.ry;d.seat.taken=true;}
  // 나와 겹치면 비켜 서기(보이는 위치만)
  const dx=x-pos.x,dz=z-pos.z,dd=Math.hypot(dx,dz);let tx=0,tz=0;if(level===0&&dd<.62&&seg.k!=='sit'){const s=dd<1e-4?1:dd;tx=dx/s*(.62-dd);tz=dz/s*(.62-dd);}
  const k=Math.min(1,dt*8);d.ox+=(tx-d.ox)*k;d.oz+=(tz-d.oz)*k;
  g.position.x=x+d.ox;g.position.z=z+d.oz;g.rotation.y=ry;
  if(seg.k==='sit'){g.position.y=d.seat.y-SITB;animWalk(a,false,dt);a.legs.forEach(l=>l.rotation.x=-Math.PI/2);a.arms[1].rotation.x=-1.5+Math.sin(TT*4+d.i)*.3;a.arms[0].rotation.x=-.6;}
  else{g.position.y=0;animWalk(a,moving,dt,7);}
  trayFor(d,seg.tray,seg);
  if(seg.k==='stand'&&seg.call)D2.cooking.push(d.num);
  if(seg.k==='stand'&&seg.call&&f>.97&&d.called!==cyc){d.called=cyc;dineCallNum(d.num,near);}
  return;}
 function trayFor(d,mode,seg){
  if(mode!==1){d.a.arms[0].rotation.z=-.25;d.a.arms[1].rotation.z=.25;}
  if(!mode){if(d.tray){dineTrayDrop2(d);}return;}
  if(!d.tray){d.tray=dineTrayModel(DMENU.filter(i=>!i.sec&&!i.t&&dineSeasonOk(i.season))[(d.cycle*5+d.i*3)%12]);d.tray.userData.mode=-1;}
  if(d.tray.userData.mode!==mode){d.tray.userData.mode=mode;if(mode===1){d.a.g.add(d.tray);d.tray.position.set(0,.84,.5);d.tray.rotation.set(0,0,0);d.a.arms.forEach((m,j)=>{m.rotation.x=-1.15;m.rotation.z=j?-.5:.5;});}
   else{scene.add(d.tray);const s=d.seat,f=[Math.sin(s.ry),Math.cos(s.ry)];d.tray.position.set(s.x+f[0]*.75,.8,s.z+f[1]*.75);d.tray.rotation.set(0,0,0);}}
  if(mode===1)d.a.arms.forEach((m,j)=>{m.rotation.x=-1.15;m.rotation.z=j?-.5:.5;});
  const left=!!(seg&&seg.leave);   // 돌아가는 길: 빈 쟁반
  d.tray.userData.food.visible=!left;}
 function dineTrayDrop2(d){const g=d.tray;if(!g)return;if(g.parent)g.parent.remove(g);g.traverse(m=>{if(m.geometry)m.geometry.dispose();});d.tray=null;}
 D2.dinerFrame=dinerFrame;}
function dineCallNum(n,near){D2.called=n;D2.boardKey='';if(near&&level===0){try{voice([['u',.12],['i',.1],['a',.14],['i',.1],['eu',.1],['a',.3]],270,.07,.3,false);setTimeout(buzzSnd,100);}catch(_){}}}

// ---- 주방 소리(합성) · 매 프레임 ----
function dineKitchenSnd(dt){if(!ok())return;const d=Math.hypot(pos.x-(-3),pos.z-74.5),g=Math.max(0,1-d/22);if(g<=.02)return;const t=AC.currentTime;
 D2.kT-=dt;if(D2.kT<=0){D2.kT=rnd(1.2,2.6);if(typeof sfxLoop==='undefined')burble(.05*g,3,true);}      // 끓는 국솥 (feature/sounds가 합쳐지면 그쪽 sfxLoop('boil')이 맡음)
 D2.zT-=dt;if(D2.zT<=0){D2.zT=rnd(14,30);S.noise(t,1.1,.07*g,'highpass',2600,.6);S.noise(t+.05,.8,.04*g,'bandpass',5200,2);}   // 지글지글
 D2.cT-=dt;if(D2.cT<=0){D2.cT=rnd(7,16);S.tone(2900,t,.18,.035*g,'triangle');S.tone(3700,t+.07,.16,.03*g,'triangle');S.tone(2500,t+.2,.2,.025*g,'triangle');}   // 수저 짤그랑
 D2.pT-=dt;if(D2.pT<=0){D2.pT=rnd(4,9);for(let i=0;i<3;i++)S.noise(t+i*.17,.05,.06*g,'bandpass',600,3);}}                              // 도마 탁탁탁

// ---- 매 프레임(animWalk 뒤에서 부름) ----
function dine2Frame(dt){const s=DINE.st,inR=dineIn(),near=level===0&&pos.z>40&&Math.abs(pos.x)<30;
 // 손님 NPC
 DINERS.forEach(d=>{if(!near){d.a.g.visible=false;return;}});
 if(near){D2.cooking=[];if(s==='wait')D2.cooking.push(DINE.bell);DINERS.forEach(d=>D2.dinerFrame(d,dt,near));}
 // 내 쟁반
 if(DINE.seat)DINE.seat.mine=(s==='eat');
 if(s!==D2.prevSt){
  if(s==='tray'){dineTrayDrop();D2.tray=dineTrayModel(DINE.menu);D2.steamAmt=1;dineTrayPlace('carry');}
  else if(s==='eat'){dineTrayPlace('table');}
  else if(s==='done'){dineTrayPlace('carry');D2.tray.userData.food.visible=!!DINE.left;if(DINE.left)D2.tray.userData.food.scale.y=.45;D2.steamAmt=0;}
  else if(!s)dineTrayDrop();
  if(s==='ready'){D2.called=DINE.bell;D2.boardKey='';}
  D2.prevSt=s;}
 const carry=s==='tray'||s==='done';
 if(carry){me.arms[0].rotation.x=me.arms[1].rotation.x=-1.15;me.arms[0].rotation.z=.5;me.arms[1].rotation.z=-.5;D2.carry=true;}
 else if(D2.carry){D2.carry=false;me.arms[0].rotation.z=-.25;me.arms[1].rotation.z=.25;}
 if(s==='eat')D2.steamAmt=Math.max(.2,D2.steamAmt-dt/30);
 // 김 (내 쟁반 + 손님 쟁반)
 const stm=g=>{if(!g||!g.userData.steam)return;const amt=g===D2.tray?D2.steamAmt:.6;g.userData.steam.children.forEach((c,i)=>{const ph=(TT*.45+i/3)%1;c.position.set(c.userData.sx+Math.sin(TT*2+i*2)*.02,.12+ph*.35,c.userData.sz);c.material.opacity=Math.sin(ph*Math.PI)*.4*amt;c.scale.setScalar(.7+ph);});};
 stm(D2.tray);DINERS.forEach(d=>stm(d.tray));
 // TV · 전광판 · 신문 · 주방 소리: 식당 안(또는 가까이)에서만
 if(near&&pos.z>50){D2.tvT-=dt;if(D2.tvT<=0){D2.tvT=.5;D2.tvDraw(D2.tvTex.image.getContext('2d'),640,360);D2.tvTex.needsUpdate=true;}
  const key=D2.called+'|'+D2.cooking.join(',');if(key!==D2.boardKey){D2.boardKey=key;D2.boardDraw(D2.boardTex.image.getContext('2d'),420,230);D2.boardTex.needsUpdate=true;}}
 D2.paperBtn.classList.toggle('show',inR&&!cur&&Math.hypot(pos.x-D2.paperAt.x,pos.z-D2.paperAt.z)<1.7);
 if(inR)dineKitchenSnd(dt);}
