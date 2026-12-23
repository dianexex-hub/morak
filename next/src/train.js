// ===== 🚇 전동차 노선 (2026-12-22 레일, 2026-12-23 전동차로) =====
// 역 4개. 역에서 「전동차 타기」 → 갈 곳 고르기 → 문으로 들어가 옆 의자에 앉아 이동. 내 화면의 전동차는 늘 가까운 역에 와서 문을 열고 기다림.
// 다른 손님이 타고 가면 그 자리에 칸 하나를 그려 줌. 차 모형과 소리는 metro.js(전부 합성음).
const TRAIN={ride:null,s:0,v:0,at:0,want:0,ph:0,chk:0,VM:10.2,AC:3.6,GAP:2.65,door:1,peers:[]};
TRAIN.curve=new THREE.CatmullRomCurve3(RAIL_PTS.map(a=>new THREE.Vector3(a[0],0,a[1])),false,'centripetal');TRAIN.curve.arcLengthDivisions=1800;TRAIN.L=TRAIN.curve.getLength();
const STN=[ // p 내리는 자리, c 승강장 중심, w 승강장 크기(x,z)
 {n:'출발역',z:'A',at:[-22.2,1],p:[-25.6,1],c:[-24.4,1],w:[2,9]},{n:'숲속역',z:'B',at:[-33.6,-54],p:[-37.6,-54],c:[-36.3,-54],w:[2.4,8]},
 {n:'폭포역',z:'C',at:[6,-44.3],p:[6,-48],c:[6,-46.6],w:[9,2.2]},{n:'장터역',z:'D',at:[48.8,-16],p:[53,-16],c:[51.6,-16],w:[2.4,9]}];
STN.forEach(S=>{let b=0,d=1e9;for(let i=0;i<=3600;i++){const p=TRAIN.curve.getPointAt(i/3600),q=Math.hypot(p.x-S.at[0],p.z-S.at[1]);if(q<d){d=q;b=i/3600*TRAIN.L;}}S.s=b;});
TRAIN.s=STN[0].s;
// 레일을 따라가는 띠(ribbon: 눕힌 것, fence: 세운 것)
function railPts(s0,s1,f){const n=Math.max(2,Math.ceil((s1-s0)/.6)),C=TRAIN.curve;for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,u=Math.min(1,s/TRAIN.L),p=C.getPointAt(u),t=C.getTangentAt(u);f(i,n,p.x,p.z,t.z,-t.x,s);}} // (법선은 앞을 볼 때 왼쪽이 +)
function railMesh(P,U,I,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.userData.dyn=1;scene.add(m);return m;}
function railRibbon(s0,s1,off,w,y,mat){const P=[],U=[],I=[];railPts(s0,s1,(i,n,x,z,nx,nz,s)=>{for(const k of [-1,1]){P.push(x+nx*(off+k*w/2),y,z+nz*(off+k*w/2));U.push(k,s/2);}if(i<n){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}});return railMesh(P,U,I,mat);}
function railFence(s0,s1,off,y0,y1,mat){const P=[],U=[],I=[];railPts(s0,s1,(i,n,x,z,nx,nz,s)=>{for(const y of [y0,y1]){P.push(x+nx*off,y,z+nz*off);U.push(s/2,y);}if(i<n){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}});return railMesh(P,U,I,mat);}
function railSpans(test){const o=[];let on=null;for(let s=0;s<=TRAIN.L;s+=.4){const p=TRAIN.curve.getPointAt(Math.min(1,s/TRAIN.L)),t=test(p.x,p.z);if(t&&on===null)on=s;if(!t&&on!==null){o.push([on,s]);on=null;}}return o;}
TRAIN.tunnels=[...railSpans((x,z)=>x<-12&&z<-71.5),...railSpans((x,z)=>x>46&&z<-55.5)];
TRAIN.bridge=railSpans((x,z)=>((x-ZPOND.x)/(ZPOND.rx+1.2))**2+((z-ZPOND.z)/(ZPOND.rz+1.2))**2<1.12);
{// ---- 레일·콘크리트 침목·자갈 ----
 const C=TRAIN.curve,L=TRAIN.L,n=Math.floor(L/.75),o=new THREE.Object3D(),ds={side:THREE.DoubleSide},con=lam(0xaaa69e,ds),con2=lam(0xc3c0b8,ds),tie=new THREE.InstancedMesh(new THREE.BoxGeometry(1.8,.1,.24),lam(0x9b978f),n);
 for(let i=0;i<n;i++){const u=(i+.5)/n,p=C.getPointAt(u),t=C.getTangentAt(u);o.position.set(p.x,.05,p.z);o.rotation.y=Math.atan2(t.x,t.z);o.updateMatrix();tie.setMatrixAt(i,o.matrix);}tie.userData.dyn=1;tie.frustumCulled=false;scene.add(tie);
 railRibbon(0,L,0,2.7,.012,lam(0x7a736a,ds));for(const k of [-.55,.55]){railRibbon(0,L,k,.09,.17,lam(0xc6cbd0,ds));railRibbon(0,L,k,.14,.11,lam(0x5f5a58,ds));}
 // 양 끝 막이, 마당 안 레일은 부딪힘
 for(const [x,z] of [RAIL_PTS[0],RAIL_PTS[RAIL_PTS.length-1]]){cBox(1.8,.5,.3,lam(0xf2c230),x,.6,z);cBox(1.84,.12,.32,lam(0x1b1d20),x,.6,z);for(const k of [-.6,.6])cBox(.2,.6,.2,lam(0x55595e),x+k,.3,z);}
 boxes.push({x0:-23.3,x1:-21.1,z0:-4.6,z1:7.5,lv:0});
 // 연못 다리: 콘크리트 상판 + 낮은 난간 + 불빛 기둥
 const lp=[];TRAIN.bridge.forEach(([a,b])=>{railRibbon(a,b,0,3.5,.05,con);for(const k of [-1.72,1.72]){railFence(a,b,k,0,.42,con2);railRibbon(a,b,k,.2,.43,con2);}for(let s=a+2;s<b;s+=7){const p=C.getPointAt(s/L),t=C.getTangentAt(s/L),k=(lp.length%2?1:-1)*1.86;lp.push([p.x+t.z*k,p.z-t.x*k]);}});
 const ps=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.045,1.5,6),lam(0x4a4f55),lp.length),ls=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,10,8),lampMat,lp.length);o.rotation.set(0,0,0);lp.forEach(([x,z],i)=>{o.position.set(x,.95,z);o.updateMatrix();ps.setMatrixAt(i,o.matrix);o.position.y=1.75;o.updateMatrix();ls.setMatrixAt(i,o.matrix);});for(const m of [ps,ls]){m.userData.dyn=1;m.frustumCulled=false;scene.add(m);}
 // ---- 터널: 불 켜진 콘크리트 굴 + 이끼 언덕 ----
 const tt=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#4b4e54';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){g.fillStyle='rgba(20,22,26,.55)';g.fillRect(0,y,w,3);}for(const x of [58,198]){g.fillStyle='rgba(24,26,30,.8)';g.fillRect(x-7,0,2,h);g.fillRect(x+8,0,2,h);} // u: 왼벽 0 → 천장 .5 → 오른벽 1
  for(const x of [76,180])for(const y of [128,384]){const r=g.createRadialGradient(x,y,4,x,y,86);r.addColorStop(0,'rgba(255,244,214,.75)');r.addColorStop(1,'rgba(255,240,205,0)');g.fillStyle=r;g.fillRect(x-90,y-90,180,180);g.fillStyle='#fffdf4';g.fillRect(x-3,y-34,6,68);}});tt.wrapT=THREE.RepeatWrapping;
 const tm=new THREE.MeshBasicMaterial({map:tt,side:THREE.DoubleSide}),mo=lam(0x46603a,{side:THREE.DoubleSide,flatShading:true}),sec=[];for(let i=0;i<=14;i++){const f=i/14;if(f<.2)sec.push([-2.15,f/.2*1.7]);else if(f>.8)sec.push([2.15,(1-f)/.2*1.7]);else{const a=Math.PI*(1-(f-.2)/.6);sec.push([Math.cos(a)*2.15,1.7+Math.sin(a)*1.85]);}}
 const room=(x,z,nx,nz,k,max)=>{let w=max;while(w>2.6&&ZSHAPE.some(q=>zoneIn(q,x+nx*k*w,z+nz*k*w,.5)))w-=.25;return w;}; // 걸어 다니는 곳은 덮지 않음
 const tp=[];
 TRAIN.tunnels.forEach(([a,b])=>{const M=sec.length,P=[],U=[],I=[],Q=[],V=[],J=[],K=14,mid=b-a;
  railRibbon(a,b,0,4.3,.02,new THREE.MeshBasicMaterial({color:0x35373b,side:THREE.DoubleSide}));
  railPts(a,b,(i,n,x,z,nx,nz,s)=>{sec.forEach(([k,y],j)=>{P.push(x+nx*k,y,z+nz*k);U.push(j/(M-1),(s-a)/8);if(i<n&&j<M-1){const c=i*M+j;I.push(c,c+1,c+M,c+1,c+M+1,c+M);}});
   const f=Math.min(1,(s-a)/6,(b-s)/6),e=f*f*(3-2*f),wl=room(x,z,nx,nz,1,3.1+3.9*e),wr=room(x,z,nx,nz,-1,3.1+3.9*e),h=4.3+2*e+Math.sin(s*.9)*.25*e;
   for(let j=0;j<=K;j++){const t=Math.PI*(1-j/K),c=Math.cos(t),y=Math.sin(t),w=c<0?wr:wl,r=1+Math.sin(s*1.7+j*2.3)*.035*e;Q.push(x+nx*Math.sign(c)*Math.abs(c)**.55*w*r,h*Math.max(0,y)**.55*r-.02,z+nz*Math.sign(c)*Math.abs(c)**.55*w*r);V.push(0,0);if(i<n&&j<K){const q=i*(K+1)+j;J.push(q,q+1,q+K+1,q+1,q+K+2,q+K+1);}}
   if(i%5===3&&e>.9)for(const k of [-1,1])tp.push([x+nx*k*rnd(.6,2.6),h-.7,z+nz*k*rnd(.6,2.6)]);});
  const tube=railMesh(P,U,I,tm);blockers.push(tube);railMesh(Q,V,J,mo); // 카메라가 굴 밖으로 나가지 않게
  // 입구 벽
  for(const s of [a,b]){const p=C.getPointAt(s/L),t=C.getTangentAt(s/L),sh=new THREE.Shape();sh.moveTo(-3.3,0);sh.lineTo(-3.3,4.1);sh.lineTo(-2.7,4.7);sh.lineTo(2.7,4.7);sh.lineTo(3.3,4.1);sh.lineTo(3.3,0);sh.lineTo(2.1,0);for(let j=M-1;j>=0;j--)sh.lineTo(sec[j][0]*.985,sec[j][1]*.985);sh.lineTo(-2.1,0);
   const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false}),con2);w.position.set(p.x,0,p.z);w.rotation.y=Math.atan2(t.x,t.z);w.translateZ(-.25);w.userData.dyn=1;scene.add(w);
   for(const e of [0,Math.PI]){const n=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.42),litSign('노곤 터널','#23282e','#fff6e6',380,84,48));n.position.set(p.x,4.18,p.z);n.rotation.y=Math.atan2(t.x,t.z)+e;n.translateZ(.27);scene.add(n);}}});
 const pn=new THREE.InstancedMesh(new THREE.ConeGeometry(1.1,3.6,7),lam(0x2c4a34,{flatShading:true}),tp.length);tp.forEach(([x,y,z],i)=>{const k=rnd(.7,1.25);o.position.set(x,y+1.8*k,z);o.rotation.set(0,rnd(0,6),0);o.scale.setScalar(k);o.updateMatrix();pn.setMatrixAt(i,o.matrix);});pn.userData.dyn=1;pn.frustumCulled=false;scene.add(pn);}
{// ---- 역: 콘크리트 승강장 + 노란 점자 띠 + 스크린도어 + 흰 지붕 + 역 이름판 ----
 const pf=lam(0xbab8b2),ye=lam(0xf2c230),st=lam(0x6a7077),wh=lam(0xe9ecee),bd=lam(0xd8452c),ce=lam(0xe4e2dc,{emissive:0x5a5852}),lit=METRO.lit,gl=[];
 const sign=i=>{const S=STN[i],a=STN[i-1],b=STN[i+1];return canvasTexF(640,200,(g,w,h)=>{const F='"SUIT","Noto Sans KR",sans-serif';g.fillStyle='#fbfbf8';g.fillRect(0,0,w,h);g.fillStyle='#d8452c';g.fillRect(0,132,w,20);g.textAlign='center';g.textBaseline='middle';
   g.fillStyle='#fff';g.strokeStyle='#d8452c';g.lineWidth=12;g.beginPath();g.arc(w/2,142,26,0,7);g.fill();g.stroke();g.fillStyle='#22262b';g.font='bold 26px '+F;g.fillText(String(i+1),w/2,144);g.font='bold 76px '+F;g.fillText(S.n,w/2,66);
   g.font='500 28px '+F;g.fillStyle='#4a5058';g.textAlign='left';if(a)g.fillText('◀ '+a.n,22,178);g.textAlign='right';if(b)g.fillText(b.n+' ▶',w-22,178);},['SUIT']);};
 STN.forEach((S,i)=>{const [x,z]=S.c,[w,d]=S.w,lx=w>d,len=lx?w:d;cBox(w,.1,d,pf,x,.055,z);
  const out=lx?[0,-1]:[Math.sign(S.p[0]-S.at[0]),0];S.face=Math.atan2(-out[0],-out[1]);
  const at=(o,y,l,m,W,H,D)=>cBox(lx?W:D,H,lx?D:W,m,x+(lx?l:out[0]*o),y,z+(lx?out[1]*o:l)); // o 레일에서 멀어지는 쪽, l 승강장을 따라
  const ed=-(lx?d:w)/2;S.edge=ed;at(ed+.34,.112,0,ye,len,.012,.2);at(ed+.02,.09,0,wh,len,.05,.1);
  // 스크린도어: 문 자리(±1.45, ±3.85)는 비워 둠
  for(const [a,b] of [[-3.3,-2],[-.9,.9],[2,3.3]]){const m=(a+b)/2,l=b-a;at(ed+.09,.62,m,wh,l,1.0,.07).scale.y=.42;at(ed+.09,1.36,m,bd,l,.07,.09);for(const e of [a+.04,b-.04])at(ed+.09,.75,e,st,.08,1.3,.1);
   const k=new THREE.BoxGeometry(lx?l-.1:.02,.55,lx?.02:l-.1);k.translate(x+(lx?m:out[0]*(ed+.09)),1.08,z+(lx?out[1]*(ed+.09):m));gl.push(k);}
  // 지붕과 등
  at(.35,3.02,0,wh,len-.6,.14,2.7);at(.35,2.93,0,ce,len-.8,.05,2.4);for(const o of [-.5,.9])at(o,2.89,0,lit,len-1.6,.03,.1);
  for(const k of [-1,1]){const l=k*(len/2-.9);at(.85,1.5,l,st,.14,3,.14);circles.push({x:lx?x+l:x+out[0]*.85,z:lx?z+out[1]*.85:z+l,r:.16,lv:0});}
  const tx=sign(i),sm=lam(0xffffff,{map:tx});sm.emissive.setHex(0x9a968c);sm.emissiveMap=tx;at(.85,2.42,1.7,st,2.0,.68,.05);
  for(const k of [0,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.92,.6),sm),o=.85+(k?.03:-.03);m.position.set(lx?x+1.7:x+out[0]*o,2.42,lx?z+out[1]*o:z+1.7);m.rotation.y=S.face+(k?Math.PI:0);scene.add(m);}
  const l=new THREE.PointLight(0xfff0d8,1,11,1.8);l.position.set(x+out[0]*.4,2.6,z+out[1]*.4);scene.add(l);});
 const m=new THREE.Mesh(geoJoin(gl),METRO.gl);m.userData.dyn=1;scene.add(m);}
// ---- 전동차 두 칸(뒤 칸은 돌려놓아 어느 쪽으로 가도 앞뒤가 같음) ----
{const o={L:5,doors:[-1.2,1.2],band:0xd8452c,seat:0xb8452a};TRAIN.cars=[metroCar(o),metroCar({...o,rev:1,tail:1})];TRAIN.cars.forEach(g=>scene.add(g));TRAIN.spare=[0,1,2].map(()=>{const g=metroCar(o);g.visible=false;scene.add(g);return g;});}
const _tp=new THREE.Vector3(),_tt=new THREE.Vector3();
function trainAt(s){const u=Math.max(0,Math.min(1,s/TRAIN.L));TRAIN.curve.getPointAt(u,_tp);TRAIN.curve.getTangentAt(u,_tt);return [_tp.x,_tp.z,Math.atan2(_tt.x,_tt.z)];}
function carAt(s){const a=trainAt(s-1.5),b=trainAt(s+1.5);return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1])];} // 앞뒤 대차가 레일 위에
const inTunnel=s=>TRAIN.tunnels.some(t=>s>t[0]&&s<t[1]);
// ---- 고르는 창 ----
{const st=document.createElement('style');st.textContent=`#railPan{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);width:min(340px,92vw);background:#fff8ea;color:#3a2414;border:3px solid #d8452c;border-radius:18px;padding:14px;z-index:31;display:none;box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 15px 'Noto Sans KR',sans-serif}
#railPan.show{display:block}#railPan h4{margin:0 0 10px;font-size:16px;font-weight:600}#railPan button{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:46px;margin-top:6px;padding:8px 14px;border:1px solid #dcbf98;border-radius:12px;background:#fff;color:#3a2414;font:500 15px 'Noto Sans KR',sans-serif;cursor:pointer}
#railPan button small{color:#8a6a4a;font-size:12px}#railPan button:disabled{opacity:.45;cursor:default}#railPan #railX{justify-content:center;background:none;border:none;min-height:36px;color:#8a6a4a}`;document.head.appendChild(st);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='railBtn';b.textContent='🚇 전동차 타기';$('peelBtn').after(b);
 const p=document.createElement('div');p.id='railPan';document.body.appendChild(p);const D=['첫 탕 · 탈의실','큰 노천탕 · 히노키탕 · 쑥탕 · 사우나','폭포 전망탕 · 폭포탕 · 슬라이드','귤탕 · 바나나우유탕 · 노점 · 매점'];
 b.onclick=()=>{const k=railNear();if(k<0)return;p.innerHTML='<h4>어디로 갈까요?</h4>';STN.forEach((S,i)=>{const q=document.createElement('button');q.dataset.i=i;q.innerHTML=`<span>${ZNAME[S.z]}</span><small>${i===k?'지금 여기':D[i]}</small>`;q.disabled=i===k;q.onclick=()=>{p.classList.remove('show');railGo(k,i);};p.appendChild(q);});
  const x=document.createElement('button');x.id='railX';x.textContent='닫기';x.onclick=()=>p.classList.remove('show');p.appendChild(x);p.classList.add('show');};}
function railNear(){return level===0&&!TRAIN.ride&&!MC.on&&!cur&&!SLIDE.ride?STN.findIndex(S=>Math.abs(pos.x-S.c[0])<S.w[0]/2+1.8&&Math.abs(pos.z-S.c[1])<S.w[1]/2+1.2):-1;}
function railGo(a,b){if(TRAIN.ride||a===b)return;lying=null;if(SIT.on){SIT.on=null;$('sitBtn').textContent='🪑 앉기';}
 MC.free=false;TRAIN.s=STN[a].s;TRAIN.v=0;TRAIN.at=a;TRAIN.dir=b>a?1:-1;TRAIN.door=1;METRO.ledMat.map=METRO.led[b];TRAIN.ride={a,b,ph:'on',t:0,from:[pos.x,pos.z]};$('railBtn').classList.remove('show');$('mcBtn').classList.remove('show');}
const railHeading=()=>{const r=trainAt(TRAIN.s);return r[2]+(TRAIN.dir<0?Math.PI:0);};
TRAIN.dir=1;
const RSEAT=[-.68,.42]; // 앉는 자리(앞칸 좌표, 오른쪽 의자에서 왼쪽을 봄)
TRAIN.shell=metroShell(TRAIN.cars[0],5,()=>TRAIN.ride&&/shut|go|open/.test(TRAIN.ride.ph));
function trainFrame(dt){const T=TRAIN,R=T.ride;
 if(!T.merged){T.merged=1;[...T.cars,...T.spare].forEach(metroMerge);} // 그리기 수 줄이기(perf.js가 준비된 뒤)
 // 달리기: 목표 역까지 가속·감속
 const move=(goal,vm)=>{const d=goal-T.s,ad=Math.abs(d);if(ad<.03){T.s=goal;T.v=0;return true;}T.dir=d>0?1:-1;T.v=Math.min(T.v+T.AC*dt,vm,Math.sqrt(2*T.AC*ad)+.15);const st=Math.min(ad,T.v*dt);T.s+=T.dir*st;T.ph+=st;return false;};
 let arrived=false;
 if(R){R.t+=dt;
  if(R.ph==='go')arrived=move(STN[R.b].s,T.VM);}
 else if(MC.on)mcDrive(dt);
 else if(started&&level===0){let k=0,bd=1e9;STN.forEach((S,i)=>{const d=Math.hypot(pos.x-S.at[0],pos.z-S.at[1]);if(d<bd){bd=d;k=i;}});if(Math.abs(STN[k].s-T.s)>70&&bd>25)T.s=STN[k].s+(STN[k].s>T.s?-30:30);if(T.want!==k)METRO.ledMat.map=METRO.led[k];T.want=k;if(move(STN[k].s,13))T.at=k;}
 mcFollow(dt);
 // 문: 역에 서 있으면 승강장 쪽(앞을 볼 때 왼쪽, 거꾸로 가면 오른쪽)이 열림
 const stop=T.v<.01&&!MC.on&&STN.some(S=>Math.abs(S.s-T.s)<.06),want=stop&&!(R&&(R.ph==='shut'||R.ph==='go'))?1:0,near=level===0&&started?Math.max(0,1-Math.hypot(pos.x-T.cars[0].position.x,pos.z-T.cars[0].position.z)/26):0;
 if(want!==T.want1){if(T.want1!==undefined)doorSnd(want,near*.12);T.want1=want;}
 T.door+=Math.sign(want-T.door)*Math.min(Math.abs(want-T.door),dt/.75);const side=T.dir>0?0:1,dk=T.door*T.door*(3-2*T.door);
 // 칸 놓기(앞칸이 진행 방향)
 const seat=[];T.cars.forEach((g,i)=>{const [x,z,y]=carAt(T.s+T.dir*(i?-T.GAP:T.GAP));g.position.set(x,Math.sin(T.ph*2.1+i)*.006*Math.min(1,T.v/4),z);g.rotation.y=y+(T.dir<0?Math.PI:0);seat.push([x,z,g.rotation.y]);metroDoors(g,side,dk);});
 const lp=(lx,lz)=>{const [x,z,r]=seat[0];return [x+Math.cos(r)*lx+Math.sin(r)*lz,z-Math.sin(r)*lx+Math.cos(r)*lz];}; // 앞칸 안의 자리 → 세상 좌표
 if(R){const ry=seat[0][2],[sx,sz]=lp(RSEAT[0],RSEAT[1]),q=side?-1:1,D0=lp(q*1.45,-1.2),D1=lp(q*.35,-1.2);
  // 승강장 ↔ 문 ↔ 의자를 걸어서
  const walk=(P,k)=>{const d=[];let L=0;for(let i=1;i<P.length;i++){d.push(Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));L+=d[i-1];}let a=k*L;for(let i=0;i<d.length;i++){if(a<=d[i]||i===d.length-1){const f=Math.min(1,a/(d[i]||1)),A=P[i],B=P[i+1];pos.set(A[0]+(B[0]-A[0])*f,A[2]+(B[2]-A[2])*f,A[1]+(B[1]-A[1])*f);if(d[i]>.05)faceYaw=angLerp(faceYaw,Math.atan2(B[0]-A[0],B[1]-A[1]),Math.min(1,dt*12));return;}a-=d[i];}};
  const sit=()=>{pos.set(sx,.45,sz);faceYaw=ry+Math.PI/2;seatPose(me,true);me.arms.forEach(a=>a.rotation.x=-.45);};
  const path=e=>[[e[0],e[1],e[2]],[...D0,.1],[...D1,.45],[sx,sz,.45]],tm=1.3;
  if(R.ph==='on'){const k=Math.min(1,R.t/tm);walk(path([...R.from,0]),k);camYaw=angLerp(camYaw,ry+Math.PI-.52,Math.min(1,dt*2.4));if(k>=1){R.ph='shut';R.t=0;R.yaw=ry;}}
  else if(R.ph==='shut'){sit();camPitch+=(.13-camPitch)*Math.min(1,dt*3);camYaw=angLerp(camYaw,ry+Math.PI-.52,Math.min(1,dt*2.4));if(R.t>.95){R.ph='go';R.t=0;popText(`🚇 ${STN[R.b].n}행 출발합니다`);}}
  else if(R.ph==='go'){sit();let d=ry-R.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));camYaw+=d;R.yaw=ry;
   if(!R.said&&Math.abs(STN[R.b].s-T.s)<34){R.said=1;arriveSnd(.05);showNotice(`이번 역은 ${STN[R.b].n}입니다\n내리실 문은 ${T.dir>0?'왼쪽':'오른쪽'}입니다`,3200);}
   if(arrived){R.ph='open';R.t=0;}}
  else if(R.ph==='open'){sit();if(R.t>.6){R.ph='off';R.t=0;}}
  else{const S=STN[R.b],k=Math.min(1,R.t/tm);walk(path([S.p[0],S.p[1],0]).reverse(),k);
   if(k>=1){pos.y=0;faceYaw=S.face+Math.PI;T.at=R.b;T.ride=null;showNotice(`${S.n}\n${ZNAME[S.z]}에 도착했어요`,2400);}}}
 mcPlace(dt);
 // 소리: 모터·바람·이음매
 METRO.tun=R?inTunnel(T.s):MC.on?inTunnel(MC.s):false;
 if(!MC.on)motorSnd(T.v,T.v>(T.pv||0)+.001?1:.25,near);T.pv=T.v;
 if(T.v>.6&&started){const k=Math.floor(T.ph/5.3);if(k!==T.chk){T.chk=k;thumpSnd(near*.2);}}
 // 전동차에 탄 다른 손님: 그 자리에 칸 하나
 let n=0;NET.peers.forEach(p=>{if(n<3&&p.py>.4&&p.py<.5&&railDist(p.px,p.pz)<1.2&&Math.hypot(p.px-seat[0][0],p.pz-seat[0][1])>2.4){const g=T.spare[n++],f=p.a.g.rotation.y;y=f-Math.PI/2,c=Math.cos(y),q=Math.sin(y);g.visible=true;g.position.set(p.px-c*RSEAT[0]-q*RSEAT[1],0,p.pz+q*RSEAT[0]-c*RSEAT[1]);g.rotation.y=y;}});for(;n<3;n++)T.spare[n].visible=false;
 T.ui=(T.ui||0)-dt;if(T.ui<0){T.ui=.2;const k=started?railNear():-1;$('railBtn').classList.toggle('show',k>=0);$('mcBtn').classList.toggle('show',k>=0);if(k<0)$('railPan').classList.remove('show');zonesFrame();}}
function trainHud(){if(MC.on)return mcHud();const R=TRAIN.ride;if(!R)return null;const S=STN[R.b];let nx=S;STN.forEach(q=>{if((q.s-TRAIN.s)*TRAIN.dir>.5&&(q.s-STN[R.b].s)*TRAIN.dir<=0&&Math.abs(q.s-TRAIN.s)<Math.abs(nx.s-TRAIN.s))nx=q;});return ['🚇 노곤선',nx===S?`이번 역은 ${S.n} · ${ZNAME[S.z]}`:`${nx.n} 지나는 중 · ${S.n}까지`];}
