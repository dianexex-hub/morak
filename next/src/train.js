// ===== 🚇 전동차 노선 (2026-12-22 레일, 2026-12-23 전동차로) =====
// 역 4개. 역에서 「전동차 타기」 → 갈 곳 고르기 → 문으로 들어가 옆 의자에 앉아 이동. 내 화면의 전동차는 늘 가까운 역에 와서 문을 열고 기다림.
// 다른 손님이 타고 가면 그 자리에 칸 하나를 그려 줌. 차 모형과 소리는 metro.js(전부 합성음).
// 2026-12-30 복선: 1번 선로는 내가 부르는 전동차(3칸), 2번 선로는 시간표대로 오가는 전동차 두 대(출발↔숲속, 폭포↔장터). 승강장은 두 선로 사이
const TRAIN={ride:null,s:0,v:0,at:0,want:0,ph:0,chk:0,VM:10.2,AC:3.6,GAP:5.3,door:1,zoom:2.4,walking:false,peers:[]};
TRAIN.curve=RCURVE;TRAIN.L=RLEN;
TRAIN.curve2=new THREE.CatmullRomCurve3(RAIL2_PTS.map(a=>new THREE.Vector3(a[0],0,a[1])),false,'centripetal');TRAIN.curve2.arcLengthDivisions=1800;TRAIN.L2=TRAIN.curve2.getLength();
const STN=['출발역','숲속역','폭포역','장터역'].map((n,i)=>({n,z:'ABCD'[i],s:STN_S[i],at:STN_AT[i],c:stnXZ(i,2.45,0),w:i===2?[20,2.6]:[2.6,20]})); // c 승강장 가운데
STN.forEach(S=>S.s2=nearestS(TRAIN.curve2,TRAIN.L2,...stnXZ(STN.indexOf(S),4.9,0)));
TRAIN.s=STN[0].s;
// 레일을 따라가는 띠(ribbon: 눕힌 것, fence: 세운 것)
let RC=TRAIN.curve,RL=TRAIN.L; // 띠를 그릴 선로
function railPts(s0,s1,f){const n=Math.max(2,Math.ceil((s1-s0)/.6)),C=RC;for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,u=Math.min(1,s/RL),p=C.getPointAt(u),t=C.getTangentAt(u);f(i,n,p.x,p.z,t.z,-t.x,s);}} // (법선은 앞을 볼 때 왼쪽이 +)
function railMesh(P,U,I,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.userData.dyn=1;scene.add(m);return m;}
function railRibbon(s0,s1,off,w,y,mat){const P=[],U=[],I=[];railPts(s0,s1,(i,n,x,z,nx,nz,s)=>{for(const k of [-1,1]){const o=typeof off==='function'?off(s):off,h=(typeof w==='function'?w(s):w)/2;P.push(x+nx*(o+k*h),y,z+nz*(o+k*h));U.push(k,s/2);}if(i<n){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}});return railMesh(P,U,I,mat);}
function railFence(s0,s1,off,y0,y1,mat){const P=[],U=[],I=[];railPts(s0,s1,(i,n,x,z,nx,nz,s)=>{const o=typeof off==='function'?off(s):off;for(const y of [y0,y1]){P.push(x+nx*o,y,z+nz*o);U.push(s/2,y);}if(i<n){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}});return railMesh(P,U,I,mat);}
function railSpans(test){const o=[];let on=null;for(let s=0;s<=TRAIN.L;s+=.4){const p=TRAIN.curve.getPointAt(Math.min(1,s/TRAIN.L)),t=test(p.x,p.z);if(t&&on===null)on=s;if(!t&&on!==null){o.push([on,s]);on=null;}}return o;}
TRAIN.tunnels=[...railSpans((x,z)=>x<-12&&z<-71.5),...railSpans((x,z)=>x>46&&z<-55.5)];
TRAIN.bridge=railSpans((x,z)=>((x-ZPOND.x)/(ZPOND.rx+1.2))**2+((z-ZPOND.z)/(ZPOND.rz+1.2))**2<1.12);
{// ---- 레일·콘크리트 침목·자갈(두 선로) ----
 const C=TRAIN.curve,L=TRAIN.L,o=new THREE.Object3D(),ds={side:THREE.DoubleSide},con=lam(0xaaa69e,ds),con2=lam(0xc3c0b8,ds),tm2=lam(0x9b978f),bal=lam(0x7a736a,ds),rl=lam(0xc6cbd0,ds),rl2=lam(0x5f5a58,ds),stop=lam(0xf2c230),stop2=lam(0x1b1d20),post=lam(0x55595e);
 for(const [c,len,pts] of [[C,L,RAIL_PTS],[TRAIN.curve2,TRAIN.L2,RAIL2_PTS]]){RC=c;RL=len;const n=Math.floor(len/.75),tie=new THREE.InstancedMesh(new THREE.BoxGeometry(1.8,.1,.24),tm2,n);
  for(let i=0;i<n;i++){const u=(i+.5)/n,p=c.getPointAt(u),t=c.getTangentAt(u);o.position.set(p.x,.05,p.z);o.rotation.y=Math.atan2(t.x,t.z);o.updateMatrix();tie.setMatrixAt(i,o.matrix);}tie.userData.dyn=1;tie.frustumCulled=false;scene.add(tie);
  railRibbon(0,len,0,2.5,c===C?.012:.014,bal);for(const k of [-.55,.55]){railRibbon(0,len,k,.09,.17,rl);railRibbon(0,len,k,.14,.11,rl2);}
  // 양 끝 막이
  for(const [x,z] of [pts[0],pts[pts.length-1]]){cBox(1.8,.5,.3,stop,x,.6,z);cBox(1.84,.12,.32,stop2,x,.6,z);for(const k of [-.6,.6])cBox(.2,.6,.2,post,x+k,.3,z);}}
 RC=C;RL=L;const half=s=>railGap(s)/2;
 // 연못 다리: 콘크리트 상판 + 낮은 난간 + 불빛 기둥
 const lp=[];TRAIN.bridge.forEach(([a,b])=>{railRibbon(a,b,half,s=>3.5+railGap(s),.05,con);for(const k of [-1.72,s=>1.72+railGap(s)]){railFence(a,b,k,0,.42,con2);railRibbon(a,b,k,.2,.43,con2);}for(let s=a+2;s<b;s+=7){const p=C.getPointAt(s/L),t=C.getTangentAt(s/L),k=lp.length%2?-1.86:railGap(s)+1.86;lp.push([p.x+t.z*k,p.z-t.x*k]);}});
 const ps=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.045,1.5,6),lam(0x4a4f55),lp.length),ls=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,10,8),lampMat,lp.length);o.rotation.set(0,0,0);lp.forEach(([x,z],i)=>{o.position.set(x,.95,z);o.updateMatrix();ps.setMatrixAt(i,o.matrix);o.position.y=1.75;o.updateMatrix();ls.setMatrixAt(i,o.matrix);});for(const m of [ps,ls]){m.userData.dyn=1;m.frustumCulled=false;scene.add(m);}
 // ---- 터널: 불 켜진 콘크리트 굴 + 이끼 언덕 ----
 const tt=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#4b4e54';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){g.fillStyle='rgba(20,22,26,.55)';g.fillRect(0,y,w,3);}for(const x of [58,198]){g.fillStyle='rgba(24,26,30,.8)';g.fillRect(x-7,0,2,h);g.fillRect(x+8,0,2,h);} // u: 왼벽 0 → 천장 .5 → 오른벽 1
  for(const x of [76,180])for(const y of [128,384]){const r=g.createRadialGradient(x,y,4,x,y,86);r.addColorStop(0,'rgba(255,244,214,.75)');r.addColorStop(1,'rgba(255,240,205,0)');g.fillStyle=r;g.fillRect(x-90,y-90,180,180);g.fillStyle='#fffdf4';g.fillRect(x-3,y-34,6,68);}});tt.wrapT=THREE.RepeatWrapping;
 const tm=new THREE.MeshBasicMaterial({map:tt,side:THREE.DoubleSide}),mo=lam(0x46603a,{side:THREE.DoubleSide,flatShading:true}),sec=[];for(let i=0;i<=14;i++){const f=i/14;if(f<.2)sec.push([-2.15,f/.2*1.7]);else if(f>.8)sec.push([2.15,(1-f)/.2*1.7]);else{const a=Math.PI*(1-(f-.2)/.6);sec.push([Math.cos(a)*2.15,1.7+Math.sin(a)*1.85]);}}
 const room=(x,z,nx,nz,k,max)=>{let w=max;while(w>2.6&&ZSHAPE.some(q=>zoneIn(q,x+nx*k*w,z+nz*k*w,.5)))w-=.25;return w;}; // 걸어 다니는 곳은 덮지 않음
 const tp=[];
 TRAIN.tunnels.forEach(([a,b])=>{const hw=half((a+b)/2),ks=(2.15+hw)/2.15,M=sec.length,P=[],U=[],I=[],Q=[],V=[],J=[],K=14,mid=b-a;
  railRibbon(a,b,hw,4.3+hw*2,.02,new THREE.MeshBasicMaterial({color:0x35373b,side:THREE.DoubleSide}));
  railPts(a,b,(i,n,x,z,nx,nz,s)=>{sec.forEach(([k,y],j)=>{const q=k*ks+hw;P.push(x+nx*q,y,z+nz*q);U.push(j/(M-1),(s-a)/8);if(i<n&&j<M-1){const c=i*M+j;I.push(c,c+1,c+M,c+1,c+M+1,c+M);}});
   const f=Math.min(1,(s-a)/6,(b-s)/6),e=f*f*(3-2*f),cx=x+nx*hw,cz=z+nz*hw,wl=room(cx,cz,nx,nz,1,3.1+hw+3.9*e),wr=room(cx,cz,nx,nz,-1,3.1+hw+3.9*e),h=4.3+2*e+Math.sin(s*.9)*.25*e;
   for(let j=0;j<=K;j++){const t=Math.PI*(1-j/K),c=Math.cos(t),y=Math.sin(t),w=c<0?wr:wl,r=1+Math.sin(s*1.7+j*2.3)*.035*e;Q.push(cx+nx*Math.sign(c)*Math.abs(c)**.55*w*r,h*Math.max(0,y)**.55*r-.02,cz+nz*Math.sign(c)*Math.abs(c)**.55*w*r);V.push(0,0);if(i<n&&j<K){const q=i*(K+1)+j;J.push(q,q+1,q+K+1,q+1,q+K+2,q+K+1);}}
   if(i%5===3&&e>.9)for(const k of [-1,1])tp.push([cx+nx*k*rnd(.6,2.6),h-.7,cz+nz*k*rnd(.6,2.6)]);});
  const tube=railMesh(P,U,I,tm);blockers.push(tube);railMesh(Q,V,J,mo); // 카메라가 굴 밖으로 나가지 않게
  // 입구 벽
  for(const s of [a,b]){const p=C.getPointAt(s/L),t=C.getTangentAt(s/L),sh=new THREE.Shape(),W=3.3+hw;sh.moveTo(-W,0);sh.lineTo(-W,4.1);sh.lineTo(.6-W,4.7);sh.lineTo(W-.6,4.7);sh.lineTo(W,4.1);sh.lineTo(W,0);sh.lineTo(2.1*ks,0);for(let j=M-1;j>=0;j--)sh.lineTo(sec[j][0]*.985*ks,sec[j][1]*.985);sh.lineTo(-2.1*ks,0);
   const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false}),con2);w.position.set(p.x+t.z*hw,0,p.z-t.x*hw);w.rotation.y=Math.atan2(t.x,t.z);w.translateZ(-.25);w.userData.dyn=1;scene.add(w);
   for(const e of [0,Math.PI]){const n=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.42),litSign('노곤 터널','#23282e','#fff6e6',380,84,48));n.position.set(p.x+t.z*hw,4.18,p.z-t.x*hw);n.rotation.y=Math.atan2(t.x,t.z)+e;n.translateZ(.27);scene.add(n);}}});
 const pn=new THREE.InstancedMesh(new THREE.ConeGeometry(1.1,3.6,7),lam(0x2c4a34,{flatShading:true}),tp.length);tp.forEach(([x,y,z],i)=>{const k=rnd(.7,1.25);o.position.set(x,y+1.8*k,z);o.rotation.set(0,rnd(0,6),0);o.scale.setScalar(k);o.updateMatrix();pn.setMatrixAt(i,o.matrix);});pn.userData.dyn=1;pn.frustumCulled=false;scene.add(pn);}
// ---- 역: 가운데(섬식) 승강장. 양쪽 스크린도어가 전동차 문과 같이 열림, 뒤쪽 끝에 건널목 ----
const PL={HALF:10,DOORS:[-6.5,-4.1,-1.2,1.2,4.1,6.5],CROSS:-9,SCR:[1.22,3.68]};
const SCREEN=[],GATE=[],ROOFS=[];
{const armGeo=new THREE.BoxGeometry(.07,.07,2.4),armMat=lam(0xffffff,{map:canvasTex(16,128,(g,w,h)=>{for(let k=0;k<8;k++){g.fillStyle=k%2?'#d8452c':'#f2c230';g.fillRect(0,k*16,w,16);}})});armMat.emissive.setHex(0x302008);
 // 옆면의 가로축이 길이 방향이 되게
 {const U=armGeo.attributes.uv;for(let i=0;i<8;i++)U.setXY(i,U.getY(i),U.getX(i));}
 const pf=lam(0xbab8b2),ye=lam(0xf2c230),st=lam(0x6a7077),wh=lam(0xe9ecee),bd=lam(0xd8452c),ce=lam(0xe4e2dc,{emissive:0x5a5852}),deck=lam(0x6b5a48),lit=METRO.lit,gl=[];
 const sign=i=>{const S=STN[i],a=STN[i-1],b=STN[i+1];return canvasTexF(640,200,(g,w,h)=>{const F='"SUIT","Noto Sans KR",sans-serif';g.fillStyle='#fbfbf8';g.fillRect(0,0,w,h);g.fillStyle='#d8452c';g.fillRect(0,132,w,20);g.textAlign='center';g.textBaseline='middle';
   g.fillStyle='#fff';g.strokeStyle='#d8452c';g.lineWidth=12;g.beginPath();g.arc(w/2,142,26,0,7);g.fill();g.stroke();g.fillStyle='#22262b';g.font='bold 26px '+F;g.fillText(String(i+1),w/2,144);g.font='bold 76px '+F;g.fillText(S.n,w/2,66);
   g.font='500 28px '+F;g.fillStyle='#4a5058';g.textAlign='left';if(a)g.fillText('◀ '+a.n,22,178);g.textAlign='right';if(b)g.fillText(b.n+' ▶',w-22,178);},['SUIT']);};
 STN.forEach((S,i)=>{const [t,nn]=STN_DIR[i],lx=Math.abs(t[0])>.5,ry=Math.atan2(t[0],t[1]);
  const at=(o,y,l,m,W,H,D)=>{const [x,z]=stnXZ(i,o,l);return cBox(lx?D:W,H,lx?W:D,m,x,y,z);}; // W 가로(레일에서 멀어지는 쪽), D 승강장을 따라
  const rect=(o0,o1,l0,l1)=>{const p=stnXZ(i,o0,l0),q=stnXZ(i,o1,l1);boxes.push({x0:Math.min(p[0],q[0]),x1:Math.max(p[0],q[0]),z0:Math.min(p[1],q[1]),z1:Math.max(p[1],q[1]),lv:0});};
  at(2.45,.055,0,pf,2.6,.1,20);for(const o of [1.55,3.35])at(o,.112,0,ye,.2,.012,20);
  // 스크린도어: 고정 판(문 사이) + 미닫이문(문마다 두 짝)
  const cuts=[[-8.3,-7],[-6,-4.6],[-3.6,-1.7],[-.7,.7],[1.7,3.6],[4.6,6],[7,10]];
  PL.SCR.forEach((o,e)=>{for(const [a,b] of cuts){const m=(a+b)/2,l=b-a;at(o,.33,m,wh,.07,.44,l);at(o,1.36,m,bd,.09,.07,l);for(const q of [a+.04,b-.04])at(o,.75,q,st,.1,1.3,.08);
     const k=new THREE.BoxGeometry(lx?l-.1:.02,.76,lx?.02:l-.1),[x,z]=stnXZ(i,o,m);k.translate(x,.94,z);gl.push(k);}
   rect(o-.04,o+.04,-8.3,10);
   // 문짝: 색 띠·틀은 한 번에(InstancedMesh), 여닫힘만 옮김
   const mk=(geo,mat,y)=>{const m=new THREE.InstancedMesh(geo,mat,12);m.userData.dyn=1;m.frustumCulled=false;scene.add(m);return {m,y};};
   const L=[mk(new THREE.BoxGeometry(.03,1.2,.48),METRO.gl,.72),mk(new THREE.BoxGeometry(.06,.07,.48),bd,1.36),mk(new THREE.BoxGeometry(.06,.14,.48),wh,.18)];
   const o3=new THREE.Object3D(),set=k=>{let n=0;for(const d of PL.DOORS)for(const s of [-1,1]){const [x,z]=stnXZ(i,o+(e?.03:-.03),d+s*(.245+.47*k));o3.rotation.y=ry;for(const q of L){o3.position.set(x,q.y,z);o3.updateMatrix();q.m.setMatrixAt(n,o3.matrix);}n++;}for(const q of L)q.m.instanceMatrix.needsUpdate=true;};
   set(0);(SCREEN[i]=SCREEN[i]||[])[e]={k:0,set};});
  // 지붕과 등
  // 지붕은 따로 둠: 승강장에 서 있거나 타는 중에 카메라가 위에서 보면 숨김
  const roof=[at(2.45,3.02,0,wh,3.2,.14,17),at(2.45,2.93,0,ce,2.9,.05,16.8),...[1.8,3.1].map(o=>at(o,2.89,0,lit,.1,.03,16))];roof.forEach(m=>m.userData.dyn=1);ROOFS[i]=roof;
  for(const l of [-7.8,-2.6,2.6,7.8]){at(2.45,1.5,l,st,.14,3,.14);const [x,z]=stnXZ(i,2.45,l);circles.push({x,z,r:.16,lv:0});}
  const tx=sign(i),sm=lam(0xffffff,{map:tx});sm.emissive.setHex(0x9a968c);sm.emissiveMap=tx;
  for(const l of [-5.2,5.2]){at(2.45,2.42,l,st,.05,.68,2.0);for(const k of [-1,1]){const [x,z]=stnXZ(i,2.45+k*.03,l),m=new THREE.Mesh(new THREE.PlaneGeometry(1.92,.6),sm);m.position.set(x,2.42,z);m.rotation.y=Math.atan2(nn[0]*k,nn[1]*k);scene.add(m);}}
  {const rm=new THREE.MeshBasicMaterial({map:METRO.route(i),color:0xe8e8e0});at(2.45,2.34,0,st,.05,.82,3.1);for(const k of [-1,1])at(2.45,2.85,k*1.3,st,.04,.22,.04); // 노선도 판
   for(const k of [-1,1]){const [x,z]=stnXZ(i,2.45+k*.03,0),m=new THREE.Mesh(new THREE.PlaneGeometry(3,.75),rm);m.position.set(x,2.34,z);m.rotation.y=Math.atan2(nn[0]*k,nn[1]*k);scene.add(m);}}
  const P=new THREE.PointLight(0xfff0d8,1,13,1.8),[px,pz]=stnXZ(i,2.45,0);P.position.set(px,2.6,pz);scene.add(P);
  // 건널목: 바닥 판 + 차단기(그 선로에 전동차가 다가오면 내려감)
  at(2.45,.075,PL.CROSS,deck,8.2,.11,1.4);
  for(const [o,dir,track] of [[-1.55,1,0],[1.02,-1,0],[3.88,1,1],[6.45,-1,1]])for(const l of [PL.CROSS-.85,PL.CROSS+.85]){if(l>PL.CROSS&&dir<0||l<PL.CROSS&&dir>0)continue;
   at(o,.45,l,st,.12,.9,.12);const pv=new THREE.Group(),[x,z]=stnXZ(i,o,l);pv.position.set(x,.9,z);pv.rotation.y=Math.atan2(nn[0]*dir,nn[1]*dir);
   const b=new THREE.Mesh(armGeo,armMat);b.position.z=1.2;b.userData.dyn=1;pv.add(b);pv.userData.dyn=1;scene.add(pv);
   GATE.push({i,track,pv,a:1.45,down:false});}});
 const m=new THREE.Mesh(geoJoin(gl),METRO.gl);m.userData.dyn=1;scene.add(m);}
// ---- 전동차 세 칸(가운데 칸은 앞뒤 통로, 뒤 칸은 돌려놓아 어느 쪽으로 가도 앞뒤가 같음) ----
function trainSet(led){const o={L:5,doors:[-1.2,1.2],band:0xd8452c,seat:0xb8452a,led},c=[metroCar(o),metroCar({...o,mid:1}),metroCar({...o,rev:1,tail:1})];c.forEach(g=>scene.add(g));return c;}
{TRAIN.cars=trainSet();TRAIN.spare=[0,1,2].map(()=>{const g=metroCar({L:5,doors:[-1.2,1.2],band:0xd8452c,seat:0xb8452a});g.visible=false;scene.add(g);return g;});}
// 2번 선로: 시간표(모두의 화면에서 같음)
TRAIN.auto=[[0,1,0],[2,3,23]].map(([a,b,off])=>{const led=new THREE.MeshBasicMaterial({map:METRO.led[b]});return {a,b,off,led,cars:trainSet(led),door:0,at:-1,s:0};});
function autoState(T,now){const A=STN[T.a],B=STN[T.b],d=Math.abs(B.s2-A.s2),V=9,AC=2.6,ta=V/AC,run=d/V+ta,DW=16,P=(DW+run)*2;let t=(now+T.off)%P,from=A,to=B,ai=T.a,bi=T.b;
 if(t>=DW+run){t-=DW+run;from=B;to=A;ai=T.b;bi=T.a;}
 if(t<DW)return {s:from.s2,at:ai,to:bi,open:t>1&&t<DW-2.2,left:DW-t,v:0};
 const u=t-DW,x=u<ta?AC*u*u/2:u>run-ta?d-AC*(run-u)**2/2:AC*ta*ta/2+V*(u-ta);return {s:from.s2+Math.sign(to.s2-from.s2)*x,at:-1,to:bi,open:false,left:0,v:Math.min(V,AC*u,AC*(run-u))};}
const _tp=new THREE.Vector3(),_tt=new THREE.Vector3();
function trainAt(s){const u=Math.max(0,Math.min(1,s/TRAIN.L));TRAIN.curve.getPointAt(u,_tp);TRAIN.curve.getTangentAt(u,_tt);return [_tp.x,_tp.z,Math.atan2(_tt.x,_tt.z)];}
function trainAt2(s){const u=Math.max(0,Math.min(1,s/TRAIN.L2));TRAIN.curve2.getPointAt(u,_tp);TRAIN.curve2.getTangentAt(u,_tt);return [_tp.x,_tp.z,Math.atan2(_tt.x,_tt.z)];}
function carAt(s,f=trainAt){const a=f(s-1.5),b=f(s+1.5);return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1])];} // 앞뒤 대차가 레일 위에
const inTunnel=s=>TRAIN.tunnels.some(t=>s>t[0]&&s<t[1]);
// ---- 고르는 창 ----
{const st=document.createElement('style');st.textContent=`#railPan{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);width:min(340px,92vw);background:#fff8ea;color:#3a2414;border:3px solid #d8452c;border-radius:18px;padding:14px;z-index:31;display:none;box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 15px 'Noto Sans KR',sans-serif}
#railPan.show{display:block}#railPan h4{margin:0 0 10px;font-size:16px;font-weight:600}#railPan button{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:46px;margin-top:6px;padding:8px 14px;border:1px solid #dcbf98;border-radius:12px;background:#fff;color:#3a2414;font:500 15px 'Noto Sans KR',sans-serif;cursor:pointer}
#railPan button small{color:#8a6a4a;font-size:12px}#railPan button:disabled{opacity:.45;cursor:default}#railPan #railX{justify-content:center;background:none;border:none;min-height:36px;color:#8a6a4a}`;document.head.appendChild(st);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='railBtn';b.textContent='🚇 전동차 타기';$('peelBtn').after(b);
 const p=document.createElement('div');p.id='railPan';document.body.appendChild(p);const D=['첫 탕 · 탈의실','큰 노천탕 · 히노키탕 · 쑥탕 · 사우나','폭포 전망탕 · 폭포탕 · 슬라이드','귤탕 · 바나나우유탕 · 노점 · 매점'];
 b.onclick=()=>{const k=railNear();if(k<0)return;p.innerHTML='<h4>어디로 갈까요?</h4>';STN.forEach((S,i)=>{const q=document.createElement('button');q.dataset.i=i;q.innerHTML=`<span>${ZNAME[S.z]}</span><small>${i===k?'지금 여기':D[i]}</small>`;q.disabled=i===k;q.onclick=()=>{p.classList.remove('show');railGo(k,i);};p.appendChild(q);});
  const x=document.createElement('button');x.id='railX';x.textContent='닫기';x.onclick=()=>p.classList.remove('show');p.appendChild(x);p.classList.add('show');};}
function railNear(){return level===0&&!TRAIN.ride&&!MC.on&&!cur&&!SLIDE.ride?STN.findIndex(S=>Math.abs(pos.x-S.c[0])<S.w[0]/2+.1&&Math.abs(pos.z-S.c[1])<S.w[1]/2+.1):-1;} // 승강장 위에서만
function railGo(a,b){if(TRAIN.ride||a===b)return;lying=null;if(SIT.on){SIT.on=null;$('sitBtn').textContent='🪑 앉기';}
 MC.free=false;TRAIN.zoom=2.4;TRAIN.s=STN[a].s;TRAIN.v=0;TRAIN.at=a;TRAIN.dir=b>a?1:-1;TRAIN.door=1;METRO.ledMat.map=METRO.led[b];TRAIN.ride={a,b,ph:'on',t:0,from:[pos.x,pos.z]};$('railBtn').classList.remove('show');$('mcBtn').classList.remove('show');}
const railHeading=()=>{const r=trainAt(TRAIN.s);return r[2]+(TRAIN.dir<0?Math.PI:0);};
TRAIN.dir=1;
const RSEAT=[-.68,.42]; // 앉는 자리(앞칸 좌표, 오른쪽 의자에서 왼쪽을 봄)
TRAIN.shell=metroShell(TRAIN.cars[1],5,()=>TRAIN.ride&&/shut|go|open/.test(TRAIN.ride.ph)&&TRAIN.zoom<3.2); // 휠로 멀리 빼면 밖에서 봄
// 걸어서 타고 내리기: 꺾은선 P([x,z,y])를 일정한 걸음으로 감. 다 가면 true
function walkPath(P,t,dt,v=1.9){const d=[];let L=0;for(let i=1;i<P.length;i++){d.push(Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));L+=d[i-1];}let a=Math.min(L,t*v);const done=t*v>=L;
 for(let i=0;i<d.length;i++){if(a<=d[i]||i===d.length-1){const f=Math.min(1,a/(d[i]||1)),A=P[i],B=P[i+1];pos.set(A[0]+(B[0]-A[0])*f,A[2]+(B[2]-A[2])*f,A[1]+(B[1]-A[1])*f);if(d[i]>.05)faceYaw=angLerp(faceYaw,Math.atan2(B[0]-A[0],B[1]-A[1]),Math.min(1,dt*12));break;}a-=d[i];}
 TRAIN.walking=!done;return done;}
function trainFrame(dt){const T=TRAIN,R=T.ride;T.walking=false;
 if(!T.merged){T.merged=1;[...T.cars,...T.spare,...T.auto[0].cars,...T.auto[1].cars].forEach(metroMerge);} // 그리기 수 줄이기(perf.js가 준비된 뒤)
 // 달리기: 목표 역까지 가속·감속
 const move=(goal,vm)=>{const d=goal-T.s,ad=Math.abs(d);if(ad<.03){T.s=goal;T.v=0;return true;}T.dir=d>0?1:-1;T.v=Math.min(T.v+T.AC*dt,vm,Math.sqrt(2*T.AC*ad)+.15);const st=Math.min(ad,T.v*dt);T.s+=T.dir*st;T.ph+=st;return false;};
 let arrived=false;
 if(R){R.t+=dt;
  if(R.ph==='go')arrived=move(STN[R.b].s,T.VM);}
 else if(MC.on)mcDrive(dt);
 else if(started&&level===0){let k=0,bd=1e9;STN.forEach((S,i)=>{const d=Math.hypot(pos.x-S.at[0],pos.z-S.at[1]);if(d<bd){bd=d;k=i;}});if(Math.abs(STN[k].s-T.s)>70&&bd>25)T.s=STN[k].s+(STN[k].s>T.s?-30:30);if(T.want!==k)METRO.ledMat.map=METRO.led[k];T.want=k;if(move(STN[k].s,13))T.at=k;}
 mcFollow(dt);
 // 문: 역에 서 있으면 승강장 쪽(앞을 볼 때 왼쪽, 거꾸로 가면 오른쪽)이 열림
 const here=T.v<.01&&!MC.on?STN.findIndex(S=>Math.abs(S.s-T.s)<.06):-1,stop=here>=0,want=stop&&!(R&&(R.ph==='shut'||R.ph==='go'))?1:0,near=level===0&&started?Math.max(0,1-Math.hypot(pos.x-T.cars[1].position.x,pos.z-T.cars[1].position.z)/30):0;
 if(want!==T.want1){if(T.want1!==undefined)doorSnd(want,near*.12);T.want1=want;}
 T.door+=Math.sign(want-T.door)*Math.min(Math.abs(want-T.door),dt/.75);const side=T.dir>0?0:1,dk=T.door*T.door*(3-2*T.door);
 // 칸 놓기(0번 칸이 진행 방향). 내가 타는 칸은 가운데
 const seat=[];T.cars.forEach((g,i)=>{const [x,z,y]=carAt(T.s+T.dir*(1-i)*T.GAP);g.position.set(x,Math.sin(T.ph*2.1+i)*.006*Math.min(1,T.v/4),z);g.rotation.y=y+(T.dir<0?Math.PI:0);seat.push([x,z,g.rotation.y]);metroDoors(g,side,dk);});
 const lp=(lx,lz)=>{const [x,z,r]=seat[1];return [x+Math.cos(r)*lx+Math.sin(r)*lz,z-Math.sin(r)*lx+Math.cos(r)*lz];}; // 가운데 칸 안의 자리 → 세상 좌표
 if(R){const ry=seat[1][2],[sx,sz]=lp(RSEAT[0],RSEAT[1]),q=side?-1:1,D0=lp(q*1.55,-1.2),D1=lp(q*.35,-1.2);
  const sit=()=>{pos.set(sx,.45,sz);faceYaw=ry+Math.PI/2;seatPose(me,true);me.arms.forEach(a=>a.rotation.x=-.45);};
  const path=e=>[e,[...D0,.11],[...D1,.42],[sx,sz,.45]];
  if(R.ph==='on'){const done=walkPath(path([...R.from,.11]),R.t,dt);camYaw=angLerp(camYaw,ry+Math.PI-.52,Math.min(1,dt*2.4));if(done){R.ph='shut';R.t=0;R.yaw=ry;}}
  else if(R.ph==='shut'){sit();camPitch+=(.13-camPitch)*Math.min(1,dt*3);camYaw=angLerp(camYaw,ry+Math.PI-.52,Math.min(1,dt*2.4));if(R.t>.95){R.ph='go';R.t=0;popText(`🚇 ${STN[R.b].n}행 출발합니다`);}}
  else if(R.ph==='go'){sit();let d=ry-R.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));camYaw+=d;R.yaw=ry;
   if(!R.said&&Math.abs(STN[R.b].s-T.s)<34){R.said=1;arriveSnd(.05);showNotice(`이번 역은 ${STN[R.b].n}입니다\n내리실 문은 ${T.dir>0?'왼쪽':'오른쪽'}입니다`,3200);}
   if(arrived){R.ph='open';R.t=0;}}
  else if(R.ph==='open'){sit();if(R.t>.9){R.ph='off';R.t=0;}}
  else{const t=STN_DIR[R.b][0],out=stnXZ(R.b,2.45,(D0[0]-STN_AT[R.b][0])*t[0]+(D0[1]-STN_AT[R.b][1])*t[1]-.9); // 문 앞에서 승강장 가운데로
   if(walkPath([[sx,sz,.45],[...D1,.42],[...D0,.11],[...out,.11]],R.t,dt)){pos.y=0;T.at=R.b;T.ride=null;showNotice(`${STN[R.b].n}\n${ZNAME[STN[R.b].z]}에 도착했어요`,2400);}}}
 // 2번 선로 전동차 두 대
 const now=Date.now()/1000,open=STN.map(()=>[0,0]);if(here>=0)open[here][0]=T.door;
 T.auto.forEach((A,ai)=>{const q=autoState(A,now),f=carAt(q.s,trainAt2),dist=Math.hypot(camera.position.x-f[0],camera.position.z-f[1]),vis=dist<85;
  const w=q.open?1:0,hear=level===0&&started?Math.max(0,1-Math.hypot(pos.x-f[0],pos.z-f[1])/26):0;if(A.want!==w){if(A.want!==undefined)doorSnd(w,hear*.09);A.want=w;if(w)paxArrive(q.at,1,q.left);}
  A.door+=Math.sign(w-A.door)*Math.min(Math.abs(w-A.door),dt/.75);const k=A.door*A.door*(3-2*A.door);if(q.at>=0)open[q.at][1]=Math.max(open[q.at][1],A.door);
  A.led.map=METRO.led[q.to];A.s=q.s;A.v=q.v;
  A.cars.forEach((g,i)=>{g.visible=vis;const [x,z,y]=carAt(q.s+(1-i)*T.GAP,trainAt2);g.position.set(x,Math.sin(q.s*2.1+i)*.006*Math.min(1,q.v/4),z);g.rotation.y=y;if(vis)metroDoors(g,1,k);});}); // 승강장은 2번 선로의 오른쪽
 STN.forEach((S,i)=>SCREEN[i].forEach((c,e)=>{const k=open[i][e];if(Math.abs(c.k-k)>.004||(c.k!==k&&(k===0||k===1))){c.k=k;c.set(k*k*(3-2*k));}}));
 if(stop&&T.pax!==here){T.pax=here;if(T.booted)paxArrive(here,0,12);}if(!stop&&T.v>1)T.pax=-1;T.booted=1;
 gateFrame(dt);paxFrame(dt);
 STN.forEach((S,i)=>{const on=level===0&&camera.position.y>2.7&&Math.abs(pos.x-S.c[0])<S.w[0]/2+.8&&Math.abs(pos.z-S.c[1])<S.w[1]/2+.8;for(const m of ROOFS[i])m.visible=!on;});
 mcPlace(dt);
 // 소리: 모터·바람·이음매
 METRO.tun=R?inTunnel(T.s):MC.on?inTunnel(MC.s):false;
 if(!MC.on)motorSnd(T.v,T.v>(T.pv||0)+.001?1:.25,near);T.pv=T.v;
 if(T.v>.6&&started){const k=Math.floor(T.ph/5.3);if(k!==T.chk){T.chk=k;thumpSnd(near*.2);}}
 // 전동차에 탄 다른 손님: 그 자리에 칸 하나
 let n=0;NET.peers.forEach(p=>{if(n<3&&p.py>.4&&p.py<.5&&railDist(p.px,p.pz)<1.2&&Math.hypot(p.px-seat[1][0],p.pz-seat[1][1])>9){const g=T.spare[n++],f=p.a.g.rotation.y;y=f-Math.PI/2,c=Math.cos(y),q=Math.sin(y);g.visible=true;g.position.set(p.px-c*RSEAT[0]-q*RSEAT[1],0,p.pz+q*RSEAT[0]-c*RSEAT[1]);g.rotation.y=y;}});for(;n<3;n++)T.spare[n].visible=false;
 T.ui=(T.ui||0)-dt;if(T.ui<0){T.ui=.2;const k=started?railNear():-1;$('railBtn').classList.toggle('show',k>=0);$('mcBtn').classList.toggle('show',k>=0);if(k<0)$('railPan').classList.remove('show');zonesFrame();}}
// ---- 전동차·차단기는 지나갈 수 없음 ----
function trainCars(track){const L=[];if(track===0){TRAIN.cars.forEach(g=>L.push([g,2.65]));L.push([MC.car,2.1]);}else TRAIN.auto.forEach(A=>A.cars.forEach(g=>L.push([g,2.65])));return L;}
function gateFrame(dt){const cars=[trainCars(0),trainCars(1)],v=[[TRAIN.cars[1].position,MC.on?Math.abs(MC.v):TRAIN.v],...TRAIN.auto.map(A=>[A.cars[1].position,A.v])];
 for(const G of GATE){const [x,z]=stnXZ(G.i,G.track?4.9:0,PL.CROSS);
  const close=cars[G.track].some(([g,h])=>{const p=g.position,d=Math.hypot(p.x-x,p.z-z);return d<h+1||d<14&&(G.track?v.slice(1).some(q=>q[1]>.3&&q[0].distanceTo(p)<8):v[0][1]>.3);});
  if(close&&!G.down&&level===0&&Math.hypot(pos.x-x,pos.z-z)<14){const t=AC&&AC.currentTime;if(t&&ok())for(let i=0;i<4;i++)S.tone(i%2?740:932,t+i*.24,.18,.03,'square');}
  G.down=close;G.a+=((close?0:1.45)-G.a)*Math.min(1,dt*5);G.pv.rotation.x=-G.a;}}
function trainBlock(nx,nz){if(level!==0||TRAIN.ride||MC.on)return [nx,nz];
 const push=(cx,cz,yaw,hl,hw)=>{const c=Math.cos(yaw),s=Math.sin(yaw),dx=nx-cx,dz=nz-cz,lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lz)<hl&&Math.abs(lx)<hw){const k=(lx<0?-hw:hw)-lx;nx+=c*k;nz-=s*k;}};
 for(const t of [0,1])for(const [g,h] of trainCars(t))push(g.position.x,g.position.z,g.rotation.y,h,1.3);
 for(const G of GATE)if(G.down){const [x,z]=stnXZ(G.i,G.track?4.9:0,PL.CROSS),t=STN_DIR[G.i][0];push(x,z,Math.atan2(t[0],t[1]),1,1.4);}
 return [nx,nz];}
// ---- 타고 내리는 손님: 문이 열리면 둘은 내려서 건널목 쪽으로, 둘은 걸어 들어감 (가까운 역에서만) ----
const PAX=[0,1,2,3,4,5,6,7].map(i=>{const a=buildAvatar([0xffe0b8,0xb7e4c7,0xcdb4db,0xffd6a5,0xa2d2ff,0xffc8dd,0xd8e2a8,0xb5d8eb][i],i%3?'jjim':'towel',i%3===1?'yang':i%3===2?'towel':null);NX.npc.add(a);a.g.visible=false;return {a,t:0,path:null,ox:0,oz:0};});
function paxArrive(i,track,stay){if(i<0||level!==0||!started||Math.hypot(pos.x-STN[i].c[0],pos.z-STN[i].c[1])>55||PAX.some(p=>p.path&&p.i===i))return;
 const free=PAX.filter(p=>!p.path),car=track?.85:4.05,door=track?3.35:1.55,inside=track?4.55:.35; // 문 앞·차 안
 const doors=[-6.5,-4.1,4.1,6.5].sort(()=>Math.random()-.5);
 free.slice(0,4).forEach((p,k)=>{const d=doors[k],off=k<2,mid=2.45+(k%2?.45:-.45);
  const way=[[inside,d],[door,d],[mid,d],[mid,PL.CROSS+.4],[6.9+k*.1,PL.CROSS]];
  p.path=(off?way:way.slice().reverse()).map(q=>stnXZ(i,q[0],q[1]));p.i=i;p.t=-(off?.9+k*.5:2.6+k*.5);p.off=off;p.ox=p.oz=0;});}
function paxFrame(dt){for(const p of PAX){const g=p.a.g;if(!p.path){g.visible=false;continue;}p.t+=dt;
 if(p.t<0){g.visible=!p.off;if(!p.off){g.position.set(p.path[0][0],.11,p.path[0][1]);animWalk(p.a,false,dt);}continue;}
 g.visible=true;let a=p.t*1.7,i=0,d=0;for(;i<p.path.length-1;i++){d=Math.hypot(p.path[i+1][0]-p.path[i][0],p.path[i+1][1]-p.path[i][1]);if(a<=d)break;a-=d;}
 if(i>=p.path.length-1){p.path=null;g.visible=false;continue;}
 const A=p.path[i],B=p.path[i+1],f=a/(d||1);let x=A[0]+(B[0]-A[0])*f,z=A[1]+(B[1]-A[1])*f;
 let ox=0,oz=0;const dx=x-pos.x,dz=z-pos.z,q=Math.hypot(dx,dz);if(q<.7&&!TRAIN.ride){ox=dx/(q||1)*(.7-q);oz=dz/(q||1)*(.7-q);} // 나를 비켜 감
 const k=Math.min(1,dt*8);p.ox+=(ox-p.ox)*k;p.oz+=(oz-p.oz)*k;g.position.set(x+p.ox,.11,z+p.oz);g.rotation.y=angLerp(g.rotation.y,Math.atan2(B[0]-A[0],B[1]-A[1]),Math.min(1,dt*10));animWalk(p.a,true,dt);}}
function trainHud(){if(MC.on)return mcHud();const R=TRAIN.ride;if(!R)return null;const S=STN[R.b];let nx=S;STN.forEach(q=>{if((q.s-TRAIN.s)*TRAIN.dir>.5&&(q.s-STN[R.b].s)*TRAIN.dir<=0&&Math.abs(q.s-TRAIN.s)<Math.abs(nx.s-TRAIN.s))nx=q;});return ['🚇 노곤선',nx===S?`이번 역은 ${S.n} · ${ZNAME[S.z]}`:`${nx.n} 지나는 중 · ${S.n}까지`];}
