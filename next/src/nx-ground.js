// ===== 노곤: 바닥 가장자리 디테일 (2026-12-30 다이앤 「돌바닥 반복·가장자리·탕 가장자리 너무 깨끗」) =====
// ① 돌바닥 가장자리(zones.js pave): 풀 포기·자갈  ② 바깥 탕 둘레: 이끼 얼룩·풀·떨어진 낙엽
// 전부 InstancedMesh 한 번씩(풀 1·자갈 1·이끼 1·낙엽 1 = 그리기 4번). 움직이지 않으므로 dyn 표시. 계산은 접속 때 한 번.
// 모양: 풀은 가는 뿔 5개를 한 포기로 합친 모형(바람에 살랑), 자갈은 납작한 20면체, 이끼는 납작한 원판, 낙엽은 작은 네모.
function nxMergeGeo(list){const P=[],N=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i]);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g;}
function nxTuftGeo(){const L=[],o=new THREE.Object3D();
 for(let k=0;k<5;k++){const g=new THREE.ConeGeometry(.045,.42+k%3*.08,3,1,true);g.translate(0,.21,0);const a=k/5*6.283+k*.7;o.position.set(Math.cos(a)*.05,0,Math.sin(a)*.05);o.rotation.set(Math.sin(a)*.38,a,-Math.cos(a)*.38);o.scale.set(1,1,1);o.updateMatrix();g.applyMatrix4(o.matrix);L.push(g);}
 return nxMergeGeo(L);}
function nxGroundDetail(opts){
 if(NX.old)return;
 const {edges,rims}=opts,T=[],S=[],M=[],LF=[];
 // ① 돌바닥 가장자리 점(바깥 고리) → 풀 포기와 자갈
 for(const g of edges){const P=g.attributes.position,N=72,cx=P.getX(0),cz=P.getZ(0);
  for(let i=0;i<N;i++){if(Math.random()<.5){const k=N+2+i,x=P.getX(k),z=P.getZ(k),dx=x-cx,dz=z-cz,l=Math.hypot(dx,dz)||1,o=rnd(-.9,.35);
    T.push([x+dx/l*o+rnd(-.25,.25),z+dz/l*o+rnd(-.25,.25),rnd(.7,1.35)]);
    if(Math.random()<.9){const o2=rnd(-.7,.5);for(let q=0;q<1;q++)S.push([x+dx/l*o2+rnd(-.5,.5),z+dz/l*o2+rnd(-.5,.5),rnd(.55,1.3)]);}}}}
 // ② 바깥 탕 둘레: 둘레 길이에 비례
 for(const p of rims){const circ=p.type==='circle'?2*Math.PI*p.r:2*(p.w+p.d),nT=Math.round(circ*1.1),nM=Math.round(circ*.85),nL=Math.round(circ*1.3);
  const at=(d)=>{if(p.type==='circle'){const a=rnd(0,6.283),r=p.r+d;return [p.x+Math.cos(a)*r,p.z+Math.sin(a)*r];}
   const u=rnd(0,circ),w=p.w,h=p.d;let x,z;
   if(u<w){x=-w/2+u;z=-h/2-d;}else if(u<w+h){x=w/2+d;z=-h/2+(u-w);}else if(u<2*w+h){x=w/2-(u-w-h);z=h/2+d;}else{x=-w/2-d;z=h/2-(u-2*w-h);}
   return [p.x+x,p.z+z];};
  for(let i=0;i<nT;i++){const [x,z]=at(rnd(.9,2.0));T.push([x,z,rnd(.6,1.1)]);}
  for(let i=0;i<nM;i++){const [x,z]=at(rnd(.2,1.7));M.push([x,z,rnd(.7,1.8)]);}
  for(let i=0;i<nL;i++){const [x,z]=at(rnd(.3,2.4));LF.push([x,z,rnd(.7,1.2)]);}}
 const dm=new THREE.Object3D(),mk=(geo,mat,list,set)=>{const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((a,i)=>{set(a,i,im);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});im.userData.dyn=1;im.frustumCulled=false;scene.add(im);return im;};
 const col=(im,i,r,g,b,v)=>{const f=1+rnd(-v,v);im.setColorAt(i,new THREE.Color(r*f,g*f*(1+rnd(-v,v)*.5),b*f));};
 // 풀 포기(바람에 살랑)
 const gm=new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide});
 gm.onBeforeCompile=s=>{s.uniforms.uT=shared.t;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{float h=max(position.y,0.);vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.9+ip.z*.7;transformed.x+=sin(uT*1.9+ph)*h*h*.22;transformed.z+=sin(uT*1.5+ph*1.3)*h*h*.16;}
#endif`);};
 mk(nxTuftGeo(),gm,T,(a,i,im)=>{dm.position.set(a[0],0,a[1]);dm.rotation.set(0,rnd(0,6.28),0);dm.scale.set(a[2],a[2]*rnd(.8,1.2),a[2]);col(im,i,.36,.52,.2,.28);});
 // 자갈
 mk(new THREE.IcosahedronGeometry(.1,0),lam(0xffffff,{flatShading:true}),S,(a,i,im)=>{dm.position.set(a[0],.025*a[2],a[1]);dm.rotation.set(rnd(0,3),rnd(0,6),rnd(0,3));dm.scale.set(a[2]*rnd(.8,1.5),a[2]*.55,a[2]*rnd(.8,1.3));const g=rnd(.42,.7);im.setColorAt(i,new THREE.Color(g,g*rnd(.94,1.02),g*rnd(.86,.98)));});
 // 이끼 얼룩(납작한 원판 — 바닥 위 1cm, 겹쳐 그려도 안 깜빡이게 polygonOffset)
 const mtex=canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.55,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h);});
 const mmat=lam(0xffffff,{map:mtex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 mk(new THREE.PlaneGeometry(1,1),mmat,M,(a,i,im)=>{dm.position.set(a[0],.012+(i%7)*.0007,a[1]);dm.rotation.set(-Math.PI/2,0,rnd(0,6.28));dm.scale.set(a[2]*rnd(.8,1.5),a[2]*rnd(.5,1),1);col(im,i,.12,.21,.06,.4);});
 // 낙엽(빨강·주황·노랑 — 단풍나무와 같은 색)
 const LC=[[.78,.22,.10],[.9,.45,.12],[.92,.68,.18],[.62,.18,.10],[.8,.55,.2]];
 mk(new THREE.PlaneGeometry(.2,.13),lam(0xffffff,{side:THREE.DoubleSide}),LF,(a,i,im)=>{dm.position.set(a[0],.02+(i%5)*.001,a[1]);dm.rotation.set(-Math.PI/2+rnd(-.12,.12),0,rnd(0,6.28));dm.scale.setScalar(a[2]);const c=LC[i%LC.length],f=1+rnd(-.15,.15);im.setColorAt(i,new THREE.Color(c[0]*f,c[1]*f,c[2]*f));});
 NX.loaded.push('ground-detail');
}

// 풀밭·자갈·모래 땅(zones.js)에 넓은 얼룩과 잔 알갱이(월드 좌표 잡음) — 한 가지 색으로 쭉 깔려 밋밋하던 것을 흐트림. 색만 바꾸므로 가벼움.
function nxZoneTone(m,k){if(NX.old)return;m.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 nzW;').replace('#include <project_vertex>','#include <project_vertex>\nnzW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 nzW;
float nzH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nzN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nzH(i),nzH(i+vec2(1.,0.)),f.x),mix(nzH(i+vec2(0.,1.)),nzH(i+vec2(1.,1.)),f.x),f.y);}`)
 .replace('#include <map_fragment>',`#include <map_fragment>
{float a=nzN(nzW.xz*.07),b=nzN(nzW.xz*.31+7.),c=nzN(nzW.xz*3.1);
 diffuseColor.rgb*=.80+.34*a+.16*(b-.5)+.14*(c-.5);
 ${k===1?'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.1,1.0,.78),smoothstep(.55,.8,b));':k===2?'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.85,.9,.8),smoothstep(.5,.8,a));':'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.9,.65),smoothstep(.5,.78,a));'}}`);};
 m.customProgramCacheKey=()=>'nzt'+k;m.needsUpdate=true;}
