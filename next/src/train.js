// ===== 🚂 U자 레일 기차 (2026-12-22) =====
// 역 4개. 역에서 「기차 타기」 → 갈 곳 고르기 → 두 칸 기차에 앉아 이동. 내 화면의 기차는 늘 가까운 역에 와서 기다림(기다리는 시간 없음).
// 다른 손님이 타고 가면 그 자리에 칸 하나를 그려 줌. 소리는 전부 합성(칙칙·기적·종).
const TRAIN={ride:null,s:0,v:0,at:0,want:0,ph:0,chk:0,VM:11,AC:4,peers:[]};
TRAIN.curve=new THREE.CatmullRomCurve3(RAIL_PTS.map(a=>new THREE.Vector3(a[0],0,a[1])),false,'centripetal');TRAIN.curve.arcLengthDivisions=900;TRAIN.L=TRAIN.curve.getLength();
const STN=[ // p 내리는 자리, c 승강장 중심, w 승강장 크기(x,z)
 {n:'출발역',z:'A',at:[-22.35,1],p:[-25.6,1],c:[-24.4,1],w:[2,9]},{n:'숲속역',z:'B',at:[-33.6,-54],p:[-37.6,-54],c:[-36.3,-54],w:[2.4,8]},
 {n:'폭포역',z:'C',at:[6,-44.2],p:[6,-48],c:[6,-46.6],w:[9,2.2]},{n:'장터역',z:'D',at:[48.8,-16],p:[53,-16],c:[51.6,-16],w:[2.4,9]}];
STN.forEach(S=>{let b=0,d=1e9;for(let i=0;i<=900;i++){const p=TRAIN.curve.getPointAt(i/900),q=Math.hypot(p.x-S.at[0],p.z-S.at[1]);if(q<d){d=q;b=i/900*TRAIN.L;}}S.s=b;});
TRAIN.s=STN[0].s;
{// ---- 레일·침목·자갈 ----
 const C=TRAIN.curve,L=TRAIN.L,n=Math.floor(L/.75),o=new THREE.Object3D(),tie=new THREE.InstancedMesh(new THREE.BoxGeometry(1.7,.1,.24),lam(0x5a4030),n);
 for(let i=0;i<n;i++){const u=(i+.5)/n,p=C.getPointAt(u),t=C.getTangentAt(u);o.position.set(p.x,.05,p.z);o.rotation.y=Math.atan2(t.x,t.z);o.updateMatrix();tie.setMatrixAt(i,o.matrix);}tie.userData.dyn=1;tie.frustumCulled=false;scene.add(tie);
 const strip=(off,w,y,mat)=>{const N=260,P=[],U=[],I=[];for(let i=0;i<=N;i++){const u=i/N,p=C.getPointAt(u),t=C.getTangentAt(u),nx=t.z,nz=-t.x;for(const k of [-1,1]){P.push(p.x+nx*(off+k*w/2),y,p.z+nz*(off+k*w/2));U.push(k,u*L/2);}if(i<N){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.userData.dyn=1;scene.add(m);};
 strip(0,2.7,.012,lam(0x7a736a,{side:THREE.DoubleSide}));for(const k of [-.55,.55]){strip(k,.09,.17,lam(0xb9bec4,{side:THREE.DoubleSide}));strip(k,.14,.11,lam(0x6a4a3a,{side:THREE.DoubleSide}));}
 // 출발역 끝 막이, 마당 안 레일은 부딪힘
 for(const [x,z] of [RAIL_PTS[0],RAIL_PTS[RAIL_PTS.length-1]]){cBox(1.7,.5,.3,lam(0xc0392b),x,.55,z);cBox(.2,.6,.2,lam(0x4a3222),x-.6,.3,z);cBox(.2,.6,.2,lam(0x4a3222),x+.6,.3,z);}
 boxes.push({x0:-23.3,x1:-21.1,z0:-4.6,z1:6.3,lv:0});}
{// ---- 역: 승강장 + 지붕 + 역 이름판 ----
 const wd=lam(0x9a7350),pt=lam(0x4a3222),rf=lam(0x3a4252),bn=lam(0x7a5838);
 STN.forEach(S=>{const [x,z]=S.c,[w,d]=S.w,lx=w>d;cBox(w,.1,d,wd,x,.055,z);
  const out=lx?[0,-1]:[Math.sign(S.p[0]-S.at[0]),0];S.face=Math.atan2(-out[0],-out[1]);
  const r=cBox(lx?w-1:2.6,.12,lx?2.6:d-1,rf,x+out[0]*.2,3,z+out[1]*.2);cBox(lx?w-1.4:.5,.22,lx?.5:d-1.4,rf,x+out[0]*.2,3.15,z+out[1]*.2);
  for(const k of [-1,1]){const px=lx?x+k*(w/2-.9):x+out[0]*.8,pz=lx?z+out[1]*.8:z+k*(d/2-.9);cBox(.16,3,.16,pt,px,1.5,pz);circles.push({x:px,z:pz,r:.16,lv:0});}
  // 역 이름판(양면)
  const sx=lx?x+w/2-2.4:x+out[0]*.8,sz=lx?z+out[1]*.8:z+d/2-2.2;for(const k of [0,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.62),litSign('🚂 '+S.n,'#fff6e6','#a8401a',440,144,66));m.position.set(sx+(lx?0:(k?-.02:.02)),2.35,sz+(lx?(k?-.02:.02):0));m.rotation.y=(lx?0:Math.PI/2)+(k?Math.PI:0);scene.add(m);}
  const l=new THREE.PointLight(0xffc98a,1,11,1.8);l.position.set(x+out[0]*.4,2.6,z+out[1]*.4);scene.add(l);
  const lm=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),lampMat);lm.position.set(x+out[0]*.4,2.75,z+out[1]*.4);scene.add(lm);});}
// ---- 기차 두 칸 ----
function trainCar(front){const g=new THREE.Group(),red=lam(0xc23a28),cr=lam(0xf4e6c8),dk=lam(0x2c2a2e),wd=lam(0x9a6a3c),go=lam(0xe0b040,{emissive:0x2a1c00});
 const b=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
 b(1.5,.16,2.9,dk,0,.34,0);b(1.56,.5,.1,red,0,.68,-1.42);b(1.56,.5,.1,red,0,.68,1.42);b(.08,.42,2.9,red,-.76,.63,0);b(.08,.42,1.0,red,.76,.63,-.95);b(.08,.42,1.0,red,.76,.63,.95);b(1.6,.06,.12,cr,0,.95,-1.42);b(1.6,.06,.12,cr,0,.95,1.42);b(.1,.06,2.9,cr,-.76,.86,0);
 for(const z of [-.75,.65]){b(1.3,.1,.5,wd,0,.62,z);b(1.3,.5,.08,wd,0,.88,z-.28);}
 for(const x of [-.72,.72])for(const z of [-1.38,1.38])b(.07,1.5,.07,dk,x,1.55,z);
 const rf=new THREE.Group();g.add(rf);g.roof=rf;rf.add(b(1.8,.09,3.2,red,0,2.34,0),b(1.5,.1,2.9,cr,0,2.43,0)); // 타는 동안은 지붕을 숨겨 내가 보이게
 for(const x of [-.55,.55])for(const z of [-.9,.9]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.1,16),dk);w.rotation.z=Math.PI/2;w.position.set(x,.38,z);w.position.y=.36;g.add(w);}
 for(const z of [-1,0,1])for(const x of [-.86,.86]){const l=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),lampMat);l.position.set(x,2.2,z);g.add(l);}
 if(front){// 기관부: 짧은 보일러 + 굴뚝(온천표) + 앞등
  b(1.3,.7,.9,dk,0,.75,1.9);const bo=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,1,18),red);bo.rotation.x=Math.PI/2;bo.position.set(0,1.15,1.95);g.add(bo);const ca=new THREE.Mesh(new THREE.CylinderGeometry(.44,.44,.08,18),go);ca.rotation.x=Math.PI/2;ca.position.set(0,1.15,2.46);g.add(ca);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.2,.13,.6,12),dk);st.position.set(0,1.8,2.05);g.add(st);const li=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),lampMat);li.position.set(0,1.15,2.54);g.add(li);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),signMat('♨','#e0b040','#7a1a10',128,128,96));s.position.set(0,.68,2.36);g.add(s);}
 return g;}
TRAIN.cars=[trainCar(1),trainCar(0)];TRAIN.cars.forEach(g=>{g.userData.dyn=1;scene.add(g);});TRAIN.spare=[0,1,2].map(()=>{const g=trainCar(0);g.visible=false;scene.add(g);return g;});
TRAIN.puff=[...Array(10)].map(()=>{const o={s:mkSprite(),life:Math.random(),sp:.8,x:0,z:-500,drift:rnd(-.3,.3),kind:4};return o;});
const _tp=new THREE.Vector3(),_tt=new THREE.Vector3();
function trainAt(s){const u=Math.max(0,Math.min(1,s/TRAIN.L));TRAIN.curve.getPointAt(u,_tp);TRAIN.curve.getTangentAt(u,_tt);return [_tp.x,_tp.z,Math.atan2(_tt.x,_tt.z)];}
// ---- 소리 ----
function whistleSnd(v=.1){if(!ok()||v<=0)return;const t=AC.currentTime;[[622,0,.32],[740,0,.32],[622,.42,.9],[740,.42,.9],[932,.42,.9]].forEach(([f,d,l])=>S.tone(f,t+d,l,v*.4,'triangle'));S.noise(t,.3,v*.3,'bandpass',1800,2);S.noise(t+.42,.8,v*.3,'bandpass',1800,2);}
function chugSnd(k,v){if(!ok()||v<=0)return;const t=AC.currentTime;S.noise(t,.09,v*(k%4?.55:.9),'bandpass',k%2?420:300,1.1);S.noise(t+.005,.03,v*.35,'highpass',2600,1);}
function dingSnd(v=.08){if(!ok())return;const t=AC.currentTime;[1047,1319,1568].forEach((f,i)=>S.tone(f,t+i*.14,.9,v));}
// ---- 고르는 창 ----
{const st=document.createElement('style');st.textContent=`#railPan{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);width:min(340px,92vw);background:#fff8ea;color:#3a2414;border:3px solid #b8452a;border-radius:18px;padding:14px;z-index:31;display:none;box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 15px 'Noto Sans KR',sans-serif}
#railPan.show{display:block}#railPan h4{margin:0 0 10px;font-size:16px;font-weight:600}#railPan button{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:46px;margin-top:6px;padding:8px 14px;border:1px solid #dcbf98;border-radius:12px;background:#fff;color:#3a2414;font:500 15px 'Noto Sans KR',sans-serif;cursor:pointer}
#railPan button small{color:#8a6a4a;font-size:12px}#railPan button:disabled{opacity:.45;cursor:default}#railPan #railX{justify-content:center;background:none;border:none;min-height:36px;color:#8a6a4a}`;document.head.appendChild(st);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='railBtn';b.textContent='🚂 기차 타기';$('peelBtn').after(b);
 const p=document.createElement('div');p.id='railPan';document.body.appendChild(p);const D=['첫 탕 · 탈의실','큰 노천탕 · 히노키탕 · 쑥탕 · 사우나','폭포 전망탕 · 폭포탕 · 슬라이드','귤탕 · 바나나우유탕 · 노점 · 매점'];
 b.onclick=()=>{const k=railNear();if(k<0)return;p.innerHTML='<h4>어디로 갈까요?</h4>';STN.forEach((S,i)=>{const q=document.createElement('button');q.dataset.i=i;q.innerHTML=`<span>${ZNAME[S.z]}</span><small>${i===k?'지금 여기':D[i]}</small>`;q.disabled=i===k;q.onclick=()=>{p.classList.remove('show');railGo(k,i);};p.appendChild(q);});
  const x=document.createElement('button');x.id='railX';x.textContent='닫기';x.onclick=()=>p.classList.remove('show');p.appendChild(x);p.classList.add('show');};}
function railNear(){return level===0&&!TRAIN.ride&&!MC.on&&!cur&&!SLIDE.ride?STN.findIndex(S=>Math.abs(pos.x-S.c[0])<S.w[0]/2+1.8&&Math.abs(pos.z-S.c[1])<S.w[1]/2+1.2):-1;}
function railGo(a,b){if(TRAIN.ride||a===b)return;lying=null;if(SIT.on){SIT.on=null;$('sitBtn').textContent='🪑 앉기';}
 MC.free=false;TRAIN.s=STN[a].s;TRAIN.v=0;TRAIN.at=a;TRAIN.dir=b>a?1:-1;TRAIN.ride={a,b,ph:'on',t:0,from:[pos.x,pos.z]};whistleSnd(.12);$('railBtn').classList.remove('show');$('mcBtn').classList.remove('show');}
const railHeading=()=>{const r=trainAt(TRAIN.s);return r[2]+(TRAIN.dir<0?Math.PI:0);};
TRAIN.dir=1;
function trainFrame(dt){const T=TRAIN,R=T.ride;
 if(!T.merged){T.merged=1;[...T.cars,...T.spare].forEach(g=>{const v=g.visible;g.visible=true;mergeUnder(g,new Set([g.roof]));mergeUnder(g.roof);g.visible=v;});} // 그리기 수 줄이기(perf.js가 준비된 뒤)
 // 달리기: 목표 역까지 가속·감속
 const move=(goal,vm)=>{const d=goal-T.s,ad=Math.abs(d);if(ad<.03){T.s=goal;T.v=0;return true;}T.dir=d>0?1:-1;T.v=Math.min(T.v+T.AC*dt,vm,Math.sqrt(2*T.AC*ad)+.15);const st=Math.min(ad,T.v*dt);T.s+=T.dir*st;T.ph+=st;return false;};
 let arrived=false;T.cars.forEach(g=>{g.roof.visible=!R&&!MC.on;});
 if(R){R.t+=dt;
  if(R.ph==='go')arrived=move(STN[R.b].s,T.VM);}
 else if(MC.on)mcDrive(dt);
 else if(started&&level===0){let k=0,bd=1e9;STN.forEach((S,i)=>{const d=Math.hypot(pos.x-S.at[0],pos.z-S.at[1]);if(d<bd){bd=d;k=i;}});if(Math.abs(STN[k].s-T.s)>70&&bd>25)T.s=STN[k].s+(STN[k].s>T.s?-30:30);T.want=k;if(move(STN[k].s,14))T.at=k;}
 mcFollow(dt);
 // 칸 놓기(앞칸이 진행 방향). 출발역·장터역 끝에서도 칸이 레일 위에 있도록 가운데를 기준으로
 const seat=[];T.cars.forEach((g,i)=>{const s=T.s+T.dir*(i?-1.75:1.75),[x,z,y]=trainAt(s);g.position.set(x,Math.sin(T.ph*2.1+i)*.008*Math.min(1,T.v/4),z);g.rotation.y=y+(T.dir<0?Math.PI:0);seat.push([x,z,g.rotation.y]);});
 if(R){const [x,z,ry]=seat[0],sx=x+Math.sin(ry)*.6-Math.cos(ry)*.3,sz=z+Math.cos(ry)*.6+Math.sin(ry)*.3;
  if(R.ph==='on'){const f=Math.min(1,R.t/.7);pos.set(R.from[0]+(sx-R.from[0])*f,.45*f+Math.sin(f*Math.PI)*.25,R.from[1]+(sz-R.from[1])*f);faceYaw=ry;if(f>=1){R.ph='go';R.yaw=ry;popText(`🚂 ${ZNAME[STN[R.b].z]}까지 출발!`);}}
  else if(R.ph==='go'){pos.set(sx,.45,sz);let d=ry-R.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));camYaw+=d;R.yaw=ry;faceYaw=ry;if(R.t<1.6)camYaw=angLerp(camYaw,ry+Math.PI-.5,Math.min(1,dt*2.4));seatPose(me,true);me.arms.forEach(a=>a.rotation.x=-.6);
   if(arrived){R.ph='off';R.t=0;R.from=[pos.x,pos.z];dingSnd();}}
  else{const f=Math.min(1,R.t/.7),S=STN[R.b];pos.set(R.from[0]+(S.p[0]-R.from[0])*f,.45*(1-f)+Math.sin(f*Math.PI)*.25,R.from[1]+(S.p[1]-R.from[1])*f);faceYaw=S.face+Math.PI;
   if(f>=1){pos.y=0;T.at=R.b;T.ride=null;showNotice(`${S.n}\n${ZNAME[S.z]}에 도착했어요`,2400);}}}
 mcPlace(dt);
 // 소리·연기
 const near=level===0?Math.max(0,1-Math.hypot(pos.x-seat[0][0],pos.z-seat[0][1])/26):0;
 if(T.v>.6&&started){const k=Math.floor(T.ph/1.15);if(k!==T.chk){T.chk=k;chugSnd(k,near*.12);}}
 T.puff.forEach((o,i)=>{o.life+=dt*(.35+T.v*.06);if(o.life>1){o.life=0;const h=seat[0];o.x=h[0]+Math.sin(h[2])*2.05;o.z=h[1]+Math.cos(h[2])*2.05;}const L=o.life;o.s.position.set(o.x+o.drift*L,2.1+L*2.2,o.z);o.s.scale.setScalar(.35+L*1.7);o.s.material.opacity=Math.sin(L*Math.PI)*(T.v>.3?.4:.16);o.s.material.color.setScalar(.55+.45*shared.lite.value);});
 // 기차에 탄 다른 손님: 그 자리에 칸 하나
 let n=0;NET.peers.forEach(p=>{if(n<3&&p.py>.4&&p.py<.5&&railDist(p.px,p.pz)<1.2&&Math.hypot(p.px-seat[0][0],p.pz-seat[0][1])>2.4){const g=T.spare[n++],f=p.a.g.rotation.y;g.visible=true;g.position.set(p.px-Math.sin(f)*.6+Math.cos(f)*.3,0,p.pz-Math.cos(f)*.6-Math.sin(f)*.3);g.rotation.y=f;}});for(;n<3;n++)T.spare[n].visible=false;
 T.ui=(T.ui||0)-dt;if(T.ui<0){T.ui=.2;const k=started?railNear():-1;$('railBtn').classList.toggle('show',k>=0);$('mcBtn').classList.toggle('show',k>=0);if(k<0)$('railPan').classList.remove('show');zonesFrame();}}
function trainHud(){if(MC.on)return mcHud();const R=TRAIN.ride;if(!R)return null;const S=STN[R.b];let nx=S;STN.forEach(q=>{if((q.s-TRAIN.s)*TRAIN.dir>.5&&(q.s-STN[R.b].s)*TRAIN.dir<=0&&Math.abs(q.s-TRAIN.s)<Math.abs(nx.s-TRAIN.s))nx=q;});return ['🚂 레일 기차',nx===S?`이번 역은 ${S.n} · ${ZNAME[S.z]}`:`${nx.n} 지나는 중 · ${S.n}까지`];}
