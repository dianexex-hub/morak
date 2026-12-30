// ===== 노곤: Blender 모형 =====
// ?v4 를 붙이면 예전(코드) 모습으로 비교. 불러오기에 실패하면 예전 모습으로 돌아감.
const NX={old:/[?&]v4\b/.test(location.search)||!THREE.GLTFLoader,loaded:[]};
function nxLoad(file,onFail,xf){
 if(NX.old)return;
 new THREE.GLTFLoader().load('assets/'+file,gl=>{
  const g=new THREE.Group();g.name='nx:'+file;const aniso=renderer.capabilities.getMaxAnisotropy();
  gl.scene.traverse(o=>{if(!o.isMesh)return;const map=o.material.map;
   if(map){map.anisotropy=Math.min(8,aniso);map.encoding=THREE.sRGBEncoding;}
   o.material=new THREE.MeshLambertMaterial({map,color:0xffffff});});
  g.add(gl.scene);xf&&xf(g);scene.add(g);NX.loaded.push(file);
 },undefined,e=>{console.warn('NEXT 모형 불러오기 실패',file,e);onFail&&onFail();});
}

// ---- 돌바닥 입체감 (2026-12-22, 다이앤: 바닥 돌을 더 3d로) ----
// floor_n.png(RG 법선, B 높이. next/tools/floor_h.py)로 픽셀마다 시선을 따라 줄눈 속으로 파고들어(시차) 돌이 실제로 솟아 보이게 하고, 해·달과 가까운 불빛 8개에 따라 돌 옆면 명암과 그림자를 냄.
// 도형은 그대로 평면이라 발·레일·돗자리와 겹치지 않음. 카메라에서 9~20m 사이에 서서히 꺼지고, 해상도를 낮춰도 느린 기기에선 끔(q=0).
const NXR={h:{value:null},q:{value:0},sun:{value:new THREE.Vector4(0,1,0,0)},L:{value:[...Array(8)].map(()=>new THREE.Vector4(0,-500,0,0))},slow:0};
function nxReliefFrame(){if(!NXR.h.value)return;const S=NXR.sun.value,d=sun.position.clone().sub(sun.target.position).normalize();S.set(d.x,Math.max(.22,d.y),d.z,sun.intensity/(sun.intensity+hemi.intensity));
 LMG.real.forEach((l,i)=>NXR.L.value[i].set(l.position.x,l.position.y,l.position.z,l.intensity));
 if(started&&PERF.pr<=PERF.minPr+.01&&PERF.fps<26)NXR.slow+=1/60;NXR.q.value=NXR.slow>6?0:1;}
// ---- 돌바닥 반복 깨기 (2026-12-30 다이앤 「돌바닥 반복」): 같은 8m 판석이 줄지어 보이던 것을, 넓은 얼룩(약 18m)마다 돌 크기·방향을 달리해 섞음 ----
// nbPick: 월드 위치로 세 가지(그대로 / 큰 돌 37°회전 / 작은 돌 뒤집기) 중 하나를 골라 uv 변환(M=회전×크기, R=회전만, O=이동)을 돌려줌.
// 법선·높이·그림자 계산도 같은 변환을 쓰므로 입체감이 어긋나지 않음. nbTone: 줄눈에 이끼가 끼고 넓은 얼룩이 지게 색만 살짝 바꿈(계산 가벼움).
const NB_GLSL=`
float nbH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nbN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nbH(i),nbH(i+vec2(1.,0.)),f.x),mix(nbH(i+vec2(0.,1.)),nbH(i+vec2(1.,1.)),f.x),f.y);}
mat2 transpose2(mat2 m){return mat2(m[0][0],m[1][0],m[0][1],m[1][1]);}
void nbPick(vec2 w,out mat2 M,out mat2 R,out vec2 O){
 vec2 wp=w+vec2(14.,6.)*(vec2(nbN(w*.19),nbN(w*.19+9.))-.5)+4.*(vec2(nbN(w*.6),nbN(w*.6+5.))-.5);
 float r=.62*nbN(wp*.055+vec2(3.1,7.7))+.38*nbN(mat2(.8,.6,-.6,.8)*wp*.11+vec2(1.7,4.1));
 if(r<.38){R=mat2(1.,0.,0.,1.);M=R;O=vec2(0.);}
 else if(r<.66){R=mat2(.8,.6,-.6,.8);M=R*.84;O=vec2(.37,.11);}
 else{R=mat2(-.6,.8,.8,.6);M=R*1.22;O=vec2(.62,.29);}}
void nbTone(inout vec3 c,vec3 t,vec2 w){float l=dot(t,vec3(.3,.59,.11));float cr=1.-smoothstep(.2,.31,l);
 float mo=nbN(w*.42)*nbN(w*.09+4.);
 c=mix(c,vec3(.17,.30,.09)*(.75+.5*nbN(w*5.)),cr*smoothstep(.1,.45,mo)*.8);
 c*=.86+.28*nbN(w*.11+11.);}
`;
// sv: 그림 v축이 z의 어느 쪽인지(바닥 -1, 구역 돌바닥 +1). map_fragment 자리에 넣음 → nrN(법선)·nrK(세기)를 뒤에서 씀
function nxReliefGlsl(s,sv){Object.assign(s.uniforms,{nrH:NXR.h,nrQ:NXR.q,nrSun:NXR.sun,nrL:NXR.L});const n=coarse?6:12;
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D nrH;uniform float nrQ;uniform vec4 nrSun,nrL[8];'+NB_GLSL)
 .replace('#include <map_fragment>',`vec3 nrV=cameraPosition-nxW;float nrD=length(nrV);nrV/=nrD;float nrK=nrQ*(1.-smoothstep(9.,20.,nrD));mat2 nbM,nbR;vec2 nbO;nbPick(nxW.xz,nbM,nbR,nbO);vec2 nbUv=nbM*vUv+nbO;vec2 nrU=nbUv;vec3 nrN=vec3(0.,1.,0.);float nrHt=1.;
if(nrK>.01){vec2 st=nbM*(nrV.xz*vec2(1.,${sv}.)/max(nrV.y,.28)*(.075/8.)*nrK);float d=0.,k=1./${n}.;
 for(int i=0;i<${n};i++){float h=1.-texture2D(nrH,nbUv-st*d).b;d+=k*step(d,h);}
 float a=d-k;for(int i=0;i<3;i++){float m=(a+d)*.5,h=1.-texture2D(nrH,nbUv-st*m).b;if(m<h)a=m;else d=m;}
 nrU=nbUv-st*max(d,0.);}
vec4 nrT=texture2D(map,nrU);diffuseColor.rgb*=nrT.rgb;nbTone(diffuseColor.rgb,nrT.rgb,nxW.xz);
if(nrK>.01){vec4 t=texture2D(nrH,nrU);nrHt=t.b;vec2 g=(transpose2(nbR)*(t.rg*2.-1.))*vec2(1.,${sv}.);nrN=normalize(vec3(g.x*1.25,t.r*0.+sqrt(max(.05,1.-dot(g,g))),g.y*1.25));
 float sh=1.;vec2 sd=nbM*(nrSun.xz*vec2(1.,${sv}.)/nrSun.y*(.075/8.));
 for(int i=1;i<4;i++){float q=float(i)*.16;sh=min(sh,1.-smoothstep(.0,.16,texture2D(nrH,nrU+sd*q).b-(t.b+q)));}
 float su=clamp(dot(nrN,normalize(nrSun.xyz))/normalize(nrSun.xyz).y,0.,1.9)*mix(.35,1.,sh);
 float lit=mix(.55+.45*nrN.y,su,nrSun.w*.8)*mix(.38,1.06,smoothstep(.02,.62,t.b));
 diffuseColor.rgb*=mix(1.,lit,nrK);}`)
 .replace('#include <fog_fragment>',`if(nrK>.01){vec3 g=vec3(0.);for(int i=0;i<8;i++){vec3 L=nrL[i].xyz-nxW;float dd=dot(L,L);if(dd<90.){L/=sqrt(dd);g+=vec3(1.,.70,.42)*nrL[i].w*(dot(nrN,L)-L.y)/(1.+dd*.10);}}
 gl_FragColor.rgb=max(gl_FragColor.rgb+diffuseColor.rgb*g*nrK*1.5,gl_FragColor.rgb*.35);}
#include <fog_fragment>`);}

// 바닥: Blender로 구운 자연석 판석(assets/floor.jpg, 한 장 8m, floor.py) + 탕 주변 1~2m 젖은 가장자리
// 젖은 곳: 어둡게 + 하늘빛 반사(비스듬히 볼수록) + 석등 빛 반짝임. 조명은 예전처럼 정점(Lambert)이라 가벼움.
function nxFloor(){
 if(NX.old)return;
 new THREE.TextureLoader().load('assets/floor.jpg',t=>{
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(GROUND_W/8,GROUND_D/8);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const m=new THREE.MeshLambertMaterial({map:t,color:0xffffff}),LN=[];
  new THREE.TextureLoader().load('assets/floor_n.png',h=>{h.wrapS=h.wrapT=THREE.RepeatWrapping;h.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());NXR.h.value=h;});
  m.onBeforeCompile=s=>{
   nxReliefGlsl(s,-1);
   const P=pools.map(p=>new THREE.Vector4(p.x,p.z,p.type==='circle'?p.r:p.w/2,p.type==='circle'?-1:p.d/2));
   LN.length=0;lanterns.forEach(l=>LN.push(new THREE.Vector4(l.position.x,l.position.y,l.position.z,0)));
   s.uniforms.nxPools={value:P};s.uniforms.nxLan={value:LN};s.uniforms.nxSky=skyc;
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 nxW;')
    .replace('#include <project_vertex>','#include <project_vertex>\nnxW=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 nxW;uniform vec4 nxPools[${P.length}];uniform vec4 nxLan[${LN.length}];uniform vec3 nxSky;
float nxWet(){float d=1e3;for(int i=0;i<${P.length};i++){vec4 p=nxPools[i];vec2 q=nxW.xz-p.xy;
 d=min(d,p.w<0.?length(q)-p.z:max(abs(q.x)-p.z,abs(q.y)-p.w));}
 d+=.28*sin(nxW.x*1.7+nxW.z*.9)+.2*sin(nxW.z*2.3-nxW.x*1.1);return 1.-smoothstep(1.,2.4,d);}`)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat nxw=nxWet();diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.41,.40),nxw);')
    .replace('#include <envmap_fragment>',`#include <envmap_fragment>
if(nxw>.01){vec3 V=normalize(cameraPosition-nxW);float fr=pow(1.-max(V.y,0.),3.);
 outgoingLight=mix(outgoingLight,nxSky,fr*nxw*.7);
 vec3 n=normalize(vec3(.06*sin(nxW.x*9.+nxW.z*4.),1.,.06*sin(nxW.z*8.-nxW.x*5.))+vec3(nrN.x,0.,nrN.z)*.35*nrK);vec3 g=vec3(0.);
 for(int i=0;i<${LN.length};i++){vec3 L=nxLan[i].xyz-nxW;float dd=dot(L,L);vec3 H=normalize(normalize(L)+V);
  g+=pow(max(dot(n,H),0.),32.)*nxLan[i].w/(1.+dd*.06);}
 outgoingLight+=g*vec3(1.,.66,.38)*nxw*1.1;}`);
  };
  ground.material=m;
  ground.onBeforeRender=()=>{for(let i=0;i<LN.length;i++)LN[i].w=lanterns[i].intensity;};
  NX.loaded.push('floor.jpg');
 },undefined,e=>console.warn('NEXT 바닥 불러오기 실패',e));
}
nxFloor();

// 물(노천탕): Blender 바다 모디파이어로 만든 잔물결(water_n.png)·빛 무늬(water_c.png, 굴절 계산), water.py
// 비스듬히 볼수록 하늘(위·지평선 색)이 비침 + 해/달·석등 반짝임 + 얕은 곳 바닥 빛 무늬 + 걷거나 앉으면 퍼지는 물결.
const NXW={rip:[...Array(8)].map(()=>new THREE.Vector4(0,0,-99,0)),ri:0,act:new Map()};
function nxRip(x,z,a,P){P=P||pools[0];if(!P.rip)return;const r=P.rip[P.ri++%8];r.set(x,z,shared.t.value,a);}
function nxWater(){
 if(NX.old)return;const TL=new THREE.TextureLoader();let n=0,nT,cT,fT;
 const go=()=>{if(++n<3)return;
  [nT,cT,fT].forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;});
  // 2026-12-09: 큰 노천탕 하나 → 모든 탕(바깥·실내·옥상). 탕마다 물결(rip)·실내 여부(ind)만 다르고 셰이더는 같음
  const LN=lanterns.map(l=>new THREE.Vector4(l.position.x,l.position.y,l.position.z,0));
  const sunD={value:new THREE.Vector3()},sunC={value:new THREE.Color()},WS=[];
  scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.uniforms&&o.material.uniforms.deep&&o.material.uniforms.shape)WS.push(o);});
  const FS=`
uniform float t,lite,shp,ind;uniform vec3 deep,shallow,skyH,skyT,sunD,sunC;uniform sampler2D nT,cT,fT;uniform vec4 rip[8];uniform vec4 lan[${LN.length}];
varying vec2 vUv;varying vec3 vW;
vec2 nr(vec2 q){return texture2D(nT,q).xy*2.-1.;}
void main(){vec2 p=vW.xz;
 vec2 g=nr(p/4.+t*vec2(.013,.008))*.6+nr(mat2(.6,.8,-.8,.6)*p/2.6-t*vec2(.010,-.017))*.5;
 for(int i=0;i<8;i++){vec4 r=rip[i];float age=t-r.z;if(age<0.||age>4.5)continue;vec2 d=p-r.xy;float l=length(d)+1e-3,R=.25+age*1.15;
  g+=d/l*sin((l-R)*11.)*exp(-age*.8)*exp(-(l-R)*(l-R)*3.)*r.w*2.8;}
 vec3 N=normalize(vec3(-g.x*.22,1.,-g.y*.22)),V=normalize(cameraPosition-vW),Rf=reflect(-V,N);
 float F=(clamp(.05+.95*pow(1.-max(dot(N,V),0.),5.),0.,1.)*.85+.1)*(1.-ind*.65);
 vec3 refl=mix(skyH,skyT,smoothstep(0.,.6,Rf.y))*(1.-ind*.5)+sunC*pow(max(dot(Rf,sunD),0.),260.)*4.*(1.-ind);
 vec3 lg=vec3(0.);for(int i=0;i<${LN.length};i++){vec3 L=lan[i].xyz-vW;lg+=pow(max(dot(Rf,normalize(L)),0.),90.)*lan[i].w/(1.+dot(L,L)*.02);}
 refl*=.45+.55*mix(lite,.8,ind);refl+=lg*vec3(1.,.64,.34)*1.6*(1.-ind);
 vec2 c2=abs(vUv-.5)*2.;float e=shp>.5?max(c2.x,c2.y):length(vUv-.5)*2.;
 float lt=mix(lite,.85,ind);
 vec3 body=mix(deep,shallow,smoothstep(.3,1.,e)*.65+.12)*(.45+.6*lt);
 vec2 cq=p/2.3+g*.06;float c=min(texture2D(cT,cq+t*vec2(.021,.012)).r,texture2D(cT,cq*1.27-t*vec2(.015,-.02)+.37).r);
 body+=vec3(1.,.97,.86)*c*(.25+.75*smoothstep(.2,1.,e))*.9*lt;
 // 2026-12-30 물 질감: 가장자리 얕은 곳에 바닥 돌이 물결에 일렁이며 비침 + 돌 테두리 따라 거품 띠
 vec3 bt=texture2D(fT,p/3.4+g*.035).rgb;float sh=1.-smoothstep(.15,.92,e);
 body=mix(body,bt*mix(deep,vec3(1.),.5)*(.5+.6*lt)+vec3(.02,.07,.07),(.3+sh*.7)*.85*(1.-ind*.3));
 float nz=texture2D(cT,p*1.7+vec2(t*.03,-t*.02)).r;
 float fo=smoothstep(.78,.96,e+(nz-.5)*.09)*(.45+.55*nz);body=mix(body,vec3(.92,.96,.95)*(.45+.55*lt),fo*.7);
 gl_FragColor=vec4(mix(body,refl,F*(1.-sh*.45)),1.);}`;
  pools.concat(ZP.pond).forEach(P=>{const w=WS.find(o=>Math.abs(o.position.x-P.x)<.01&&Math.abs(o.position.z-P.z)<.01);
   if(!w)return console.warn('NEXT 물: 수면 못 찾음',P.name);
   const u=w.material.uniforms,ind=(typeof INP!=='undefined'&&INP.includes(P))||P.name.startsWith('대욕장')?1:0;
   P.rip=[...Array(8)].map(()=>new THREE.Vector4(0,0,-99,0));P.ri=0;P.act=new Map();
   w.material=new THREE.ShaderMaterial({uniforms:{t:shared.t,lite:shared.lite,deep:u.deep,shallow:u.shallow,shp:{value:u.shape.value},ind:{value:ind},skyH:skyU.hor,skyT:skyU.top,sunD,sunC,
    nT:{value:nT},cT:{value:cT},fT:{value:fT},rip:{value:P.rip},lan:{value:LN}},vertexShader:waterVS,fragmentShader:FS});
   w.onBeforeRender=()=>{upd();nxRipFrame(P);};});
  let last=-1;const upd=()=>{if(last===shared.t.value)return;last=shared.t.value;for(let i=0;i<LN.length;i++)LN[i].w=lanterns[i].intensity;
   sunD.value.copy(sun.position).sub(sun.target.position).normalize();sunC.value.copy(sun.color).multiplyScalar(sun.intensity);};
  NXW.rip=pools[0].rip||NXW.rip;NX.loaded.push('water');};
 nT=TL.load('assets/water_n.png',go);cT=TL.load('assets/water_c.png',go);fT=TL.load('assets/floor.jpg',go);
}
// 물결 만들기: 나·온라인 손님이 탕 안에서 걸으면 0.35초마다, 들어오는 순간 크게, 가만히 앉아 있으면 3초마다 작게
function nxRipFrame(P){if(P._rf===shared.t.value)return;P._rf=shared.t.value;const T=shared.t.value,L=[[me,pos.x,pos.y,pos.z]],FY=(P.lv||0)===2?RY:INP.includes(P)?CAMPUS.FY:0;NET.peers.forEach(p=>L.push([p,p.px,p.py,p.pz]));
 for(const [k,x,y,z] of L){let s=P.act.get(k);const inn=y-FY<.4&&y-FY>-.5&&inPool(P,x,z,.1);
  if(!s){s={x,z,t:T,in:inn,last:T};P.act.set(k,s);continue;}
  const dt=Math.max(1e-3,T-s.t),sp=Math.hypot(x-s.x,z-s.z)/dt;
  if(inn&&!s.in){nxRip(x,z,1.4,P);s.last=T;}
  else if(inn&&sp>.4&&T-s.last>.35){nxRip(x,z,.8,P);s.last=T;}
  else if(inn&&T-s.last>3){nxRip(x,z,.3,P);s.last=T;}
  s.x=x;s.z=z;s.t=T;s.in=inn;}}
nxWater();

// 나무·석등: Blender 모형 nature.glb(nature.py) — 단풍나무·뒷산 소나무·석등을 종류마다 InstancedMesh 하나로(그리기 1번씩).
// 예전 maple()/lantern()을 바꿔 끼워 자리만 모아 두고(불빛·충돌은 그대로), 모형이 오면 한꺼번에 세움. 실패하면 예전 모양.
const NXN={maple:[],lant:[]},NX_LANT_Y=.74; // 석등 불빛 높이 = nature.py LANT_FIRE (12-06 눈 구경 석등)
if(!NX.old){
 const oldMaple=maple,oldLantern=lantern;
 maple=(x,z,s=1)=>{NXN.maple.push([x,z,s]);circles.push({x,z,r:.45,lv:0});};
 lantern=(x,z,light)=>{NXN.lant.push([x,z]);
  if(light){const pl=new THREE.PointLight(0xffa860,1.5,15,2);pl.position.set(x,NX_LANT_Y,z);scene.add(pl);lanterns.push(pl);}
  circles.push({x,z,r:.5,lv:0});};
 const back=()=>{NXN.maple.forEach(a=>{const n=circles.length;oldMaple(...a);circles.length=n;});
  NXN.lant.forEach(([x,z])=>{const n=circles.length;oldLantern(x,z,0);circles.length=n;});};
 new THREE.GLTFLoader().load('assets/nature.glb',gl=>{
  const get=n=>gl.scene.getObjectByName(n),aniso=renderer.capabilities.getMaxAnisotropy();
  const src=get("maple"),map=src.material.map;map.anisotropy=Math.min(8,aniso);map.encoding=THREE.LinearEncoding;map.needsUpdate=true; // 바닥처럼 색을 그대로(GLTFLoader가 sRGB로 바꿔 둔 걸 되돌림) — 석등이 너무 어두워져서
  const mat=new THREE.MeshLambertMaterial({map});
  // 바람: 높이 제곱만큼 살랑 (나무마다 박자 다르게)
  const sway=new THREE.MeshLambertMaterial({map});
  sway.onBeforeCompile=s=>{s.uniforms.uT=shared.t;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{float h=max(position.y-1.2,0.);vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.37+ip.z*.23;
 transformed.x+=(sin(uT*1.1+ph)+.4*sin(uT*2.7+ph*2.))*h*h*.006;transformed.z+=sin(uT*.9+ph*1.3)*h*h*.004;}
#endif`);};
  // 인스턴스 색(setColorAt)이 있는 메시와 없는 메시가 재질을 같이 쓰면 three r128이 오류를 냄 → 색 있는 쪽(단풍·소나무)은 복사본 재질
  const swayC=new THREE.MeshLambertMaterial({map});swayC.onBeforeCompile=sway.onBeforeCompile;
  const dm=new THREE.Object3D(),geo=n=>{const o=get(n);o.updateMatrixWorld(true);return o.geometry.clone().applyMatrix4(o.matrixWorld);};
  const inst=(g,m,list,set)=>{const im=new THREE.InstancedMesh(g,m,list.length);list.forEach((a,i)=>{set(a,i);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});
   im.userData.dyn=1;scene.add(im);return im;};
  // 단풍: 나무마다 잎 색을 조금씩(빨강·주황·노랑)
  const LC=[0xffffff,0xffd2c0,0xfff0c8,0xffe0e0,0xfff8e0];
  const mm=inst(geo('maple'),swayC,NXN.maple,([x,z,s],i)=>{dm.position.set(x,0,z);dm.rotation.set(0,(x*7.1+z*3.3)%6.28,0);dm.scale.setScalar(s);});
  NXN.maple.forEach((a,i)=>mm.setColorAt(i,new THREE.Color(LC[i%LC.length])));
  inst(geo('lantern'),mat,NXN.lant,([x,z])=>{dm.position.set(x,0,z);dm.rotation.set(0,(x*3.1+z*1.7)%6.28,0);dm.scale.setScalar(1);});
  inst(geo('lantern_glow'),lampMat,NXN.lant,([x,z])=>{dm.position.set(x,0,z);dm.rotation.set(0,(x*3.1+z*1.7)%6.28,0);dm.scale.setScalar(1);});
  // 뒷산 소나무: 예전 원뿔(가운데가 원점, 높이 8)을 그대로 두고 모양·재질만 바꿈 → 바닥을 -4로
  const pg=geo('pine');pg.translate(0,-4,0);pines.geometry.dispose();pines.geometry=pg;pines.material=swayC;
  // 숲 큰 소나무(17그루): 구역 안 소나무는 디테일 높은 pine_hi로, 대나무는 포기(한 덩이)로 — 예전 원뿔·막대는 숨김
  if(typeof NXFOREST!=='undefined'&&NXFOREST.T){
   const ph=inst(geo('pine_hi'),swayC,NXFOREST.T,([x,z,s],i)=>{const h=((i*37)%11)/11,w2=.9+((i*53)%9)/45;dm.position.set(x,0,z);dm.rotation.set(Math.sin(i*1.7)*.035,(x*5.3+z*2.1)%6.28,Math.cos(i*2.3)*.035);dm.scale.set(s*1.05*w2,s*1.05*(.92+h*.2),s*1.05*w2);});
   NXFOREST.T.forEach((a,i)=>{const t=((i*29)%7)/7,f=.84+((i*17)%5)/22;ph.setColorAt(i,new THREE.Color(f*(.94+.14*t),f*(1.02-.06*t),f*(.86+.1*(1-t))));});
   NXFOREST.treeOld.forEach(m=>m.visible=false);
   const cl=NXFOREST.bam.filter((_,i)=>i%7===0);
   inst(geo('bamboo'),sway,cl,([x,z],i)=>{dm.position.set(x,0,z);dm.rotation.set(0,(x*4.7+z*1.9)%6.28,0);dm.scale.setScalar(.85+((i*37)%10)/40);});
   NXFOREST.bamOld.forEach(m=>m.visible=false);
  }
  // 화분 식물(로비·엘리베이터 앞)과 한옥 마당 덤불: 예전 상자·공 모양은 숨기고 Blender 모형으로
  if(typeof NXPLANTS!=='undefined'&&NXPLANTS.length){
   inst(geo('plant'),sway,NXPLANTS,([x,z,y],i)=>{dm.position.set(x,y,z);dm.rotation.set(0,(x*6.1+z*2.7)%6.28,0);dm.scale.setScalar(1.05);});
   NXPLANTS.forEach(a=>a[3].forEach(m=>m.visible=false));
  }
  if(typeof NXBUSH!=='undefined'&&NXBUSH.length){
   inst(geo('bush'),mat,NXBUSH,([x,y,z],i)=>{dm.position.set(x,y,z);dm.rotation.set(0,Math.PI/2+i*.5,0);dm.scale.set(1.0,1.0,1.0);});
   NXBUSH.forEach(a=>a[3].visible=false);
  }
  NX.loaded.push('nature.glb');
 },undefined,e=>{console.warn('NEXT 나무·석등 불러오기 실패',e);back();});
}
