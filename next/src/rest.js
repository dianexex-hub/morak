// ================= 🛏 휴식존 「거창하게 쉬고 싶지만 인생을 쉬어간다는 것은 아니므로」 (REST, 2026-12-09) =================
// 구성: claude/노곤_휴식존_구성안.md. 위치는 기본안으로 본채 2층(UH):
//  서쪽 x -24~-15: z<40 수면실(예전 그대로) · z 40~52 조용히 구역(예전 626호 자리: 매트 + 정수기 + 아무도 안 보는 바둑 TV)
//  동쪽 x 15~24:  z<40 고급 안마의자 쇼룸 5종 · z 40~52 오락기 코너(예전 만화방 자리)
//  2층 살롱 뒷벽(z 52)에 긴 이름 현판. 누우면 화면이 감기듯 어두워지고 백색 소음만, 20분 누워 있으면 풍경 소리 한 번.
const REST={dim:0,noise:null,lieT:0,bellDone:0,arc:null};
// ---- 현판 ----
{const t=canvasTex(1600,420,(g,w,h)=>{g.fillStyle='#3a2a1c';g.fillRect(0,0,w,h);g.strokeStyle='#d9b45a';g.lineWidth=10;g.strokeRect(18,18,w-36,h-36);
  g.fillStyle='#f3e6cf';g.textAlign='center';g.font='bold 64px Deogon,HsGlidingSerif,serif';g.fillText('거창하게 쉬고 싶지만',w/2,140);g.fillText('인생을 쉬어간다는 것은 아니므로',w/2,236);
  g.fillStyle='#d9b45a';g.font='34px HsSaemaul,sans-serif';g.fillText('※ 이곳에서 결심한 퇴사·이민·잠수는 무효입니다 · 절전 모드만 허용 · 재부팅 금지',w/2,340);});
 plane(7.2,7.2*420/1600,lam(0xffffff,{map:t,emissive:0x221810}),0,UH+2.75,51.82,Math.PI);
 plane(1.8,.42,signMat('🛏 거창 휴게실 · 수면실','#1f2540','#c8d0ff',640,150,54),-14.83,UH+2.75,33.9,Math.PI/2);
 plane(1.8,.42,signMat('💺 안마의자 쇼룸','#3a2a24','#ffd9a0',640,150,56),14.83,UH+2.75,33.9,-Math.PI/2);
 plane(1.8,.42,signMat('🕹 오락기 코너','#2a3a5a','#ffffff',640,150,58),14.83,UH+2.75,45.5,-Math.PI/2);
 plane(1.8,.42,signMat('🔕 조용히 구역','#1f2540','#c8d0ff',640,150,56),-14.83,UH+2.75,45.5,Math.PI/2);}
// ---- 조용히 구역 (서쪽 z 40~52): 매트 6 · 정수기 · 바둑 TV ----
{const mc=[0x3a4a7a,0x4a3a6a];[-22.3,-20.4,-18.5].forEach((x,i)=>[43.2,48.4].forEach((z,j)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.1,.08,2),lam(mc[(i+j)%2]));m.position.set(x,UH+.04,z);scene.add(m);
  const pil=new THREE.Mesh(new THREE.BoxGeometry(.45,.16,.22),lam(0xb08a5a));pil.position.set(x,UH+.15,z-.8);scene.add(pil);SLEEP.push({x,z});}));
 solid(-23.7,-23.1,UH,UH+1.3,50.6,51.2,lam(0xeef2f4),1,1);const jug=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.45,14),new THREE.MeshLambertMaterial({color:0x9ad0f0,transparent:true,opacity:.6}));jug.position.set(-23.4,UH+1.55,50.9);scene.add(jug);
 REST.water={x:-22.6,z:50.9};
 const go=canvasTex(512,300,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.fillStyle='#d8a85a';g.fillRect(106,10,300,280);g.strokeStyle='#3a2a10';g.lineWidth=1.5;
  for(let i=0;i<19;i++){const p=20+i*14.5;g.beginPath();g.moveTo(126,p);g.lineTo(126+261,p);g.stroke();g.beginPath();g.moveTo(126+i*14.5,20);g.lineTo(126+i*14.5,281);g.stroke();}
  for(let k=0;k<46;k++){g.fillStyle=k%2?'#f4f4f0':'#111';g.beginPath();g.arc(126+((Math.random()*19)|0)*14.5,20+((Math.random()*19)|0)*14.5,6.4,0,7);g.fill();}
  g.fillStyle='#bbb';g.font='16px sans-serif';g.fillText('바둑 · 152수째 장고 중',8,290);});
 solid(-21,-18,UH+1.3,UH+3.1,40.16,40.3,lam(0x111111));plane(2.8,1.64,new THREE.MeshBasicMaterial({map:go,color:0x999999}),-19.5,UH+2.2,40.31,0);}
// ---- 고급 안마의자 5종 (동쪽 z 28~40, 모두 서쪽(-x)을 봄) ----
{const tagT=canvasTex(900,300,(g,w,h)=>{g.fillStyle='#fbf7ee';g.fillRect(0,0,w,h);g.fillStyle='#3a2a24';g.textAlign='center';g.font='bold 54px HsSaemaul,sans-serif';g.fillText('체험가 ₩0 · 정가 문의',w/2,120);g.font='38px sans-serif';g.fillText('36개월 무이자 상담 가능 (상담원 없음)',w/2,210);});
 plane(3,1,lam(0xffffff,{map:tagT}),23.68,UH+2.3,34,-Math.PI/2);
 const ped=lam(0xe9e4da),glowM=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:.35,depthWrite:false});
 const C=[
  {k:'cera',top:.62,n:'🛏️ 세라빔',z:29.7,col:0xf3ecd8,trim:0xc8ccd2,dur:14,snd:'warm',start:['척추 정렬 중… 인생 정렬은 별도 상품입니다'],end:'등이 발그레~ 따끈하다'},
  {k:'body',top:.58,n:'🦾 바디수퍼바이저',z:32,col:0x1c1c1e,trim:0xd9b45a,dur:16,snd:'air',start:['「자세 확인했습니다.」','「어깨 힘 빼세요.」','「더 빼세요.」','코스 「인생 리셋」 → 지원하지 않는 코스입니다. 기본 코스로 진행합니다'],end:'온몸이 꾹— 풀렸다'},
  {k:'zero',top:.56,n:'🌌 제로G 오비터',z:34.3,col:0xf6f6f4,trim:0x9ad0f0,dur:14,snd:'none',start:['무중력 모드 ※ 중력은 그대로입니다'],end:'…잠깐 우주에 다녀왔다'},
  {k:'leg',top:.575,n:'🦶 레그 마에스트로',z:36.6,col:0x5a1a26,trim:0x2a1a14,dur:12,snd:'air',start:['꾹-꾹-쉬익… 종아리 코스'],end:'오늘 하루 수고한 다리에게 박수를 👏'},
  {k:'citrus',top:.58,n:'🍊 시트러스 시그니처',z:38.9,col:0xf08a24,trim:0xffffff,dur:12,snd:'warm',start:['No. 001 / 100 · (누가 앉아도 늘 001번)'],end:'귤향 김이 한 줄 피어오른다 🍊'},
 ];
 C.forEach(c=>{const x=21.6,g=new THREE.Group();g.position.set(x,UH,c.z);g.rotation.y=-Math.PI/2;scene.add(g);c.g=g;
  const cm=lam(c.col),tm=lam(c.trim,c.k==='body'?{emissive:0x2a2208}:{});
  const old=[];c.old=old;c.cm=cm;c.tm=tm; // old: 예전 상자 몸(furniture.js가 massage.glb로 바꿔 끼움)
  const b=(sx,sy,sz,px,py,pz,rx,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m||cm);o.position.set(px,py,pz);o.rotation.x=rx||0;g.add(o);old.push(o);return o;};
  b(1.7,.12,2.1,0,.06,.1,0,ped);old.length=0;const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.5),glowM);gl.rotation.x=-Math.PI/2;gl.position.set(0,.13,.1);g.add(gl);
  if(c.k==='cera'){b(.8,.42,2,0,.33,.15);b(.06,.06,2,-.38,.57,.15,0,tm);b(.06,.06,2,.38,.57,.15,0,tm);
   c.strip=new THREE.Mesh(new THREE.PlaneGeometry(.18,.4),new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:0}));c.strip.rotation.x=-Math.PI/2;c.strip.position.set(0,.55,0);g.add(c.strip);}
  else if(c.k==='zero'){b(.75,.45,.9,0,.35,0);b(.75,.9,.25,0,.8,-.45,-.6);b(.65,.3,.6,0,.3,.7,.3);
   const sh=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.9,20,1,true,0,Math.PI),new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.35,side:THREE.DoubleSide}));sh.rotation.x=Math.PI/2;sh.rotation.z=Math.PI/2;sh.position.set(0,.6,-.05);g.add(sh);}
  else if(c.k==='leg'){b(.9,.45,1.1,0,.35,-.2);b(.9,.85,.25,0,.75,-.72,-.3);b(.55,.4,.75,0,.3,.7,0,tm);b(.6,.12,.5,0,.52,.7,0,cm);}
  else{b(.85,.5,.95,0,.37,0);b(.85,1.1,.28,0,1.0,-.46,-.22);b(.2,.38,.95,-.46,.72,0,0,c.k==='body'?tm:cm);b(.2,.38,.95,.46,.72,0,0,c.k==='body'?tm:cm);b(.6,.38,.55,0,.25,.66,.4);
   if(c.k==='body'){b(.95,.08,.75,0,1.75,-.35,0,tm);b(.9,.06,.7,0,1.7,-.35,0);}
   if(c.k==='citrus'){const st=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,.22,8),lam(0x3a7a2a));st.position.set(0,1.66,-.55);g.add(st);const lf=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),lam(0x4a9a3a));lf.scale.set(1.4,.4,.8);lf.position.set(.1,1.74,-.55);g.add(lf);
    const pl=new THREE.Mesh(new THREE.PlaneGeometry(.4,.14),signMat('No. 001 / 100','#d9b45a','#3a2a10',300,104,40));pl.position.set(0,.42,.48);g.add(pl);}}
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.26),signMat(c.n.replace(/^\S+\s/,''),'#2a2420','#ffe2b0',440,104,44));nm.position.set(.7,.5,1.12);nm.rotation.y=0;g.add(nm);
  c.x=x;c.sx=x-.35;c.sz=c.z;c.f=-Math.PI/2;MCH.push(c);circles.push({x,z:c.z,r:.6,lv:1});});}
// ---- 오락기 코너 (동쪽 z 40~52) ----
const ARC=[];
{const cab=(x,z,col,label,k,act)=>{const g=new THREE.Group();g.position.set(x,UH,z);g.rotation.y=-Math.PI/2;scene.add(g);
  const m=lam(col);const b=(sx,sy,sz,px,py,pz,mm)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mm||m);o.position.set(px,py,pz);g.add(o);return o;};
  b(.9,1.9,.8,0,.95,0);const scr=new THREE.Mesh(new THREE.PlaneGeometry(.7,.5),new THREE.MeshBasicMaterial({color:0x2a6ad8}));scr.position.set(0,1.45,.41);g.add(scr);
  const tp=new THREE.Mesh(new THREE.PlaneGeometry(.8,.2),signMat(label,'#111','#ffd23a',400,100,46));tp.position.set(0,1.82,.41);g.add(tp);
  ARC.push({x:x-1,z,k,act,scr,g,label});circles.push({x,z,r:.5,lv:1});return g;};
 // 🥊 펀치 기계
 {const g=cab(23,42,0xc0392b,'펀치','punch');const pad=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),lam(0xe8392b));pad.scale.set(1,1.2,.7);pad.position.set(0,1.05,.55);g.add(pad);ARC[ARC.length-1].pad=pad;}
 // 🧸 인형뽑기
 {const g=cab(23,45,0xe86aa0,'인형뽑기','claw');const gl=new THREE.Mesh(new THREE.BoxGeometry(.8,.7,.7),new THREE.MeshLambertMaterial({color:0xddeeff,transparent:true,opacity:.3}));gl.position.set(0,1.45,0);g.add(gl);
  for(let i=0;i<9;i++){const t=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),lam(i%3?0xf08a24:0xf4f0e8));t.position.set(rnd(-.3,.3),1.18+rnd(0,.08),rnd(-.25,.25));g.add(t);}}
 // 🕹 테이블형 옛날 오락기 (앉으면 화면만 번쩍)
 {const g=new THREE.Group();g.position.set(18.2,UH,42.2);scene.add(g);const t=new THREE.Mesh(new THREE.BoxGeometry(1.1,.72,.8),lam(0x2a2a30));t.position.y=.36;g.add(t);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.7,.5),new THREE.MeshBasicMaterial({color:0x103a20}));scr.rotation.x=-Math.PI/2;scr.position.y=.725;g.add(scr);
  ARC.push({x:18.2,z:43.1,k:'table',scr,label:'테이블 오락기'});circles.push({x:18.2,z:42.2,r:.6,lv:1});}
 // 🐎 동전 경마 (구경만, 우승마는 늘 「노곤호」)
 {const g=new THREE.Group();g.position.set(19.6,UH,49.4);scene.add(g);const t=new THREE.Mesh(new THREE.BoxGeometry(3,.8,1.6),lam(0x2a5a3a));t.position.y=.4;g.add(t);
  const tr=new THREE.Mesh(new THREE.RingGeometry(.45,.7,32),lam(0xc8a46a));tr.scale.set(1.8,1,1);tr.rotation.x=-Math.PI/2;tr.position.y=.81;g.add(tr);
  REST.horses=[0xe8392b,0x3a7ad8,0xf2c14a,0x8a4ad8].map((c,i)=>{const h=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.18),lam(c));h.position.y=.88;g.add(h);return {m:h,a:i*.2,sp:rnd(.5,.7),r:.52+i*.055};});
  ARC.push({x:19.6,z:48.1,k:'horse',label:'동전 경마'});circles.push({x:19.6,z:49.4,r:1.2,lv:1});boxes.push({x0:18.1,x1:21.1,z0:48.6,z1:50.2,lv:1});}
 const b=document.createElement('button');b.className='btn hi ctx';b.id='arcBtn';$('shopBtn').after(b);b.onclick=arcPlay;
 const w=document.createElement('button');w.className='btn hi ctx';w.id='waterBtn';w.textContent='🥤 정수기 물 마시기';b.after(w);
 w.onclick=()=>{waterSnd();popText('종이컵 뽑고… 꼴꼴꼴');setTimeout(()=>{gulp(0);popText('꿀꺽. 구겨서 버린다');},1600);};
 const ov=document.createElement('div');ov.id='restDim';ov.style.cssText='position:fixed;inset:0;background:#05060c;opacity:0;pointer-events:none;z-index:3;transition:opacity 1.2s';document.body.appendChild(ov);}
function arcNear(){if(level!==1)return null;return ARC.find(a=>Math.hypot(pos.x-a.x,pos.z-a.z)<1.4)||null;}
function arcPlay(){const a=arcNear();if(!a||REST.arc)return;REST.arc={a,t:0};
 if(a.k==='punch'){coinSnd();popText('샌드백이 내려온다… 한 방!');setTimeout(()=>{punchSnd();me.arms[1].rotation.x=-1.6;const G=['노곤','매우 노곤','잠깐 누우세요'][(Math.random()*3)|0];showNotice(`🥊 등급: 「${G}」`,2600);},1100);}
 else if(a.k==='claw'){coinSnd();popText('집게가 내려간다…');setTimeout(()=>{clawSnd();if(Math.random()<.12)showNotice('🧸 양머리 수건 인형을 뽑았다!\n(들고 다니긴 무겁다)',3000);else popText(['…거의 잡았는데','집게가 힘이 없다','귤 인형이 미끄러졌다'][(Math.random()*3)|0]);},1800);}
 else if(a.k==='table'){popText('화면이 번쩍 — 「휴식 중에는 게임도 쉽니다」');}
 else if(a.k==='horse'){coinSnd();popText('짤랑! 4번 말에 걸었다');setTimeout(()=>{chimeSnd&&chimeSnd();showNotice('🐎 우승: 노곤호\n(이번에도 노곤호)',3000);},5000);}
 setTimeout(()=>{REST.arc=null;},a.k==='horse'?5200:2000);}
// ---- 안마 (v4.js MASS를 이어 씀: 의자마다 코스·시간·소리) ----
function massStart(c){MASS.on=true;MASS.t=c.dur;MASS.ch=c;MASS.say=0;pos.x=c.sx;pos.z=c.sz;faceYaw=c.f;popText(`${c.n} · 체험 시작 (${c.dur}초)`);}
function massTick(dt){const c=MASS.ch;pos.x=c.sx;pos.z=c.sz;faceYaw=c.f; // 앉은 높이·떨림은 campus.js sitFix
 const el=c.dur-MASS.t,i=Math.floor(el/2.6);if(i<c.start.length&&i>=MASS.say){MASS.say=i+1;showSub(c.start[i],2500);if(c.k==='body')voice([['a',.12],['e',.1],['i',.14],['a',.3]],260,.1,0,false);}
 if(c.strip){c.strip.material.opacity=.8;c.strip.position.z=Math.sin(el*.9)*.7;}
 if(Math.random()<dt*1.2)massHum(c.snd==='none'?'warm':c.snd);}
function massEnd(c){if(c.strip)c.strip.material.opacity=0;popText(c.end);if(c.k==='leg'&&ok())for(let i=0;i<6;i++)S.noise(AC.currentTime+.3+i*.12,.04,.3,'bandpass',1800,1);}
// ---- 매 프레임: 버튼 · 눕기 어둡게 + 백색 소음 · 20분 풍경 · 경마 ----
function restFrame(dt){const lv1=level===1;
 const an=arcNear();$('arcBtn').classList.toggle('show',!!an&&!REST.arc);if(an)$('arcBtn').textContent={punch:'🥊 펀치 한 방',claw:'🧸 인형뽑기',table:'🕹 앉아서 해 보기',horse:'🐎 동전 넣고 구경'}[an.k];
 $('waterBtn').classList.toggle('show',lv1&&Math.hypot(pos.x-REST.water.x,pos.z-REST.water.z)<1.4);
 if(REST.horses)REST.horses.forEach(h=>{h.a+=dt*h.sp*.6;h.m.position.x=Math.cos(h.a)*h.r*1.8;h.m.position.z=Math.sin(h.a)*h.r;h.m.rotation.y=-h.a;});
 ARC.forEach(a=>{if(a.k==='table'&&a.scr)a.scr.material.color.setHex(REST.arc&&REST.arc.a===a&&Math.sin(TT*30)>0?0x9aff9a:0x103a20);});
 const sleeping=lv1&&!!lying&&pos.x<-15;$('restDim').style.opacity=sleeping?.82:0;
 if(sleeping){REST.lieT+=dt;if(REST.lieT>1200&&!REST.bellDone){REST.bellDone=1;windBell();showNotice('푹 쉬셨습니다.\n인생은 그대로 있습니다.',4200);}}else{REST.lieT=0;REST.bellDone=0;}
 if(sleeping&&!REST.noise&&ok()){const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=900;const g=AC.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.09,AC.currentTime+1.5);s.connect(f);f.connect(g);g.connect(master);s.start();REST.noise={s,g};}
 else if(!sleeping&&REST.noise){const n=REST.noise;n.g.gain.linearRampToValueAtTime(0,AC.currentTime+.6);setTimeout(()=>{try{n.s.stop();}catch(_){}},800);REST.noise=null;}}
// ---- 계단 안내 (2026-12-09): 대계단 발치 위에 걸린 안내판 · 2층 계단참에 1층 안내 ----
{const up=signMat('↑ 2층 · 거창 휴게실 (수면실 · 안마의자 · 오락기)','#3a2a1c','#ffe2b0',1100,150,46),dn=signMat('↓ 1층 로비 · 식당 · 한옥 탈의실','#3a2a1c','#ffe2b0',1000,150,48);
 plane(3.6,.46,up,0,2.75,33.9,Math.PI);plane(3.4,.46,dn,0,UH+2.6,40.35,0);}
