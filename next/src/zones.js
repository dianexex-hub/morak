// ===== 🏞 U자 기차 마을 꾸밈 (2026-12-22): 구역 바닥 · 풍경 연못 · 숲 · 장터 노점 · 불빛 =====
const litSign=(...a)=>{const m=signMat(...a);m.emissive.setHex(0x8a8078);m.emissiveMap=m.map;return m;}; // 밤에도 읽히는 간판
var NXPAVE=[];const ZP={}; // 연못에 떠 있는 것, 노점
{// ---- 구역 바닥: 가장자리가 구불구불한 땅 ----
 // 2026-12-30: 가장자리 한 겹(aEdge 1→0)을 더 둘러 돌바닥이 들쭉날쭉 풀 속으로 사라지게 함(pm 셰이더). 가운데 → 안쪽 고리(.84) → 바깥 고리
 const blob=(cx,cz,rx,rz,j,seed,pw=2)=>{const N=72,P=[],U=[],E=[],I=[],R=a=>1+j*(Math.sin(a*3+seed)+.6*Math.sin(a*5-seed*2)+.4*Math.sin(a*9+seed*3));P.push(cx,0,cz);U.push(.5,.5);E.push(1);
  for(const [k,e] of [[.84,1],[1,0]])for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),q=Math.pow(Math.abs(c)**pw+Math.abs(s)**pw,-1/pw)*R(i===N?0:a),x=c*q,z=s*q;P.push(cx+x*rx*k,0,cz+z*rz*k);U.push(.5+c*.5*k,.5+s*.5*k);E.push(e);}
  for(let i=0;i<N;i++){const a=1+i,b=N+2+i;I.push(0,i+2,i+1, a,a+1,b, a+1,b+1,b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aEdge',new THREE.Float32BufferAttribute(E,1));g.setIndex(I);g.computeVertexNormals();return g;};
 const world=(g,s)=>{const P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/s,P.getZ(i)/s);return g;};
 const noise=(c0,dots,n)=>{const t=canvasTex(512,512,(g,w,h)=>{g.fillStyle=c0;g.fillRect(0,0,w,h);for(let k=0;k<n;k++){g.fillStyle=dots[k%dots.length];g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rnd(1,6),rnd(1,4),rnd(0,3),0,7);g.fill();}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
 const put=(g,m,y)=>{const o=new THREE.Mesh(g,m);o.position.y=y;o.userData.dyn=1;scene.add(o);return o;};
 const moss=lam(0xffffff,{map:noise('#4c6238',['rgba(96,122,62,.35)','rgba(48,66,36,.4)','rgba(122,104,58,.3)','rgba(150,92,42,.28)'],2600)});
 const grav=lam(0xffffff,{map:noise('#a59d8b',['rgba(190,184,170,.5)','rgba(120,113,100,.45)','rgba(150,143,128,.5)'],3800)});
 const sand=lam(0xffffff,{map:noise('#b99e78',['rgba(205,180,142,.4)','rgba(150,124,90,.35)','rgba(176,148,112,.5)'],2600)});
 nxZoneTone(moss,3);nxZoneTone(grav,2);nxZoneTone(sand,1);
 put(world(blob(-62,-66,33.5,31,.03,1.3),7),moss,-.012);put(world(blob(16,-63,35,21.5,.025,2.2,4),6),grav,-.012);put(world(blob(72,-5,24.5,36.5,.02,.7,5),7),sand,-.012);
 // 탕 둘레·역 앞은 돌바닥(출발역 마당과 같은 자연석)
 const pave=[[-60,-64,14.5,14.2,.03,1],[-41.5,-54,6,6,.05,3],[-62,-83,6.8,5.6,.05,2],[-80,-62,6.6,6.6,.05,5],[6,-52,13,6.5,.04,4],[32,-57,9.5,9.5,.04,6],[-8,-56,7.5,7.5,.04,7],[56,-16,5.5,6.5,.05,8],[75,-26,9,8,.04,9],[69,-13,6.4,6,.05,10],[72.5,11,9.5,13.5,.03,11]].map(a=>world(blob(...a),8));
 const pm=lam(0xb9b1a4,{map:groundTex});if(!NX.old)new THREE.TextureLoader().load('assets/floor.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());pm.map=t;pm.color.setHex(0xffffff);
  pm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 nxW;attribute float aEdge;varying float vEdge;').replace('#include <project_vertex>','#include <project_vertex>\nnxW=(modelMatrix*vec4(transformed,1.)).xyz;vEdge=aEdge;');
   // 가장자리: 잡음으로 들쭉날쭉 깎아(아래 이끼·자갈·모래 땅이 드러남) + 남은 가장자리 돌은 흙·이끼빛으로
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 nxW;varying float vEdge;').replace('#include <map_fragment>',`float peR=nbN(nxW.xz*2.6)*.62+nbN(nxW.xz*9.)*.38;if(vEdge<peR*.9)discard;
#include <map_fragment>
float peM=1.-smoothstep(.12,.7,vEdge);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.29,.11)*(.8+.5*nbN(nxW.xz*4.)),peM*.55);`);nxReliefGlsl(s,1);};pm.customProgramCacheKey=()=>'nxpave';pm.needsUpdate=true;});
 pave.forEach((g,i)=>put(g,pm,.002+i*.0006));NXPAVE=pave;
 // ---- 가운데 풍경 연못(걸어 들어가지 않음) ----
 const Z=ZPOND;put(world(blob(Z.x,Z.z,Z.rx+1.6,Z.rz+1.5,.035,.4,2.5),6),grav,-.004);
 const pw=put(blob(0,0,Z.rx,Z.rz,.035,.4,2.5),waterMat(0x17414a,0x5f9c98,0),.03);pw.position.set(Z.x,.03,Z.z);ZP.pond={name:'풍경 연못',type:'circle',x:Z.x,z:Z.z,r:-9}; // 물 셰이더만 탕과 같이 씀(nx-load.js nxWater)
 put(world(blob(Z.x-3,Z.z-1,5.2,3.8,.06,3),7),moss,.12);
 for(let k=0;k<22;k++){const a=k/22*6.283,s=rnd(.35,.8);rock(Z.x-3+Math.cos(a)*5,s*.2,Z.z-1+Math.sin(a)*3.7,s*1.2,s*.6,s);}
 for(let k=0;k<64;k++){const a=k/64*6.283,pwr=Math.pow(Math.abs(Math.cos(a))**2.5+Math.abs(Math.sin(a))**2.5,-1/2.5),s=rnd(.4,1.05);if(railDist(Z.x+Math.cos(a)*(Z.rx+.5)*pwr,Z.z+Math.sin(a)*(Z.rz+.5)*pwr)>2.6)rock(Z.x+Math.cos(a)*(Z.rx+.5)*pwr,s*.2,Z.z+Math.sin(a)*(Z.rz+.5)*pwr,s*1.25,s*.65,s);}
 // 연잎·수련
 const pad=new THREE.InstancedMesh(new THREE.CircleGeometry(.5,14,.3,5.7),lam(0x4f7f46,{side:THREE.DoubleSide}),60),fl=new THREE.InstancedMesh(new THREE.ConeGeometry(.17,.2,7,1,true),lam(0xf3b6c8,{side:THREE.DoubleSide,emissive:0x2a1018}),16),o=new THREE.Object3D();
 for(let i=0;i<60;i++){const c=[[-12,-21],[19,-31],[18,-17],[-11,-31]][i%4];let x,z;do{x=c[0]+rnd(-4,4)+rnd(-2,2);z=c[1]+rnd(-3,3);}while(railDist(x,z)<2.5);o.position.set(x,.06,z);o.rotation.set(-Math.PI/2,0,rnd(0,6));o.scale.setScalar(rnd(.7,1.5));o.updateMatrix();pad.setMatrixAt(i,o.matrix);
  if(i<16){o.position.y=.17;o.rotation.set(Math.PI,0,0);o.scale.setScalar(rnd(.9,1.4));o.updateMatrix();fl.setMatrixAt(i,o.matrix);}}
 for(const m of [pad,fl]){m.userData.dyn=1;m.frustumCulled=false;scene.add(m);}
 // 출발역 마당: 연못 전망 마루(앉는 자리 6)
 const dk=lam(0x9a7350),dk2=lam(0x7a5838);solid(-6,14,.0,.12,-4.4,-1.2,dk);for(let x=-5.5;x<14;x+=1)cBox(.03,.005,3.2,dk2,x,.125,-2.8);
 for(const x of [-3.5,1,5.5,10])for(const e of [-1,1]){if(e<0){const bn=solid(x-1.2,x+1.2,.12,.5,-2.75,-2.25,dk2,0,0);bn.userData.dyn=1;(OLDF.bench=OLDF.bench||[]).push({old:[bn],alongX:1,x0:x-1.2,x1:x+1.2,z:-2.5,y:.08,ry:0});seat(x-.6,-2.5,Math.PI,.5);seat(x+.6,-2.5,Math.PI,.5);}}
 solid(-6,14,.95,1.02,-4.45,-4.35,dk2);for(let x=-6;x<=14;x+=2)cBox(.09,1,.09,dk2,x,.5,-4.4);boxes.push({x0:-6,x1:14,z0:-4.5,z1:-4.3,lv:0});}
// ---- 나무·석등·가로등 자리 ----
[[-29.5,-9,1.1],[-28.6,8,1],[19.5,25,1.2],[30.5,8,1.1],[22,2.5,.9],[0,-26,1.5],[2.5,-24.2,1.1],[-44,-46.5,1.1],[-46.5,-85,1.3],[-73,-47.5,1.2],[-83,-79,1.2],[-89,-60,1.1],[-52,-43,1],[-69,-90,.9],[42.5,-73,1.1],[43,-49.5,1],[-11.5,-75,1.1],[26,-67.5,.9],[56.5,-35,1.2],[86,-22,1],[57,-28,1],[65,-35.5,1.1]].forEach(a=>maple(...a));
[[-28.7,14,1],[-19.8,16.2,0],[-11,5,1],[26,14,1],[14.5,-.6,0],[-28.8,-2.6,1],[-28.8,-21,0],[-3.5,-23,0],[-48.5,-56,1],[-70.5,-55,1],[-60,-77.5,1],[-73.5,-69,0],[-6,-51.6,1],[13.5,-52.4,1],[24.5,-60,0],[56,-23.8,1],[67,-22.5,1],[82,-14,0]].forEach(a=>lantern(...a));
[[-21,24.5],[-1,24.6],[24.5,8],[-31,-14],[-47,-68],[-86,-52],[-54,-90],[19.5,-62],[41,-62],[60,-31],[86,-9],[57,27]].forEach(a=>SLAMP.add(...a));
var NXFOREST={}; // 숲 나무·대나무 자리(nx-load.js가 Blender 모형으로 바꿔 끼움: 예전 모양은 mesh 목록에 담아 둠)
{// ---- 숲: 구역 안 큰 소나무(부딪힘) + 역 앞 대나무 ----
 const tr=lam(0x5a4030),gm=[lam(0x3f5f3c,{flatShading:true}),lam(0x4d6b40,{flatShading:true})],dmz=new THREE.Object3D();
 const T=[[-47,-49],[-52,-88],[-41.5,-73],[-68,-46.5],[-77,-52],[-86,-72],[-77,-84],[-90,-66],[-70.5,-76.5],[-48,-80],[-56,-46.5],[-84,-50.5],[-12.5,-52],[44,-68],[45,-56],[25,-76],[39.5,-77.5]];
 const tk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.34,5,8),tr,T.length),L=[0,1].map(k=>new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,8),gm[k],T.length*2));
 NXFOREST.T=[];T.forEach(([x,z],i)=>{const s=rnd(.85,1.25);NXFOREST.T.push([x,z,s]);dmz.rotation.set(0,rnd(0,6),0);dmz.position.set(x,2.5*s,z);dmz.scale.set(s,s,s);dmz.updateMatrix();tk.setMatrixAt(i,dmz.matrix);
  for(let k=0;k<4;k++){const r=(2.5-k*.48)*s;dmz.position.set(x,(3.5+k*1.35)*s,z);dmz.scale.set(r,2.2*s,r);dmz.rotation.y=rnd(0,6);dmz.updateMatrix();L[k%2].setMatrixAt(i*2+(k>>1),dmz.matrix);}
  circles.push({x,z,r:.5*s,lv:0});});
 const bam=[];for(let k=0;k<130;k++){const a=k%2?[-43,-61.2,2.6,1.6]:[-42.8,-46.9,2.6,1.5];bam.push([a[0]+rnd(-a[2],a[2]),a[1]+rnd(-a[3],a[3])]);}
 const bs=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.06,6,6),lam(0x6f8f45),bam.length),bl=new THREE.InstancedMesh(new THREE.ConeGeometry(.2,1.5,4),lam(0x6d9448,{flatShading:true}),bam.length*4);
 bam.forEach(([x,z],i)=>{const h=rnd(.75,1.2);dmz.rotation.set(rnd(-.06,.06),rnd(0,6),rnd(-.06,.06));dmz.position.set(x,3*h,z);dmz.scale.set(1,h,1);dmz.updateMatrix();bs.setMatrixAt(i,dmz.matrix);for(let k=0;k<4;k++){const a=rnd(0,6.28);dmz.position.set(x+Math.cos(a)*.35,(3.2+k*.85)*h,z+Math.sin(a)*.35);dmz.rotation.set(Math.sin(a)*rnd(.7,1.2),0,-Math.cos(a)*rnd(.7,1.2));dmz.scale.setScalar(rnd(.8,1.2));dmz.updateMatrix();bl.setMatrixAt(i*4+k,dmz.matrix);}});
 boxes.push({x0:-46,x1:-40.2,z0:-63,z1:-59.4,lv:0},{x0:-45.8,x1:-40,z0:-48.6,z1:-45.2,lv:0});
 NXFOREST.bam=bam;NXFOREST.treeOld=[tk,...L];NXFOREST.bamOld=[bs,bl];
 for(const m of [tk,...L,bs,bl]){m.userData.dyn=1;m.frustumCulled=false;scene.add(m);}}
// ---- 장터 노점 8칸(마주 보는 두 줄, 가운데 골목) ----
const STALLS=[];
{const F=[['🍢 어묵','#c8402a','#fff3dc','어묵 국물은 공짜예요'],['🥞 호떡','#e08a2a','#4a2408','꿀 조심! 뜨거워요'],['🍠 군고구마','#7a3a5a','#ffe9c8','방금 꺼냈어요'],['🐟 붕어빵','#2f6e8a','#fff6e0','머리부터? 꼬리부터?'],
  ['🌶 떡볶이','#d0301a','#fff','맵기는 순한 맛뿐이에요'],['🍡 물떡','#4a7a4a','#fffbe6','간장 콕 찍어서'],['🍯 달고나','#b8741a','#fff6dc','별 모양은 어려워요'],['🍵 식혜','#5a4a8a','#fff','살얼음 동동']];
 const wood=lam(0x8a6038),dark=lam(0x4a3222),cloths=[0xc8402a,0xe9dcc0,0x2f6e8a,0xe0a030];
 F.forEach(([n,bg,fg,say],i)=>{const left=i<4,x=left?66.3:79.7,z=3+(i%4)*5.6,s=left?1:-1;
  cBox(1.1,.95,3.6,wood,x,.48,z);cBox(1.3,.07,3.8,dark,x,.98,z);boxes.push({x0:x-.6,x1:x+.6,z0:z-1.85,z1:z+1.85,lv:0});
  for(const dz of [-1.8,1.8]){cBox(.1,2.7,.1,dark,x+s*.55,1.35,z+dz);cBox(.1,3.1,.1,dark,x-s*1.5,1.55,z+dz);boxes.push({x0:x-s*1.5-.08,x1:x-s*1.5+.08,z0:z+dz-.08,z1:z+dz+.08,lv:0});}
  for(let k=0;k<6;k++){const p=cBox(3,.05,.66,lam(k%2?0xf3ead6:cloths[i%4]),x-s*.35,2.92,z-1.65+k*.66);p.rotation.z=-s*.16;}
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.55),litSign(n,bg,fg,520,110,64));sg.position.set(x+s*1.02,2.42,z);sg.rotation.y=s*Math.PI/2;scene.add(sg);
  // 음식: 쟁반 위 작은 덩어리
  if(NX.old||!THREE.GLTFLoader){   // 새 모형(market.js)이 못 오면 예전 덩어리
  const c=[0xd9a860,0xc88a3a,0x9a4a6a,0xc89048,0xd84a2a,0xf0e8d8,0xc87a20,0xe8dcb8][i],g=i%3===0?new THREE.CylinderGeometry(.09,.09,.3,8):i%3===1?new THREE.SphereGeometry(.13,8,6):new THREE.BoxGeometry(.24,.12,.16);
  for(const dz of [-1.1,0,1.1]){cBox(.7,.04,.9,lam(0xb8bcc0),x,1.04,z+dz);for(let k=0;k<6;k++){const m=new THREE.Mesh(g,lam(c));m.position.set(x-.2+(k%2)*.4,1.15,z+dz-.28+(k>>1)*.28);m.rotation.set(0,rnd(0,3),i%3===0?1.57:0);scene.add(m);}}}
  if(i%2===0)for(let k=0;k<3;k++)steam.push({s:mkSprite(),life:Math.random(),sp:rnd(.12,.2),x:x+rnd(-.2,.2),z:z+rnd(-1,1),drift:rnd(-.2,.2),kind:0});
  STALLS.push({x:x+s*1.5,z,n,say,sx:x,s});
  if(i%2){guest(x-s*1.1,0,z,[0xffd6a5,0xb7e4c7,0xcdb4db,0xa2d2ff][i>>1],'jjim',i%4===1?'yang':null,s*Math.PI/2);}});
 // 골목 위 전구 줄
 const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),lampMat,60),o=new THREE.Object3D();for(let k=0;k<60;k++){const r=k/12|0,u=(k%12)/11;o.position.set(67.6+u*10.8,3.9-Math.sin(u*Math.PI)*.55,.2+r*5.6);o.updateMatrix();bulbs.setMatrixAt(k,o.matrix);}bulbs.userData.dyn=1;bulbs.frustumCulled=false;scene.add(bulbs);
 for(let r=0;r<5;r++){const z=.2+r*5.6;for(const x of [67.6,78.4]){cBox(.09,4,.09,dark,x,2,z);circles.push({x,z,r:.12,lv:0});}}
 // 장터 문
 for(const x of [68.4,77.6]){cBox(.35,4.6,.35,lam(0x8a2f22),x,2.3,-1.6);circles.push({x,z:-1.6,r:.35,lv:0});}cBox(11,.4,.5,lam(0x3a4252),73,4.7,-1.6);cBox(9.6,.9,.16,lam(0x4a3222),73,4,-1.6);
 for(const r of [0,Math.PI]){const g=new THREE.Mesh(new THREE.PlaneGeometry(6,.8),litSign('🏮 노곤 장터','#4a3222','#ffe0a0',900,120,84));g.position.set(73,4,-1.6+(r?-.1:.1));g.rotation.y=r;scene.add(g);}
 const pl=new THREE.PointLight(0xffc47a,1.1,20,1.6);pl.position.set(73,3.6,11);scene.add(pl);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='stallBtn';$('peelBtn').after(b);
 b.onclick=()=>{const S=stallNear();if(!S||ZP.eat>TT)return;ZP.eat=TT+2.5;bubbleAt(S.sx,2.1,S.z,S.say.length>7?S.say.slice(0,7)+'…':S.say);popText(`${S.n} 하나 받았어요 · “${S.say}”`);[.5,1.1,1.7].forEach(d=>setTimeout(eatSnd,d*1000));};}
function stallNear(){return level===0?STALLS.find(s=>Math.abs(pos.x-s.x)<1.4&&Math.abs(pos.z-s.z)<1.9):null;}
// 장터 평상 셋(좌식 상에 둘러앉기) + 반신욕탕 옆 긴 의자
{const py=lam(0xc8a878),tb=lam(0x6a4426),leg=lam(0x5a3a22),um=[lam(0xc8402a,{side:THREE.DoubleSide}),lam(0xf0e4cc,{side:THREE.DoubleSide}),lam(0x2f6e8a,{side:THREE.DoubleSide})];
 [2,10,18].forEach((z,i)=>{const x=61.3;solid(x-1.5,x+1.5,.18,.35,z-1.7,z+1.7,py,1,0);for(const a of [-1.3,1.3])for(const b of [-1.5,1.5])cBox(.14,.2,.14,leg,x+a,.1,z+b);
  cBox(1.1,.06,.8,tb,x,.62,z);cBox(.8,.24,.5,leg,x,.47,z);cBox(.07,2.7,.07,leg,x,1.7,z);const u=new THREE.Mesh(new THREE.ConeGeometry(2.1,.7,8,1,true),um[i]);u.position.set(x,3,z);scene.add(u);
  for(const [a,b,ry] of [[-.95,0,Math.PI/2],[.95,0,-Math.PI/2],[0,-1.1,0],[0,1.1,Math.PI]])seat(x+a,z+b,ry,.35,{flat:1});});
 for(const x of [5.5,12.5]){const bn=solid(x-1.5,x+1.5,0,.42,24.2,24.7,leg,0,0);bn.userData.dyn=1;(OLDF.bench=OLDF.bench||[]).push({old:[bn],alongX:1,x0:x-1.5,x1:x+1.5,z:24.45,y:0,ry:0});for(const d of [-.9,0,.9])seat(x+d,24.45,Math.PI,.42);}}
// 폭포 앞에 서면 물보라
for(let i=0;i<10;i++)steam.push({s:mkSprite(),life:Math.random(),sp:rnd(.25,.45),x:BIG.x+rnd(-3,3),z:-76,drift:rnd(-.8,.8),kind:1});
function zoneName(){const s=zoneShape(pos.x,pos.z);return s?ZNAME[s.n]:'노곤';}
function zoneSub(){const s=zoneShape(pos.x,pos.z),n=s&&s.n;if(n==='D'&&stallNear())return '노점이에요 · 하나 드셔 보세요';
 return n==='T'?'매 시 정각에 8분 공연이 열려요':n==='B'?'소나무 사이에 숨은 큰 탕':n==='C'?'큰 폭포 바로 앞까지 들어갈 수 있어요':n==='D'?'귤탕 · 바나나우유탕 · 노점 골목':'첫 탕은 바로 앞, 다른 구역은 전동차로';}
function zonesFrame(){const S=!TRAIN.ride&&!MC.on&&!cur&&started?stallNear():null,b=$('stallBtn');b.classList.toggle('show',!!S);if(S&&ZP.last!==S){b.textContent=S.n+' 먹기';}ZP.last=S;}
