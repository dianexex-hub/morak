// ===== 🚇 전동차 모형과 소리 (2026-12-23, 다이앤 「모던한 전동차, 지하철 느낌」) =====
// metroCar(): 은색 차체 + 색 띠, 미닫이문, 긴 의자, 손잡이, LED 행선지. 자동 전동차(train.js)와 직접 모는 한 칸(manual.js)이 같이 씀.
// 칸의 좌표: 앞이 +z, 바닥 높이 .42, 반너비 1.0. 문은 g.dr[쪽][방향](쪽 0=+x·1=-x), 닫힌 모습은 g.shut 하나로 합쳐 그림.
const METRO={W:1,gl:lam(0xc4dde4,{transparent:true,opacity:.2,depthWrite:false}),
 metal:lam(0xd3d8dc),grey:lam(0x9aa1a8),dk:lam(0x16181c),mask:lam(0x1d2229),cream:lam(0xcfcdc6,{emissive:0x2c2a26}),ceil:lam(0xdedcd4,{emissive:0x6e6c64}),floor:lam(0x7f868d,{emissive:0x16181a}),
 lit:new THREE.MeshBasicMaterial({color:0xf2ead8}),head:new THREE.MeshBasicMaterial({color:0xf4faff}),tail:new THREE.MeshBasicMaterial({color:0xff3a2c})};
METRO.ledTex=txt=>canvasTex(320,80,(g,w,h)=>{g.fillStyle='#0b0c0e';g.fillRect(0,0,w,h);g.fillStyle='#ffb43a';g.font='bold 52px "SUIT","Noto Sans KR",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+3);
 g.fillStyle='rgba(11,12,14,.55)';for(let x=0;x<w;x+=4)g.fillRect(x,0,1,h);for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1);}); // 점 격자 전광판
METRO.led=['출발역','숲속역','폭포역','장터역'].map(METRO.ledTex);
METRO.ledMat=new THREE.MeshBasicMaterial({map:METRO.led[0]});
// 🗺 노선도(열차 안 문 사이 위, 승강장 가운데 매달린 판). here = 그 역에 「지금 여기」
METRO.route=here=>canvasTexF(1024,256,(g,w,h)=>{const F='"SUIT","Noto Sans KR",sans-serif',N=['출발역','숲속역','폭포역','장터역'],D=['첫 탕 · 탈의실','큰 노천탕 · 사우나','폭포 전망탕 · 슬라이드','귤탕 · 노점 · 소극장'],X=i=>137+i*250;
 g.fillStyle='#fbfbf8';g.fillRect(0,0,w,h);g.textBaseline='middle';g.fillStyle='#d8452c';g.fillRect(0,0,w,10);
 g.textAlign='left';g.font='bold 34px '+F;g.fillStyle='#22262b';g.fillText('노곤선 노선도',28,46);g.textAlign='right';g.font='500 24px '+F;g.fillStyle='#6a7077';g.fillText('◀ 양방향 운행 ▶',w-28,46);
 g.fillStyle='#d8452c';g.fillRect(X(0),120,X(3)-X(0),18);
 N.forEach((n,i)=>{const x=X(i),on=i===here;g.beginPath();g.arc(x,129,on?27:22,0,7);g.fillStyle=on?'#d8452c':'#fff';g.fill();g.lineWidth=8;g.strokeStyle='#d8452c';g.stroke();
  g.textAlign='center';g.font='bold 24px '+F;g.fillStyle=on?'#fff':'#22262b';g.fillText(String(i+1),x,131);
  g.fillStyle='#22262b';g.font='bold 38px '+F;g.fillText(n,x,182);g.font='500 23px '+F;g.fillStyle='#4a5058';g.fillText(D[i],x,221);
  if(on){g.fillStyle='#22262b';g.fillRect(x-58,70,116,30);g.fillStyle='#ffd23a';g.font='bold 22px '+F;g.fillText('지금 여기',x,86);}});},['SUIT']);
METRO.routeMat=new THREE.MeshBasicMaterial({map:METRO.route(-1),color:0xdcdcd4});
const MSEAT=[.42,.72]; // 직접 모는 칸의 운전석(왼쪽)
function metroCar({L,doors,band,seat,cab,rev,tail,mid,led}){const g=new THREE.Group(),q=new THREE.Group(),M=METRO,bd=lam(band),st=lam(seat,{emissive:0x140c08});if(rev)q.rotation.y=Math.PI;g.add(q);
 const glass=[],pane=(l,w,h,d,x,y,z,rx)=>{const k=new THREE.BoxGeometry(w,h,d);if(rx)k.rotateX(rx);k.translate(x,y,z);l.push(k);};
 const b=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(p||q).add(o);return o;};
 const rod=(r,l,m,x,y,z,ax,p)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,8),m);o.position.set(x,y,z);if(ax==='z')o.rotation.x=Math.PI/2;if(ax==='x')o.rotation.z=Math.PI/2;(p||q).add(o);return o;};
 const H=L/2,DW=1,ends=doors.slice().sort((a,b)=>a-b),segs=[];let z0=-H;for(const d of ends){segs.push([z0,d-DW/2]);z0=d+DW/2;}segs.push([z0,H]);
 // 아래: 대차·바퀴·바닥
 b(1.5,.2,L-.5,M.dk,0,.3,0);for(const z of [-H+.95,H-.95]){b(1.36,.22,1.3,M.grey,0,.27,z);for(const x of [-.56,.56])for(const e of [-.42,.42])rod(.17,.1,M.dk,x,.33,z+e,'x');}
 b(1.98,.06,L,M.floor,0,.4,0);
 // 옆벽: 문과 문 사이마다 아래판·색 띠·큰 창
 for(const x of [-M.W,M.W]){b(.05,.16,L-.2,M.dk,x*.96,.32,0);b(.07,.36,L,M.metal,x,2.26,0);b(.085,.07,L,bd,x*1.005,2.38,0);b(.06,.35,L-.04,M.cream,x*.965,2.26,0);
  for(const [a,c] of segs){const l=c-a,m=(a+c)/2;b(.07,.74,l,M.metal,x,.79,m);b(.085,.13,l,bd,x,1.0,m);b(.05,.74,l-.02,M.cream,x*.965,.79,m);
   for(const e of [a+.05,c-.05])b(.08,.94,.1,M.dk,x,1.62,e);b(.08,.05,l,M.dk,x,1.18,m);b(.08,.05,l,M.dk,x,2.06,m);pane(glass,.02,.9,l-.1,x,1.62,m);}
  for(const d of doors){b(.12,.03,DW,bd,x*.98,.435,d);b(.05,.05,.3,M.lit,x*.93,2.13,d);}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(1.32,.33),M.routeMat);m.position.set(x*.928,2.26,cab==='drive'?.55:0);m.rotation.y=-x*Math.PI/2;q.add(m);}}
 // 문짝(두 장씩 양쪽으로)
 const leaf=(p,gl,x,z)=>{b(.045,.7,.48,M.metal,x*.985,.8,z,p);b(.05,.1,.48,bd,x*.985,1.0,z,p);b(.045,.08,.48,M.metal,x*.985,2.03,z,p);for(const e of [-.21,.21])b(.045,.86,.06,M.metal,x*.985,1.57,z+e,p);pane(gl,.02,.84,.38,x*.985,1.57,z);};
 const glassMesh=(l,p)=>{const m=new THREE.Mesh(geoJoin(l),M.gl);m.userData.dyn=1;m.renderOrder=3;p.add(m);return m;};
 g.shut=new THREE.Group();q.add(g.shut);const sg=[];for(const x of [-1,1])for(const d of doors)for(const e of [-1,1])leaf(g.shut,sg,x,d+e*.245);glassMesh(sg,g.shut);
 g.dr=[0,1].map(s=>[-1,1].map(e=>{const p=new THREE.Group(),l=[],x=(s?-1:1)*(rev?-1:1);p.dz=e;p.visible=false;q.add(p);for(const d of doors)leaf(p,l,x,d+e*.245);glassMesh(l,p);return p;}));
 // 안: 긴 의자, 손잡이 봉, 손잡이
 const seatBox=(x,a,c)=>{const l=c-a,m=(a+c)/2;b(.42,.07,l,st,x*.72,.77,m);b(.07,.42,l,st,x*.92,1.02,m);b(.36,.32,l,M.grey,x*.75,.58,m);for(const e of [a,c])if(!(x>0&&e<.5&&e>-1.9))rod(.018,1.94,M.metal,x*.52,1.41,e);};
 for(const x of [-1,1])segs.forEach(([a,c],i)=>{const lo=i===0?a+.06:a+.05,hi=i===segs.length-1?(cab==='drive'?-9:c-.06):c-.05;if(hi-lo>.3)seatBox(x,lo,hi);});
 const hh=new THREE.TorusGeometry(.065,.013,5,10);for(const x of [-.5,.5]){const a=-H+.2,c=cab==='drive'?.1:H-.2;rod(.016,c-a,M.metal,x,2.12,(a+c)/2,'z');for(let z=a+.2;z<c-.1;z+=.42){if(x>0&&cab!=='drive'&&z<.1||z<-H+.9)continue; // 차 안 카메라 앞은 비움
   b(.025,.16,.012,M.cream,x,2.03,z);const t=new THREE.Mesh(hh,M.cream);t.position.set(x,1.89,z);t.rotation.y=Math.PI/2;q.add(t);}}
 // 지붕: 둥근 단면 + 냉방기 + 안쪽 등
 const rf=new THREE.Group();q.add(rf);g.roof=rf;{const s=new THREE.Shape();s.moveTo(-1.035,2.42);for(let i=0;i<=12;i++){const a=Math.PI*(1-i/12);s.lineTo(Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*1.035,2.44+Math.sin(a)**.7*.27);}s.lineTo(1.035,2.42);
  const e=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false,curveSegments:4});e.translate(0,0,-H);const o=new THREE.Mesh(e,M.grey);rf.add(o);b(1.9,.02,L-.1,M.ceil,0,2.41,0,rf);for(const x of [-.32,.32])b(.13,.03,L-.5,M.lit,x,2.39,0,rf);
  for(const z of L>4.5?[-1.25,1.25]:[-.5])b(1.2,.13,1.5,M.metal,0,2.75,z,rf);}
 // 머리: 옆모습을 폭만큼 밀어낸 덩어리
 const nose=(pts,m,w)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const e=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});e.translate(0,0,-w/2);e.rotateY(-Math.PI/2);e.translate(0,0,H);return new THREE.Mesh(e,m);};
 const face=(p,back)=>{const N=new THREE.Group();if(back)N.rotation.y=Math.PI;p.add(N);
  N.add(nose([[-.02,.26],[.2,.3],[.34,.62],[.35,.86],[-.02,.86]],M.metal,2.04),nose([[-.02,.86],[.35,.86],[.345,1.12],[-.02,1.12]],bd,2.05));
  for(const x of [-.76,.76])b(.36,.085,.05,back||tail?M.tail:M.head,x,.74,H+.345,N);b(.62,.1,.06,M.dk,0,.34,H+.24,N);
  if(cab==='drive'){for(const x of [-.98,.98]){const o=b(.09,1.2,.1,M.mask,x,1.7,H+.25,N);o.rotation.x=-.17;}pane(back?glass2:glass1,1.88,1.16,.02,0,1.7,H+.25,-.17);for(const x of [-1,1])N.add(((o)=>{o.position.x=x*.99;return o;})(nose([[-.02,1.12],[.1,1.12],[.02,2.3],[-.02,2.3]],M.mask,.06)));}
  else N.add(nose([[-.02,1.12],[.345,1.12],[.16,2.3],[-.02,2.42]],M.mask,2.03));
  N.add(nose(cab==='drive'?[[-.02,2.2],[.17,2.2],[.13,2.42],[-.02,2.58]]:[[-.02,2.38],[.15,2.32],[.08,2.5],[-.02,2.6]],cab==='drive'?M.mask:M.metal,2.0));
  const d=new THREE.Mesh(new THREE.PlaneGeometry(cab==='drive'?.9:1.0,cab==='drive'?.19:.25),g.ledMat);d.position.set(0,cab==='drive'?2.31:2.12,H+(cab==='drive'?.165:.205));d.rotation.x=-.16;N.add(d);};
 const glass1=[],glass2=[];g.ledMat=cab==='drive'?(M.ledDrive=M.ledDrive||new THREE.MeshBasicMaterial({map:M.ledTex('직접 운전')})):(led||M.ledMat);
 if(!mid)face(q,false);
 const gang=flip=>{const N=new THREE.Group();if(flip)N.rotation.y=Math.PI;q.add(N);for(const x of [-.74,.74]){b(.52,2,.06,M.cream,x,1.42,-H+.03,N);b(.06,1.9,.2,M.dk,x*.72,1.4,-H-.08,N);}b(.96,.34,.06,M.cream,0,2.26,-H+.03,N);b(1.1,.06,.2,M.dk,0,2.3,-H-.08,N);b(1.0,.05,.26,M.dk,0,.4,-H-.1,N);};
 if(cab==='drive')face(q,true);
 else if(mid){gang(false);gang(true);}
 else{ // 뒤쪽 끝: 옆 칸으로 이어지는 통로 / 앞쪽 끝: 운전실 벽 + 안내 화면
  for(const x of [-.74,.74]){b(.52,2,.06,M.cream,x,1.42,-H+.03);b(.06,1.9,.2,M.dk,x*.72,1.4,-H-.08);}b(.96,.34,.06,M.cream,0,2.26,-H+.03);b(1.1,.06,.2,M.dk,0,2.3,-H-.08);b(1.0,.05,.26,M.dk,0,.4,-H-.1);
  b(1.96,2,.04,M.cream,0,1.42,H-.02);b(.7,1.5,.02,M.grey,0,1.2,H-.05);const s=new THREE.Mesh(new THREE.PlaneGeometry(.9,.225),g.ledMat);s.position.set(0,2.2,H-.05);s.rotation.y=Math.PI;q.add(s);}
 if(glass1.length){const all=glass1.concat(glass2.map(k=>k.rotateY(Math.PI)));glass.push(...all);}
 glassMesh(glass,q);
 if(cab==='drive'){// 운전대: 높인 바닥, 의자, 계기판, 손잡이
  b(1.9,.1,1.7,M.floor,0,.48,H-.86);b(.5,.09,.46,st,MSEAT[0],.9,MSEAT[1]);b(.5,.52,.08,st,MSEAT[0],1.2,MSEAT[1]-.25);b(.16,.36,.16,M.dk,MSEAT[0],.7,MSEAT[1]);
  b(1.6,.5,.3,M.mask,0,.8,H-.12);const t=b(1.6,.05,.5,M.grey,0,1.06,H-.2);t.rotation.x=.28;
  for(const [x,c] of [[-.5,0x2bd0a0],[-.02,0x4aa8f0]]){const o=b(.36,.015,.24,new THREE.MeshBasicMaterial({color:c}),x,1.1,H-.22);o.rotation.x=.28;}
  const lv=new THREE.Group();lv.position.set(MSEAT[0],1.02,H-.36);q.add(lv);g.lever=lv;b(.05,.26,.05,M.dk,0,.13,0,lv);b(.34,.05,.05,bd,0,.27,0,lv);}
 g.userData.dyn=1;return g;}
// 타고 있을 때 카메라를 칸 안에 가둠(보이지 않는 상자. blockers에 넣어 loop.js의 카메라 충돌을 그대로 씀)
function metroShell(g,L,on){const m=new THREE.Mesh(new THREE.BoxGeometry(1.86,1.96,L-.1),new THREE.MeshBasicMaterial({side:THREE.BackSide}));m.position.y=1.4;m.visible=false;m.userData.dyn=1;m.raycast=(r,h)=>{if(!on())return;m.updateWorldMatrix(true,false);THREE.Mesh.prototype.raycast.call(m,r,h);};g.add(m);blockers.push(m);return m;}
function metroDoors(g,side,k){const on=k>.004;g.shut.visible=!on;g.dr.forEach((r,s)=>r.forEach(p=>{p.visible=on;p.position.z=on&&s===side?p.dz*.47*k:0;}));} // k 0 닫힘 → 1 열림
function metroMerge(g){const v=g.visible;g.visible=true;const S=[g.shut,g.roof,...g.dr[0],...g.dr[1]],w=S.map(o=>o.visible);S.forEach(o=>o.visible=true);if(g.lever)S.push(g.lever);mergeUnder(g,new Set(S));for(const o of S)if(o!==g.lever)mergeUnder(o);w.forEach((x,i)=>S[i].visible=x);g.visible=v;}
// ---- 소리(전부 합성) ----
function doorSnd(open,v=.1){if(!ok()||v<=.002)return;const t=AC.currentTime;S.noise(t,.5,v*1.1,'bandpass',open?1500:1100,1.2);S.noise(t+.62,.09,v*1.8,'lowpass',260,1);if(!open)for(let i=0;i<4;i++)S.tone(i%2?988:1319,t-.0+i*.17,.16,v*.35,'triangle');}
function arriveSnd(v=.07){if(!ok()||v<=.002)return;const t=AC.currentTime;[[784,0],[988,.19],[1175,.38],[1568,.57],[1319,.86],[1568,1.05]].forEach(([f,d])=>{S.tone(f,t+d,.7,v);S.tone(f*2,t+d,.35,v*.2);});}
function hornSnd(v=.1){if(!ok()||v<=.002)return;const t=AC.currentTime;for(const f of [370,466,554])S.tone(f,t,.85,v*.5,'sawtooth');}
function thumpSnd(v){if(!ok()||v<=.002)return;const t=AC.currentTime;S.noise(t,.07,v,'lowpass',240,1.2);S.noise(t+.105,.08,v*.8,'lowpass',200,1.2);S.noise(t,.03,v*.16,'highpass',2400,1);} // 덜컹(이음매 두 번)
// 모터: 속도에 따라 계단처럼 올라가는 인버터 소리 + 바람 소리. 한 번 만들어 계속 씀
function motorSnd(v,push,near){if(!ok())return;const m=METRO,t=AC.currentTime;
 if(!m.o){if(v<.3||near<=0)return;m.g=AC.createGain();m.g.gain.value=0;m.lp=AC.createBiquadFilter();m.lp.type='lowpass';m.lp.frequency.value=1500;m.g.connect(m.lp);m.lp.connect(master);m.o=[1,1.503].map((k,i)=>{const o=AC.createOscillator(),h=AC.createGain();o.type=i?'sine':'triangle';h.gain.value=i?.5:1;o.connect(h);h.connect(m.g);o.start();o.k=k;return o;});
  const n=AC.createBufferSource();n.buffer=noiseBuf;n.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.7;m.w=AC.createGain();m.w.gain.value=0;n.connect(f);f.connect(m.w);m.w.connect(master);n.start();}
 const st=v<2.2?0:v<5?1:2,f=[190+v*70,170+v*52,120+v*46][st];m.o.forEach(o=>o.frequency.setTargetAtTime(f*o.k,t,.05));
 m.g.gain.setTargetAtTime(v>.2?near*(.010+.016*push):0,t,.12);m.w.gain.setTargetAtTime(near*.05*Math.min(1,v/10)*(METRO.tun?1.9:1),t,.15);}
