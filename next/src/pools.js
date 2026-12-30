// ================= pools =================
const pools=[
 {name:'노천탕',temp:'40℃',type:'circle',x:0,z:-7,r:7,desc:'하늘이 지붕인 큰 탕',deep:0x1f5c5e,shallow:0x5fa8a0,sp:-2.2},
 {name:'폭포탕',temp:'39℃',type:'circle',x:-17,z:-15,r:4.2,desc:'쏟아지는 물소리에 귀를 맡겨요',deep:0x1d4f63,shallow:0x6aa9bf,sp:.4},
 {name:'히노키탕',temp:'42℃',type:'rect',x:15,z:-8,w:6,d:6,desc:'편백 향이 은은한 뜨거운 탕',deep:0x5e4a2a,shallow:0xb09060,sp:0},
 {name:'탄산탕',temp:'37℃',type:'circle',x:13,z:9,r:3.5,desc:'톡톡 기포가 피부를 간질여요',deep:0x2b6670,shallow:0x8fd0d0,sp:.6},
 {name:'귤탕',temp:'39℃',type:'circle',x:21,z:-21,r:4.6,desc:'이벤트탕 · 노지감귤이 둥둥',deep:0xc8641a,shallow:0xffb04a,sp:-.9,juice:true},
];
function inPool(p,x,z,m=.35){if(p.type==='circle')return Math.hypot(x-p.x,z-p.z)<p.r-m;return Math.abs(x-p.x)<p.w/2-m&&Math.abs(z-p.z)<p.d/2-m;}
function edgeDist(p,x,z){if(p.type==='circle')return Math.hypot(x-p.x,z-p.z)-p.r;return Math.max(Math.abs(x-p.x)-p.w/2,Math.abs(z-p.z)-p.d/2);}
const skyc={value:new THREE.Color()};
const waterVS='varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const waterFS=`uniform float t,shape,lite;uniform vec3 deep,shallow,skyc;varying vec2 vUv;varying vec3 vW;
void main(){vec2 p=vW.xz;
float w=sin(p.x*1.7+t*1.3)+sin(p.y*2.1-t*1.1)+sin((p.x+p.y)*3.3+t*.9)*.6+sin((p.x-p.y)*5.1-t*1.7)*.35;
vec2 q=vUv-.5;float e=shape<.5?length(q)*2.:max(abs(q.x),abs(q.y))*2.;
vec3 c=mix(deep,shallow,smoothstep(.4,1.,e)*.55+.2)*(.55+.6*lite);
c=mix(c,skyc,.38);
c+=vec3(1.,.97,.9)*smoothstep(1.7,2.5,w)*.16*(.4+lite);
c+=skyc*smoothstep(.9,1.,e)*.25;
gl_FragColor=vec4(c,1.);}`;
function waterMat(deep,shallow,shape){return new THREE.ShaderMaterial({uniforms:{t:shared.t,lite:shared.lite,skyc,shape:{value:shape},deep:{value:new THREE.Color(deep)},shallow:{value:new THREE.Color(shallow)}},vertexShader:waterVS,fragmentShader:waterFS});}
const rockMat=lam(0x6d6761,{flatShading:true});
const rockGeo=new THREE.IcosahedronGeometry(1,0);
function rock(x,y,z,sx,sy,sz,mat){const m=new THREE.Mesh(rockGeo,mat||rockMat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));scene.add(m);return m;}
const woodMat=lam(0xd8b47e);
const darkWood=lam(0x3b2f29);
const wfMat=new THREE.ShaderMaterial({uniforms:{t:shared.t,lite:shared.lite},transparent:true,depthWrite:false,side:THREE.DoubleSide,
vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform float t,lite;varying vec2 vUv;float hash(float n){return fract(sin(n)*43758.5453);}
void main(){float col=floor(vUv.x*36.);float sp=.8+hash(col)*.7;float v=fract(vUv.y*2.5+t*sp*1.5+hash(col+3.));
float a=(.35+.45*smoothstep(.25,1.,v))*smoothstep(0.,.12,vUv.x)*smoothstep(1.,.88,vUv.x);
gl_FragColor=vec4(vec3(.86,.94,1.)*(.65+.35*v)*(.35+.65*lite),a);}`});
const spouts=[];
const bambooM=lam(0x7f9a4a),spoutStone=lam(0x8a8478);
pools.forEach(p=>{
 const geo=p.type==='circle'?new THREE.CircleGeometry(p.r,56):new THREE.PlaneGeometry(p.w,p.d);
 const m=new THREE.Mesh(geo,waterMat(p.deep,p.shallow,p.type==='circle'?0:1));m.rotation.x=-Math.PI/2;m.position.set(p.x,.05,p.z);scene.add(m);
 if((p.name==='노천탕'&&NX.old)||p.name==='폭포탕'){const n=Math.round(p.r*5.5);for(let k=0;k<n;k++){const a=k/n*Math.PI*2+rnd(-.05,.05),rr=p.r+rnd(.15,.45),s=rnd(.45,.85);rock(p.x+Math.cos(a)*rr,s*.25,p.z+Math.sin(a)*rr,s*1.1,s*.6,s);}}
 if(p.type==='rect'){
  const deck=new THREE.Mesh(new THREE.PlaneGeometry(p.w+3,p.d+3),lam(0x8d6b48));deck.rotation.x=-Math.PI/2;deck.position.set(p.x,.02,p.z);scene.add(deck);
  [[p.w+.6,.3,0,p.d/2+.15],[p.w+.6,.3,0,-p.d/2-.15],[.3,p.d,p.w/2+.15,0],[.3,p.d,-p.w/2-.15,0]].forEach(r=>{const b=new THREE.Mesh(new THREE.BoxGeometry(r[0],.45,r[1]),woodMat);b.position.set(p.x+r[2],.22,p.z+r[3]);scene.add(b);});
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(s=>{const px=p.x+s[0]*(p.w/2+.9),pz=p.z+s[1]*(p.d/2+.9);const post=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,3.6,8),darkWood);post.position.set(px,1.8,pz);scene.add(post);circles.push({x:px,z:pz,r:.35,lv:0});});
  const roof=new THREE.Mesh(new THREE.ConeGeometry(6.3,2.1,4),darkWood);roof.position.set(p.x,4.6,p.z);roof.rotation.y=Math.PI/4;scene.add(roof);blockers.push(roof);
  for(let k=0;k<3;k++){const bk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.18,.3,12),woodMat);bk.position.set(p.x+p.w/2+.9,.15+(k===2?.3:0),p.z-p.d/2+.4+(k===2?.22:k*.45));scene.add(bk);}
 }
 if(p.name==='탄산탕'){const ring=new THREE.Mesh(new THREE.TorusGeometry(p.r+.15,.24,8,48),lam(0xcfc8ba));ring.rotation.x=Math.PI/2;ring.position.set(p.x,.12,p.z);scene.add(ring);}
 if(p.juice){const ring=new THREE.Mesh(new THREE.TorusGeometry(p.r+.15,.26,8,48),lam(0xb98a52));ring.rotation.x=Math.PI/2;ring.position.set(p.x,.14,p.z);scene.add(ring);}
 // spout (물대) — like a bamboo pipe pouring into the tub
 const a=p.sp,u=[Math.cos(a),Math.sin(a)],R=p.type==='circle'?p.r+.4:p.w/2+.45;
 const E={x:p.x+u[0]*R,z:p.z+u[1]*R};const g=new THREE.Group();g.position.set(E.x,0,E.z);g.rotation.y=Math.PI-a;
 const post=new THREE.Mesh(new THREE.BoxGeometry(.24,1.35,.24),spoutStone);post.position.y=.67;g.add(post);
 const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.8,10),bambooM);pipe.rotation.z=Math.PI/2;pipe.position.set(.4,1.18,0);g.add(pipe);
 for(let k=0;k<2;k++){const s=new THREE.Mesh(new THREE.PlaneGeometry(.09,1.1),wfMat);s.position.set(.78,.62,0);s.rotation.y=k*Math.PI/2;g.add(s);}
 scene.add(g);circles.push({x:E.x,z:E.z,r:.25,lv:0});spouts.push({x:E.x+(-u[0])*.78,z:E.z+(-u[1])*.78});
});
nxLoad('rotenburo.glb',()=>{const p=pools[0],n=Math.round(p.r*7.5);for(let k=0;k<n;k++){const a=k/n*Math.PI*2,rr=p.r+rnd(.15,.45),s=rnd(.45,.85);rock(p.x+Math.cos(a)*rr,s*.25,p.z+Math.sin(a)*rr,s*1.1,s*.6,s);}},g=>{const M=ZMOVE.main;g.scale.set(M.k,1.12,M.k);g.position.set(M.to[0]-M.at[0]*M.k,0,M.to[1]-M.at[1]*M.k);}); // 숲속으로 옮기며 키움(zonedef.js)
// floating mandarins in 귤탕
const juiceP=pools[4];const mandarins=[];
const mandM=lam(0xff8a1c,{emissive:0x3a1400}),leafM=lam(0x3f8a2e);
for(let i=0;i<10;i++){const g=new THREE.Group();const s=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),mandM);s.scale.set(1,.85,1);g.add(s);
 const lf=new THREE.Mesh(new THREE.CircleGeometry(.06,6),leafM);lf.position.set(.03,.13,0);lf.rotation.x=-1.2;g.add(lf);scene.add(g);
 mandarins.push({g,a:Math.random()*6.28,r:Math.sqrt(Math.random())*(juiceP.r-.4),sp:rnd(-.08,.08),ph:Math.random()*6,active:true,fly:null});}
// 귤탕 sign
const juiceSign=canvasTex(640,400,(g,w,h)=>{g.fillStyle='#fff6e8';g.fillRect(0,0,w,h);g.strokeStyle='#e8822a';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);
 g.fillStyle='#e8822a';g.font='bold 54px serif';g.textAlign='center';g.fillText('🍊 이벤트탕 · 귤탕',w/2,86);
 g.fillStyle='#4a3020';g.font='26px sans-serif';g.textAlign='left';
 ['노지감귤은 비닐하우스 없이 제주의 햇볕과','바닷바람을 그대로 맞으며 밭에서 자란 귤이에요.','늦가을부터 겨울까지 수확해 새콤달콤한 맛이','진하답니다. 오늘은 통째로 띄워 두었어요.'].forEach((l,i)=>g.fillText(l,44,160+i*48));
 g.fillStyle='#b05a1a';g.font='bold 22px sans-serif';g.fillText('※ 까먹어도 돼요! 껍질은 옆 통에 · 다 떨어지면 귤 농부 아저씨가 와요',24,370);});
const js=new THREE.Group();const jsPost=new THREE.Mesh(new THREE.BoxGeometry(.12,1.2,.12),darkWood);jsPost.position.y=.6;js.add(jsPost);
const jsBoard=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),lam(0xffffff,{map:juiceSign,side:THREE.DoubleSide}));jsBoard.position.y=1.55;js.add(jsBoard);
js.position.set(16.6,0,-17);js.rotation.y=-Math.PI/4;scene.add(js);circles.push({x:16.6,z:-17,r:.3,lv:0});

// small waterfall (폭포탕)
const wf=pools[1];const wfPos=new THREE.Vector3(wf.x,1.8,wf.z-wf.r-.1);
[[-2.6,1.1,-1.6,1.9,1.6,1.4],[2.6,1.1,-1.6,1.9,1.6,1.4],[-1.6,3.1,-2.3,1.8,1.5,1.4],[1.6,3.1,-2.3,1.8,1.5,1.4],[0,1.6,-3.2,2.4,2.4,1.6],[0,4.4,-2.6,2.2,1,1.5],[-3.8,.8,-.2,1.2,1,1.2],[3.8,.8,-.2,1.2,1,1.2]].forEach(r=>rock(wf.x+r[0],r[1],wfPos.z+r[2],r[3],r[4],r[5]));
circles.push({x:wf.x,z:wfPos.z-2.2,r:3.4,lv:0});
plane(2,3.8,wfMat,wfPos.x,1.95,wfPos.z+.15);

// ================= 📺 전자 게시판 (디스플레이 여러 대) =================
// 게시물 그림은 next/assets의 BANNER_FILES(banner1.jpg·banner2.jpg). 화면마다 랜덤 한 장, 대형 전광판은 번갈아. 비율은 첫 그림 따라 자동.
// 휴대폰 세로 화면용 권장 4:3(예 1600×1200). 없으면 임시 화면(4:3). 광고 화면(오송희 귤&에너지)은 따로 그린 그림.
// 종류: stand(다리 달린 입간판) · wall(벽·울타리에 붙임) · pole(기둥 하나에 올린 대형 전광판). DISPLAYS 목록에서 자리·크기를 고친다.
const bannerTmp=canvasTex(1200,900,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1d3b45');gr.addColorStop(1,'#0e1e26');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.textAlign='center';g.fillStyle='#ffb04a';g.font='bold 160px sans-serif';g.fillText('♨ 노곤',w/2,340);
 g.fillStyle='#f6efe0';g.font='bold 76px sans-serif';g.fillText('온천 노곤에',w/2,500);g.fillText('어서 오세요',w/2,600);
 g.fillStyle='#7fa9b5';g.font='42px sans-serif';g.fillText('· 게시물 준비 중 ·',w/2,750);});
const osongTex=canvasTex(1200,900,(g,w,h)=>{
 const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#ff9a2e');gr.addColorStop(1,'#ff6a1a');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.fillStyle='rgba(255,255,255,.12)';for(let k=0;k<9;k++){g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(40,140),0,7);g.fill();}
 // 귤 + 번개
 const cx=330,cy=430;g.fillStyle='#ffb23a';g.strokeStyle='#c8541a';g.lineWidth=10;g.beginPath();g.arc(cx,cy,190,0,7);g.fill();g.stroke();
 g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(cx-70,cy-80,50,30,-.6,0,7);g.fill();
 g.fillStyle='#3f8a2e';g.beginPath();g.ellipse(cx+40,cy-200,70,28,-.5,0,7);g.fill();g.fillStyle='#5a3a1a';g.fillRect(cx-6,cy-215,12,40);
 g.fillStyle='#fff45a';g.strokeStyle='#7a3a00';g.lineWidth=8;g.beginPath();[[cx+20,cy-110],[cx-60,cy+20],[cx-5,cy+20],[cx-40,cy+130],[cx+70,cy-20],[cx+10,cy-20],[cx+50,cy-110]].forEach(([x,y],n)=>n?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke();
 g.textAlign='left';g.fillStyle='#fff';g.font='bold 92px sans-serif';g.fillText('오송희',580,250);
 g.font='bold 74px sans-serif';g.fillText('귤&에너지',580,350);g.font='bold 58px sans-serif';g.fillText('주식회사',580,430);
 g.fillStyle='#5a2400';g.font='bold 54px sans-serif';g.fillText('귤 까서 충전 완료 ⚡',580,560);
 g.fillStyle='rgba(90,36,0,.85)';g.font='34px sans-serif';g.fillText('제주 노지감귤 100%',580,640);g.fillText('껍질까지 남김없이 에너지로',580,690);
 g.fillStyle='#5a2400';g.fillRect(0,h-90,w,90);g.fillStyle='#ffd27a';g.font='bold 38px sans-serif';g.textAlign='center';g.fillText('OSONGHEE MANDARIN & ENERGY CO., LTD.  ·  상큼하게, 힘차게',w/2,h-32);});
const osongMat=new THREE.MeshBasicMaterial({map:osongTex});
const bezelMat=lam(0x1a1c20),standMat=lam(0x2c2f35);
const DISPLAYS=[
 {kind:'pole',x:21,z:-63,ry:-.37,MAXW:15,MAXH:11.25,BOT:7,ad:1}, // 2026-12-09 다이앤: 이것 하나만, 오송희 귤 광고로 고정                        // 큰 폭포 옆 대형 전광판 (담장 너머)
];
function buildDisplay(D,aspect){
 const G=D.g||(D.g=new THREE.Group());if(!G.parent){G.position.set(D.x,D.y||0,D.z);G.rotation.y=D.ry;scene.add(G);}
 for(let n=G.children.length-1;n>=0;n--){const c=G.children[n];G.remove(c);if(c.geometry)c.geometry.dispose();}
 let w=D.MAXW,h=w/aspect;if(h>D.MAXH){h=D.MAXH;w=h*aspect;}
 const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);G.add(m);return m;};
 const big=D.kind==='pole',bz=big?.28:.09,dep=big?.9:D.kind==='wall'?.1:.14,cy=D.BOT+h/2,FW=w+bz*2,FH=h+bz*2;
 const fz=D.kind==='wall'?dep:.05; // 화면 앞면 z
 add(new THREE.BoxGeometry(FW,FH,dep),bezelMat,0,cy,fz-dep/2);
 if(D.pick===undefined)D.pick=Math.floor(Math.random()*BANNER_FILES.length);
 const scr=add(new THREE.PlaneGeometry(w,h),D.ad?osongMat:bannerMats[D.pick],0,cy,fz+(big?.06:.003));D.scr=scr;
 if(D.kind==='pole'){scr.userData.dyn=1;D.fade=add(new THREE.PlaneGeometry(w,h),fadeMat,0,cy,fz+.08);D.fade.visible=false;}
 D.asp=aspect;D.needMerge=true; // 그리기 수 줄이기: 다음 프레임에 묶음 안에서 합침
 add(new THREE.SphereGeometry(big?.08:.018,6,4),new THREE.MeshBasicMaterial({color:0x5dff8a}),FW/2-bz*1.5,D.BOT-bz/2,fz+.01);
 const col=[];
 if(D.kind==='stand'){const legX=Math.max(w/2-.45,.35);
  add(new THREE.BoxGeometry(FW-.1,FH-.1,.08),standMat,0,cy,-.12);
  [-legX,legX].forEach(x=>{add(new THREE.BoxGeometry(.12,D.BOT,.12),standMat,x,D.BOT/2,-.06);add(new THREE.BoxGeometry(.22,.06,.9),standMat,x,.03,-.06);});
  add(new THREE.BoxGeometry(legX*2,.08,.06),standMat,0,.35,-.06);col.push(-legX,0,legX);}
 if(D.kind==='wall'){add(new THREE.BoxGeometry(Math.min(.9,w*.4),.05,.03),standMat,0,D.BOT-bz-.03,fz-.02);}
 if(D.kind==='pole'){add(new THREE.BoxGeometry(1,D.BOT+.5,1),standMat,0,(D.BOT+.5)/2,-dep/2);add(new THREE.BoxGeometry(2.4,.5,2.4),rockMat,0,.25,-dep/2);
  add(new THREE.BoxGeometry(FW*.7,.3,.5),standMat,0,D.BOT-bz-.15,-dep/2);col.push(0);}
 if(!D.cols){D.cols=col.map(()=>({x:0,z:0,r:big?.9:.32,lv:0}));circles.push(...D.cols);}
 col.forEach((x,n)=>{const c=D.cols[n];if(!c)return;c.x=D.x+Math.cos(D.ry)*x;c.z=D.z-Math.sin(D.ry)*x;});}
// 게시물 그림: BANNER_FILES 중 화면마다 하나를 랜덤으로. 대형 전광판(pole)은 전부를 천천히 번갈아 띄움(DISP_HOLD초 보여주고 DISP_FADE초 동안 넘어감).
const BANNER_FILES=['banner1.jpg','banner2.jpg'],DISP_HOLD=9,DISP_FADE=2;
const bannerMats=BANNER_FILES.map(()=>new THREE.MeshBasicMaterial({map:bannerTmp}));
const fadeMat=new THREE.MeshBasicMaterial({map:bannerTmp,transparent:true,opacity:0,depthWrite:false});
BANNER_FILES.forEach((f,i)=>new THREE.TextureLoader().load('assets/'+f+'?v='+VERSION,tx=>{tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());bannerMats[i].map=tx;bannerMats[i].needsUpdate=true;
 if(i===0){const im=tx.image;if(im&&im.width&&im.height){const a=im.width/im.height;DISPLAYS.forEach(D=>{if(!D.ad&&Math.abs(a-D.asp)>.02)buildDisplay(D,a);});}}},undefined,()=>{}));
DISPLAYS.forEach(D=>buildDisplay(D,4/3));
const DISP={t:0};
function displayFrame(dt){for(const D of DISPLAYS)if(D.needMerge){D.needMerge=false;mergeUnder(D.g);}
 const P=DISPLAYS.find(D=>D.kind==='pole');if(!P||!P.scr||P.ad)return;DISP.t+=dt;const n=BANNER_FILES.length,per=DISP_HOLD+DISP_FADE,k=Math.floor(DISP.t/per)%n,ph=DISP.t%per;
 P.scr.material=bannerMats[k];if(ph>DISP_HOLD){const f=(ph-DISP_HOLD)/DISP_FADE;fadeMat.map=bannerMats[(k+1)%n].map;fadeMat.opacity=f*f*(3-2*f);P.fade.visible=true;}else P.fade.visible=false;}

// ================= big outdoor waterfall =================
const BIG=new THREE.Vector3(6,0,-76);
const cliffMat=lam(0x6a625b,{flatShading:true});
function oldCliff(){ // 예전 절벽: 돌 40여 개 + 상자(Blender 절벽이 안 오면 이걸로)
for(let i=-6;i<=6;i++){if(Math.abs(i)<=1)continue;rock(BIG.x+i*4.2,rnd(5,8),-83+rnd(-1.5,1.5),rnd(3.5,5),rnd(7,10),rnd(4,5.5),cliffMat);}
rock(BIG.x,8,-87,6,10,4,cliffMat);
solid(BIG.x-32,BIG.x+32,0,18,-96,-84,cliffMat);for(let i=-7;i<=7;i++)rock(BIG.x+i*4.4,rnd(3,13),-84.5,rnd(2.5,3.5),rnd(3,5),2,cliffMat);
rock(BIG.x-4.5,17.5,-82,3.5,2.2,3.5,cliffMat);rock(BIG.x+4.5,17.5,-82,3.5,2.2,3.5,cliffMat);
for(let i=-5;i<=5;i++)rock(BIG.x+i*5,17+rnd(-1,2),-85,rnd(4,6),rnd(2.5,4),rnd(4,6),cliffMat);
}
function oldFall(){plane(5.5,18.5,wfMat,BIG.x,9.2,-78.2);}
// 새 절벽(2026-12-26): next/src/cliff.js 가 불러옴. 모형이 못 오면 예전 모습
if(NX.old||!THREE.GLTFLoader){oldCliff();oldFall();}
const bigPool=new THREE.Mesh(new THREE.CircleGeometry(10,48),waterMat(0x1b4a5a,0x6aa9bf,0));bigPool.rotation.x=-Math.PI/2;bigPool.position.set(BIG.x,.05,-70);scene.add(bigPool);
for(let k=0;k<26;k++){const a=k/26*Math.PI*2,s=Math.sin(a)>-.1?rnd(.45,.75):rnd(1,2); // 앞쪽 돌은 낮게(걸어 들어감)
 if(!NX.old&&Math.sin(a)<-.6&&Math.abs(Math.cos(a)*10.5)<3.4)continue; // 폭포 떨어지는 자리는 돌 없이 물이 못으로 이어지게
 rock(BIG.x+Math.cos(a)*10.5,s*.3,-70+Math.sin(a)*10.5,s*1.4,s*.7,s);}

// ================= 🌌 v4.1 밤하늘: 별자리 찾기 · 별똥별 · 가로등 =================
// 별(많이)·보름달·은하수는 하늘 셰이더(sky)에. 여기서는 밝은 별자리 별(Points)과 찾았을 때 선, 별똥별, 밤에만 켜지는 가로등.
const NSKY={R:450,found:{},look:{},next:2};
try{NSKY.found=JSON.parse(localStorage.getItem('morak-stars')||'{}')||{};}catch(_){}
const CONST=[ // 이름, 가운데 방위(도, 북=0 동=90), 고도(도), 크기(도/칸), 별 [u,v,밝기], 선
 {n:'북두칠성',az:28,el:30,k:4.2,st:[[0,0,1],[.1,-.9,.9],[1.1,-1.1,.8],[1.3,-.4,.7],[2.2,-.3,.95],[3.0,-.1,.9],[3.9,-.6,.9]],ln:[0,1,1,2,2,3,3,0,3,4,4,5,5,6]},
 {n:'북극성',az:0,el:37.5,k:1,st:[[0,0,1]],ln:[]},
 {n:'카시오페이아',az:-34,el:33,k:3.6,st:[[0,0,.9],[.8,-.6,.85],[1.5,0,.95],[2.3,-.5,.85],[3.0,.3,.8]],ln:[0,1,1,2,2,3,3,4]},
 {n:'오리온',az:118,el:26,k:3.4,st:[[0,0,1],[2,.2,.85],[.6,-1.6,.8],[1.0,-1.7,.8],[1.4,-1.8,.8],[.3,-3.2,.75],[2.0,-3.0,1]],ln:[0,1,0,2,1,4,2,3,3,4,2,5,4,6]},
 {n:'백조자리',az:-80,el:34,k:3.4,st:[[0,0,1],[0,-1.2,.75],[0,-2.3,.8],[-1.2,-1.0,.75],[1.2,-1.4,.75]],ln:[0,1,1,2,3,1,1,4]},
];
const NS_UP=new THREE.Vector3(0,1,0);
function skyDir(az,el){const a=az*Math.PI/180,e=el*Math.PI/180;return new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));}
const nsG=new THREE.Group();nsG.userData.dyn=1;scene.add(nsG);
{const dotT=canvasTex(64,64,(g)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(230,240,255,.9)');gr.addColorStop(1,'rgba(200,220,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);});
 const P=[],C=[];
 CONST.forEach(c=>{const d0=skyDir(c.az,c.el),rt=new THREE.Vector3().crossVectors(d0,NS_UP).normalize(),up=new THREE.Vector3().crossVectors(rt,d0).normalize(),k=Math.tan(c.k*Math.PI/180);
  c.dir=d0;c.pts=c.st.map(([u,v])=>d0.clone().addScaledVector(rt,u*k).addScaledVector(up,v*k).normalize().multiplyScalar(NSKY.R));
  const cen=c.pts.reduce((a,b)=>a.add(b),new THREE.Vector3()).normalize();c.cen=cen;
  c.pts.forEach((p,i)=>{P.push(p.x,p.y,p.z);const b=c.st[i][2];C.push(b,b,b*1.05);});
  if(c.ln.length){const lp=[];for(let i=0;i<c.ln.length;i++){const p=c.pts[c.ln[i]];lp.push(p.x,p.y,p.z);}const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));
   c.line=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x9fc4ff,transparent:true,opacity:0,depthWrite:false,fog:false}));nsG.add(c.line);}
  c.lab=nameSprite('✨ '+c.n);c.lab.material.opacity=0;c.lab.scale.set(96,24,1);c.lab.position.copy(cen).multiplyScalar(NSKY.R*.97).addScaledVector(NS_UP,-c.k*6);nsG.add(c.lab);});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 NSKY.pts=new THREE.Points(g,new THREE.PointsMaterial({size:7,sizeAttenuation:false,map:dotT,vertexColors:true,transparent:true,depthWrite:false,fog:false,opacity:0}));nsG.add(NSKY.pts);
 // 🌠 v4.2 별똥별 세례: 여러 개를 한 번에(선 = 머리 밝고 꼬리 어둡게, 머리 = 빛나는 점). 모두 더하기 섞기라 꺼진 건 색 0
 {const M=NSKY.MAX=32;NSKY.met=[];
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(M*6),3));sg.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(M*6),3));
  NSKY.sl=new THREE.LineSegments(sg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));NSKY.sl.frustumCulled=false;nsG.add(NSKY.sl);
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(M*3),3));hg.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(M*3),3));
  NSKY.hd=new THREE.Points(hg,new THREE.PointsMaterial({size:9,sizeAttenuation:false,map:dotT,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));NSKY.hd.frustumCulled=false;nsG.add(NSKY.hd);
  NSKY.rad=skyDir(58,52);NSKY.rt=new THREE.Vector3().crossVectors(NSKY.rad,NS_UP).normalize();NSKY.up=new THREE.Vector3().crossVectors(NSKY.rt,NSKY.rad).normalize();
  NSKY.burst=rnd(8,16);NSKY.told=0;}}
// 가로등: 밤에만 켜짐(머리 빛 + 바닥 빛 웅덩이). 진짜 조명은 안 늘리고 그림으로만
const SLAMP={list:[],on:-1};
{const poleM=lam(0x2c3036),headM=new THREE.MeshBasicMaterial({color:0x9a9fa6});headM.userData.keep=1;SLAMP.headM=headM;
 const glowT=canvasTex(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,200,120,.75)');gr.addColorStop(.5,'rgba(255,180,100,.28)');gr.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);});
 const glowM=new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});SLAMP.glowM=glowM;
 const haloM=new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});SLAMP.haloM=haloM;
 SLAMP.add=(x,z)=>{
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.3,8),poleM);base.position.y=.15;g.add(base);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,4.2,8),poleM);pole.position.y=2.25;g.add(pole);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.7,.06,.06),poleM);arm.position.set(.32,4.3,0);g.add(arm);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(.32,.22,10),poleM);cap.position.set(.62,4.32,0);g.add(cap);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),headM);head.position.set(.62,4.16,0);g.add(head);
  const halo=new THREE.Sprite(haloM);halo.scale.set(1.6,1.6,1);halo.position.set(.62,4.1,0);g.add(halo);
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(6,6),glowM);pool.rotation.x=-Math.PI/2;pool.position.set(.62,.03,0);g.add(pool);
  g.rotation.y=rnd(0,6.28);circles.push({x,z,r:.3,lv:0});g.updateMatrixWorld(true);[...g.children].forEach(c=>scene.attach(c));scene.remove(g);};} // 낱개로 풀어서 합치기 대상으로
function sky41Frame(dt){const nf=nightF;if(camPitch<pitchMin())camPitch=Math.min(camPitch+dt*2,pitchMin()+1e-3);
 const lampOn=nf>.4;if(lampOn!==SLAMP.on){SLAMP.on=lampOn;SLAMP.headM.color.setHex(lampOn?0xffe2a8:0x9a9fa6);}
 SLAMP.glowM.opacity=Math.max(0,(nf-.3)/.7)*.9;SLAMP.haloM.opacity=SLAMP.glowM.opacity;
 nsG.position.copy(camera.position);const vis=nf>.05;nsG.visible=vis;if(!vis)return;
 NSKY.pts.material.opacity=Math.min(1,nf*1.2);
 const outside=(level===0&&!inBldg(pos.x,pos.z))||level===2,fw=camera.getWorldDirection(_nsV);
 CONST.forEach(c=>{const dd=fw.dot(c.cen),near=outside&&nf>.6&&dd>Math.cos(.17);
  NSKY.look[c.n]=near?(NSKY.look[c.n]||0)+dt:0;
  if(NSKY.look[c.n]>1.1&&!NSKY.found[c.n]){NSKY.found[c.n]=1;try{localStorage.setItem('morak-stars',JSON.stringify(NSKY.found));}catch(_){}
   const n=Object.keys(NSKY.found).length;chimeSnd&&chimeSnd();showNotice(`✨ ${c.n}을(를) 찾았어요!\n별자리 ${n} / ${CONST.length}`,3200,'star');}
  const show=NSKY.found[c.n]?Math.max(0,Math.min(1,(dd-Math.cos(.5))/(Math.cos(.15)-Math.cos(.5)))):0;
  if(c.line)c.line.material.opacity=show*.55*nf;c.lab.material.opacity=show*.9*nf;});
 // 🌠 별똥별 세례(복사점 북동쪽 하늘에서 사방으로)
 meteorFrame(dt,nf,outside);}
const MCOL=[[1,1,1.05],[1,1,1.05],[.8,.92,1.1],[1.05,.95,.7],[.75,1.05,.85]];
function meteorSpawn(){const M=NSKY.met;if(M.length>=NSKY.MAX)return;
 const th=rnd(0,6.283),d0=rnd(.12,.75),len=rnd(.22,.62),dx=Math.cos(th),dy=Math.sin(th);
 const at=(d)=>NSKY.rad.clone().addScaledVector(NSKY.rt,Math.tan(d)*dx).addScaledVector(NSKY.up,Math.tan(d)*dy).normalize();
 const a=at(d0),b=at(Math.min(1.35,d0+len));if(b.y<.07||a.y<.12)return;
 const big=Math.random()<.12;M.push({a,b,t:0,T:big?rnd(1.1,1.6):rnd(.45,1.05),c:MCOL[Math.random()*MCOL.length|0],k:big?1.35:rnd(.55,1),tl:big?.42:rnd(.22,.34)});}
function meteorOn(){return true; // 2026-12-09 다이앤: 일단은 밤이면 무조건 (이벤트 시간은 아래, 나중에 다시)
 if(location.hash.includes('meteor'))return true;const k=new Date(Date.now()+324e5),m=k.getUTCHours()*60+k.getUTCMinutes();return m>=1320&&m<1350;} // 🌠 2026-12-09 노곤: 별똥별 세례는 이벤트(매일 밤 10시~10시 반, KST)
function meteorFrame(dt,nf,outside){
 if(nf>.6&&meteorOn()){NSKY.next-=dt;NSKY.burst-=dt;
  if(NSKY.next<=0){meteorSpawn();NSKY.next=rnd(.08,.42);}
  if(NSKY.burst<=0){const n=4+(Math.random()*6|0);for(let k=0;k<n;k++)meteorSpawn();NSKY.burst=rnd(10,22);}
  if(!NSKY.told&&outside&&started){NSKY.told=1;showNotice('🌠 밤하늘에 별똥별 세례가 쏟아져요!\n고개를 들고 소원을 빌어 보세요',3600,'star');}}
 const R=NSKY.R*.98,pa=NSKY.sl.geometry.attributes.position,ca=NSKY.sl.geometry.attributes.color,ha=NSKY.hd.geometry.attributes.position,hc=NSKY.hd.geometry.attributes.color;
 NSKY.met=NSKY.met.filter(m=>(m.t+=dt)<m.T);
 for(let i=0;i<NSKY.MAX;i++){const m=NSKY.met[i];
  if(!m){ca.setXYZ(i*2,0,0,0);ca.setXYZ(i*2+1,0,0,0);hc.setXYZ(i,0,0,0);continue;}
  const f=m.t/m.T,head=m.a.clone().lerp(m.b,f).normalize().multiplyScalar(R),tail=m.a.clone().lerp(m.b,Math.max(0,f-m.tl)).normalize().multiplyScalar(R);
  const fade=Math.sin(f*Math.PI)*m.k*Math.min(1,nf*1.3),c=m.c;
  pa.setXYZ(i*2,head.x,head.y,head.z);pa.setXYZ(i*2+1,tail.x,tail.y,tail.z);ca.setXYZ(i*2,c[0]*fade,c[1]*fade,c[2]*fade);ca.setXYZ(i*2+1,0,0,0);
  ha.setXYZ(i,head.x,head.y,head.z);hc.setXYZ(i,c[0]*fade*.9,c[1]*fade*.9,c[2]*fade*.9);}
 pa.needsUpdate=ca.needsUpdate=ha.needsUpdate=hc.needsUpdate=true;}
const _nsV=new THREE.Vector3();
// 바깥(1층 야외·옥상)에서는 고개를 더 들어 하늘을 볼 수 있게
function pitchMin(){return (level===0&&!inBldg(pos.x,pos.z))||level===2?-.62:-.12;}

// ================= particles =================
const softTex=canvasTex(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);});
const dotTex=canvasTex(32,32,(g)=>{const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);});
const steam=[];
function randInPool(p){if(p.type==='circle'){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*p.r*.9;return [p.x+Math.cos(a)*r,p.z+Math.sin(a)*r];}return [p.x+rnd(-p.w/2,p.w/2)*.9,p.z+rnd(-p.d/2,p.d/2)*.9];}
const SB={list:[],mesh:null}; // 김 스프라이트 묶음 (그리기는 performance 구역의 sbBuild/sbUpdate)
function mkSprite(){const s={position:new THREE.Vector3(0,-999,0),scale:{v:1,setScalar(x){this.v=x;}},material:{opacity:0,color:{v:1,setScalar(x){this.v=x;}}}};SB.list.push(s);return s;}
pools.forEach(p=>{const n=p.name==='노천탕'?34:16;for(let i=0;i<n;i++){const [x,z]=randInPool(p);steam.push({s:mkSprite(),p,life:Math.random(),sp:rnd(.08,.16),x,z,drift:rnd(-.3,.3),kind:0});}});
for(let i=0;i<10;i++)steam.push({s:mkSprite(),life:Math.random(),sp:rnd(.5,.8),x:wfPos.x+rnd(-.8,.8),z:wfPos.z+.6,drift:rnd(-.5,.5),kind:1});
for(let i=0;i<18;i++)steam.push({s:mkSprite(),life:Math.random(),sp:rnd(.15,.3),x:BIG.x+rnd(-4,4),z:-76+rnd(-1,2),drift:rnd(-1.5,1.5),kind:2});
const tp=pools[3];const BN=220;const bPos=new Float32Array(BN*3);
for(let i=0;i<BN;i++){const [x,z]=randInPool(tp);bPos[i*3]=x;bPos[i*3+1]=.07;bPos[i*3+2]=z;}
const bGeo=new THREE.BufferGeometry();bGeo.setAttribute('position',new THREE.BufferAttribute(bPos,3));
scene.add(new THREE.Points(bGeo,new THREE.PointsMaterial({size:.07,map:dotTex,transparent:true,depthWrite:false,color:0xffffff,opacity:.85})));
const SN=2200,sPos=new Float32Array(SN*3),sSp=new Float32Array(SN);
for(let i=0;i<SN;i++){sPos[i*3]=rnd(-35,35);sPos[i*3+1]=rnd(0,22);sPos[i*3+2]=rnd(-35,35);sSp[i]=rnd(.6,1.2);}
const sGeo=new THREE.BufferGeometry();sGeo.setAttribute('position',new THREE.BufferAttribute(sPos,3));
const snow=new THREE.Points(sGeo,new THREE.PointsMaterial({size:.13,map:dotTex,transparent:true,depthWrite:false,color:0xffffff,opacity:.9}));scene.add(snow);

// ================= lanterns / trees / fence =================
const stoneMat=lam(0x8a857c);
function lantern(x,z,light){
 [[new THREE.BoxGeometry(.6,.25,.6),.125],[new THREE.CylinderGeometry(.13,.16,.9,8),.7],[new THREE.BoxGeometry(.5,.45,.5),1.37,lampMat],[new THREE.ConeGeometry(.55,.4,4),1.8]].forEach(([g,y,m])=>{const mesh=new THREE.Mesh(g,m||stoneMat);mesh.position.set(x,y,z);if(g.type==='ConeGeometry')mesh.rotation.y=Math.PI/4;scene.add(mesh);});
 if(light){const pl=new THREE.PointLight(0xffa860,1.5,15,2);pl.position.set(x,1.5,z);scene.add(pl);lanterns.push(pl);}
 circles.push({x,z,r:.5,lv:0});
}
// 석등·단풍·가로등 자리는 구역별로 zones.js에서 정함
const leafCols=[0xd9482b,0xe8742a,0xc23a2a,0xf0a030,0xb8352a];
const trunkMat=lam(0x4a3628);
function maple(x,z,s=1){const tr=new THREE.Mesh(new THREE.CylinderGeometry(.12*s,.18*s,2.2*s,7),trunkMat);tr.position.set(x,1.1*s,z);scene.add(tr);
 for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.8,1.2)*s,0),lam(leafCols[(Math.random()*leafCols.length)|0],{flatShading:true}));c.position.set(x+rnd(-.7,.7)*s,(2.3+rnd(0,.9))*s,z+rnd(-.7,.7)*s);scene.add(c);}
 circles.push({x,z,r:.45,lv:0});}
const dm=new THREE.Object3D();
const pines=new THREE.InstancedMesh(new THREE.ConeGeometry(2.2,8,7),lam(0x1d3326,{flatShading:true}),ZPINES);
for(let i=0;i<ZPINES;i++){let x,z;do{x=rnd(-118,124);z=rnd(-118,90);}while(!zoneTreeOk(x,z));const s=rnd(.8,1.6),w=s*rnd(.82,1.18),hh=s*rnd(.88,1.22);dm.position.set(x,4*hh,z);dm.rotation.set(rnd(-.045,.045),rnd(0,6.28),rnd(-.045,.045));dm.scale.set(w,hh,w);dm.updateMatrix();pines.setMatrixAt(i,dm.matrix);
 {const t=rnd(0,1),f=rnd(.78,1.08);pines.setColorAt(i,new THREE.Color(f*(.92+.2*t),f*(1.02-.1*t),f*(.82+.12*(1-t))));}}scene.add(pines);dm.rotation.set(0,0,0);
const mtMat=lam(0x2a344a,{flatShading:true}),MTOLD=[];
for(let i=0;i<11;i++){const a=i/11*Math.PI*2+rnd(-.2,.2),d=rnd(250,340),h=rnd(50,110);const m=new THREE.Mesh(new THREE.ConeGeometry(rnd(70,130),h,6),mtMat);m.position.set(Math.cos(a)*d,h/2-5,Math.sin(a)*d);scene.add(m);MTOLD.push(m);}
const fencePts=[];
// 2026-12-09 한옥 날개채(campus.js)가 서쪽·남쪽(서편)·동쪽(북편)을 둘러서, 울타리는 빈 남동 모서리에만 남김
// 2026-12-22 U자 기차 마을: 마당 남쪽·동쪽을 연못과 숲으로 텄음. 울타리는 동쪽 채가 떠난 자리(본채 옆)만
for(let u=24.2;u<=34;u+=.2)fencePts.push([u,28.2]);
const fence=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.06,2.6,6),lam(0x8c7c4c),fencePts.length);
fencePts.forEach((p,i)=>{dm.position.set(p[0],1.3+rnd(-.05,.05),p[1]);dm.scale.set(1,1,1);dm.updateMatrix();fence.setMatrixAt(i,dm.matrix);});scene.add(fence);

// ================= signs: 비상구 / 미끄럼 주의 =================
const exitTex=canvasTex(384,128,(g,w,h)=>{g.fillStyle='#14a04a';g.fillRect(0,0,w,h);g.strokeStyle='#e8fff0';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);
 g.fillStyle='#fff';g.fillRect(28,22,52,84);g.fillStyle='#14a04a';g.fillRect(36,30,36,68); // door
 g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.fillStyle='#fff';g.beginPath();g.arc(118,34,10,0,7);g.fill();
 g.beginPath();g.moveTo(112,48);g.lineTo(104,74);g.moveTo(104,74);g.lineTo(88,96);g.moveTo(104,74);g.lineTo(122,92);g.lineTo(130,108);g.moveTo(110,54);g.lineTo(92,60);g.moveTo(110,54);g.lineTo(132,64);g.stroke();
 g.font='bold 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('비상구',268,68);});
const exitMat=new THREE.MeshBasicMaterial({map:exitTex});
function exitSign(x,y,z,ry){const m=plane(.75,.25,exitMat,x,y,z,ry);return m;}
const slipTex=canvasTex(256,320,(g,w,h)=>{g.fillStyle='#ffd21f';g.fillRect(0,0,w,h);g.fillStyle='#1a1a1a';g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);
 g.beginPath();g.moveTo(w/2,26);g.lineTo(w-28,196);g.lineTo(28,196);g.closePath();g.lineWidth=12;g.strokeStyle='#1a1a1a';g.lineJoin='round';g.stroke();
 g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(118,96,9,0,7);g.fill();g.beginPath();g.moveTo(122,108);g.lineTo(140,140);g.lineTo(168,150);g.moveTo(140,140);g.lineTo(108,152);g.lineTo(96,170);g.moveTo(126,116);g.lineTo(100,124);g.stroke();
 g.beginPath();g.moveTo(80,178);g.lineTo(180,178);g.stroke();
 g.font='bold 46px sans-serif';g.textAlign='center';g.fillText('미끄럼 주의',w/2,262);g.font='bold 20px sans-serif';g.fillText('SLIPPERY',w/2,296);});
const slipMat=lam(0xffffff,{map:slipTex});
