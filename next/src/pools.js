// ================= pools =================
const pools=[
 {name:'노천탕',temp:'40℃',type:'circle',x:0,z:-7,r:7,desc:'하늘이 지붕인 큰 탕',deep:0x1f5c5e,shallow:0x5fa8a0,sp:-2.2},
 {name:'폭포탕',temp:'39℃',type:'circle',x:-17,z:-15,r:4.2,desc:'쏟아지는 물소리에 귀를 맡겨요',deep:0x1d4f63,shallow:0x6aa9bf,sp:.4},
 {name:'히노키탕',temp:'42℃',type:'rect',x:15,z:-8,w:6,d:6,desc:'편백 향이 은은한 뜨거운 탕',deep:0x5e4a2a,shallow:0xb09060,sp:0},
 {name:'탄산탕',temp:'37℃',type:'circle',x:13,z:9,r:3.5,desc:'톡톡 기포가 피부를 간질여요',deep:0x2b6670,shallow:0x8fd0d0,sp:.6},
 {name:'귤탕',temp:'39℃',type:'circle',x:21,z:-21,r:3.4,desc:'이벤트탕 · 노지감귤이 둥둥',deep:0xc8641a,shallow:0xffb04a,sp:-.9,juice:true},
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
nxLoad('rotenburo.glb',()=>{const p=pools[0],n=Math.round(p.r*5.5);for(let k=0;k<n;k++){const a=k/n*Math.PI*2,rr=p.r+rnd(.15,.45),s=rnd(.45,.85);rock(p.x+Math.cos(a)*rr,s*.25,p.z+Math.sin(a)*rr,s*1.1,s*.6,s);}});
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
 g.fillStyle='#b05a1a';g.font='bold 22px sans-serif';g.fillText('※ 까먹어도 돼요! 껍질은 옆 통에 · 다 떨어지면 농부가 와요',30,370);});
const js=new THREE.Group();const jsPost=new THREE.Mesh(new THREE.BoxGeometry(.12,1.2,.12),darkWood);jsPost.position.y=.6;js.add(jsPost);
const jsBoard=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),lam(0xffffff,{map:juiceSign,side:THREE.DoubleSide}));jsBoard.position.y=1.55;js.add(jsBoard);
js.position.set(16.6,0,-17);js.rotation.y=-Math.PI/4;scene.add(js);circles.push({x:16.6,z:-17,r:.3,lv:0});

// small waterfall (폭포탕)
const wf=pools[1];const wfPos=new THREE.Vector3(wf.x,1.8,wf.z-wf.r-.1);
[[-2.6,1.1,-1.6,1.9,1.6,1.4],[2.6,1.1,-1.6,1.9,1.6,1.4],[-1.6,3.1,-2.3,1.8,1.5,1.4],[1.6,3.1,-2.3,1.8,1.5,1.4],[0,1.6,-3.2,2.4,2.4,1.6],[0,4.4,-2.6,2.2,1,1.5],[-3.8,.8,-.2,1.2,1,1.2],[3.8,.8,-.2,1.2,1,1.2]].forEach(r=>rock(wf.x+r[0],r[1],wfPos.z+r[2],r[3],r[4],r[5]));
circles.push({x:wf.x,z:wfPos.z-2.2,r:3.4,lv:0});
plane(2,3.8,wfMat,wfPos.x,1.95,wfPos.z+.15);

// ================= big outdoor waterfall =================
const BIG=new THREE.Vector3(6,0,-76);
const cliffMat=lam(0x6a625b,{flatShading:true});
for(let i=-6;i<=6;i++){if(Math.abs(i)<=1)continue;rock(BIG.x+i*4.2,rnd(5,8),-83+rnd(-1.5,1.5),rnd(3.5,5),rnd(7,10),rnd(4,5.5),cliffMat);}
rock(BIG.x,8,-87,6,10,4,cliffMat);
solid(BIG.x-32,BIG.x+32,0,18,-96,-84,cliffMat);for(let i=-7;i<=7;i++)rock(BIG.x+i*4.4,rnd(3,13),-84.5,rnd(2.5,3.5),rnd(3,5),2,cliffMat);
rock(BIG.x-4.5,17.5,-82,3.5,2.2,3.5,cliffMat);rock(BIG.x+4.5,17.5,-82,3.5,2.2,3.5,cliffMat);
for(let i=-5;i<=5;i++)rock(BIG.x+i*5,17+rnd(-1,2),-85,rnd(4,6),rnd(2.5,4),rnd(4,6),cliffMat);
plane(5.5,18.5,wfMat,BIG.x,9.2,-78.2);
const bigPool=new THREE.Mesh(new THREE.CircleGeometry(10,48),waterMat(0x1b4a5a,0x6aa9bf,0));bigPool.rotation.x=-Math.PI/2;bigPool.position.set(BIG.x,.02,-70);scene.add(bigPool);
for(let k=0;k<26;k++){const a=k/26*Math.PI*2,s=rnd(1,2);rock(BIG.x+Math.cos(a)*10.5,s*.3,-70+Math.sin(a)*10.5,s*1.4,s*.7,s);}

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
[[-8,3,1],[8,2,1],[-10,-13,1],[8,-17,1],[6,15,0],[-3,19,0],[9,22,0],[22,-2,0],[-24,-6,0]].forEach(a=>lantern(a[0],a[1],a[2]));
const leafCols=[0xd9482b,0xe8742a,0xc23a2a,0xf0a030,0xb8352a];
const trunkMat=lam(0x4a3628);
function maple(x,z,s=1){const tr=new THREE.Mesh(new THREE.CylinderGeometry(.12*s,.18*s,2.2*s,7),trunkMat);tr.position.set(x,1.1*s,z);scene.add(tr);
 for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.8,1.2)*s,0),lam(leafCols[(Math.random()*leafCols.length)|0],{flatShading:true}));c.position.set(x+rnd(-.7,.7)*s,(2.3+rnd(0,.9))*s,z+rnd(-.7,.7)*s);scene.add(c);}
 circles.push({x,z,r:.45,lv:0});}
[[-27,-27,1.2],[27,-29,1.1],[-28,4,1],[29,15,1.2],[-26,22,1],[28,-12,.9],[-4,-26,1.1],[-28,-16,.9],[19,25,.9]].forEach(a=>maple(a[0],a[1],a[2]));
const dm=new THREE.Object3D();
const pines=new THREE.InstancedMesh(new THREE.ConeGeometry(2.2,8,7),lam(0x1d3326,{flatShading:true}),170);
for(let i=0;i<170;i++){let x,z;do{x=rnd(-90,90);z=rnd(-90,90);}while(Math.max(Math.abs(x),Math.abs(z))<38||(Math.abs(x-BIG.x)<24&&z<-38&&z>-95)||(Math.abs(x)<36&&z>26&&z<90));const s=rnd(.8,1.6);dm.position.set(x,4*s,z);dm.scale.set(s,s,s);dm.updateMatrix();pines.setMatrixAt(i,dm.matrix);}scene.add(pines);
const mtMat=lam(0x2a344a,{flatShading:true});
for(let i=0;i<11;i++){const a=i/11*Math.PI*2+rnd(-.2,.2),d=rnd(250,340),h=rnd(50,110);const m=new THREE.Mesh(new THREE.ConeGeometry(rnd(70,130),h,6),mtMat);m.position.set(Math.cos(a)*d,h/2-5,Math.sin(a)*d);scene.add(m);}
const fencePts=[];
for(let u=-34;u<=34;u+=.2)fencePts.push([u,-34]);
for(let u=-34;u<=28;u+=.2){fencePts.push([-34,u]);fencePts.push([34,u]);}
for(let u=24.4;u<=34;u+=.2){fencePts.push([u,28]);fencePts.push([-u,28]);}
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

