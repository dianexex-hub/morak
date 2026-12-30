// ===== 🪨 까슬한 질감 + 빛 얼룩 (2026-12-30, 다이앤: 빛의 질감·까슬까슬한 느낌) =====
// 그림 파일 없이 셰이더에서 월드 좌표로 그림: ① 벽·바닥·나무·돌 모든 재질(램버트)에 고운 알갱이+잔 구멍을 입혀 만지면 까슬할 듯한 표면 ② 낮엔 땅 위로 구름 그림자가 천천히 흐름(밖에서만)
// ③ 로비 낮 햇살 무늬(유리 멀리언 그림자) + 햇살 속 먼지 ④ 수건·천은 올이 보이는 짜임(재질에 defines.GRAIN_WEAVE).
// 가볍게: 그리기 추가 0~2번, 카메라에서 8~38m 사이에 서서히 꺼짐(멀리선 비용·번쩍임 없음). 아바타(skinning)·전동차(userData.nograin→defines.GRAIN_OFF)는 제외. 주소에 &nograin 을 붙이면 끔(비교용).
const GR_ON=!NX.old&&renderer.capabilities.isWebGL2&&!/nograin/.test(location.search+location.hash);
const GR={uGrain:{value:GR_ON?1:0},uT:shared.t,uNight:skyU.night};
if(GR_ON){
 const L=THREE.ShaderLib.lambert;
 Object.assign(L.uniforms,{uGrain:{value:1},uT:{value:0},uNight:{value:0},uSun:{value:new THREE.Vector4(.4,1,.3,.5)}});
 L.vertexShader=L.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGW;varying float vGK;')
  .replace('#include <project_vertex>','#include <project_vertex>\nvGW=(mvPosition.xyz-viewMatrix[3].xyz)*mat3(viewMatrix);vGK=1.;\n#ifdef USE_SKINNING\nvGK=0.;\n#endif\n#ifdef GRAIN_OFF\nvGK=0.;\n#endif\n');
 L.fragmentShader=L.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vGW;varying float vGK;uniform float uGrain,uT,uNight;uniform vec4 uSun;
float kH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float kN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kH(i),kH(i+vec2(1,0)),f.x),mix(kH(i+vec2(0,1)),kH(i+vec2(1,1)),f.x),f.y);}
float kG(vec2 q){return kN(q*80.)*.45+kN(q*27.)*.33+kN(q*8.)*.22;}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 {float gd=distance(vGW,cameraPosition),gA=(1.-smoothstep(8.,38.,gd))*vGK*uGrain;
  vec3 gN=normalize(cross(dFdx(vGW),dFdy(vGW))),ga=abs(gN);
  if(gA>.004){
   vec2 q=ga.y>.6?vGW.xz:(ga.x>ga.z?vGW.zy:vGW.xy);
   float g=kG(q);vec2 ls=ga.y>.6?uSun.xz:(ga.x>ga.z?uSun.zy:uSun.xy);ls=normalize(ls+vec2(1e-4));float bm=g-kG(q+ls*.007);
   float pore=step(.90,kH(floor(q*52.)));
   float k=1.+.42*(g-.5)+.9*bm-.16*pore;
   #ifdef GRAIN_WEAVE
    vec2 w=q*210.;float th=.5+.5*sin(w.x*3.14159)*sin(w.y*3.14159);k=1.+.30*(th-.5)+.12*(kN(q*60.)-.5);
   #endif
   diffuseColor.rgb*=mix(1.,k,gA);
  }
  // 낮 구름 그림자: 밖의 위를 보는 면에만, 아주 느리게 흐름
  bool gIn=abs(vGW.x)<24.4&&vGW.z>27.6&&vGW.z<76.4&&vGW.y<8.1;
  if(!gIn&&ga.y>.6&&uNight<.9){
   float cl=kN(vGW.xz*.035+vec2(uT*.35,uT*.17))*.6+kN(vGW.xz*.11-vec2(uT*.2,0.))*.4;
   diffuseColor.rgb*=1.-.15*(1.-uNight)*smoothstep(.50,.72,cl)*(1.-smoothstep(45.,110.,gd));
  }
 }`);
 // 모든 램버트 재질이 같은 시계·밤 값을 따르게(재질마다 복사본이 생기는 걸 공유 값으로 바꿈)
 const _o=THREE.MeshLambertMaterial.prototype.onBeforeCompile;
 THREE.MeshLambertMaterial.prototype.onBeforeCompile=function(s,r){s.uniforms.uSun=NXR.sun;s.uniforms.uT=GR.uT;s.uniforms.uNight=GR.uNight;s.uniforms.uGrain=GR.uGrain;if(_o)_o.apply(this,arguments);};
}

// ---- 전동차(움직이는 물체)는 월드 좌표 무늬가 헤엄치므로 제외 ----
if(GR_ON){
 const off=g=>g.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshLambertMaterial){o.material.defines=Object.assign({},o.material.defines,{GRAIN_OFF:''});}});
 try{[...TRAIN.cars,...TRAIN.auto[0].cars,...TRAIN.auto[1].cars].forEach(off);}catch(e){}
 const _mc=mcCar;mcCar=function(){const g=_mc.apply(this,arguments);off(g);return g;};
}
// ---- 로비 낮 햇살 무늬 + 햇살 속 먼지 (앞 통유리 멀리언 그림자, 해가 남쪽에 있을 때만) ----
// 해 방향(NXR.sun)으로 유리 높이만큼 안쪽까지 나오는 빛 얼룩을 바닥에 더하기 섞기로 한 장 그림(밝기 .10 정도, 해 없으면 0). 먼지는 점 70개가 느리게 떠다님.
if(GR_ON){
 const SU={uA:{value:0},uD:NXR.sun,uT:shared.t};
 const sm=new THREE.ShaderMaterial({uniforms:SU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
  vertexShader:'varying vec2 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 vP;uniform float uA,uT;uniform vec4 uD;
  float lineM(float x,float w){float d=abs(fract(x/1.6+.5)-.5)*1.6;return smoothstep(w,w+.07,d);}
  void main(){vec3 L=normalize(uD.xyz);float kz=-L.z/L.y;float h=(vP.y-28.15)/max(kz,.2); // 이 자리를 지나는 빛이 유리 어느 높이를 통과했나
   float inside=smoothstep(.1,.35,h)*(1.-smoothstep(3.1,3.45,h));
   float sx=vP.x-(vP.y-28.15)*(L.x/-L.z); // 유리에서의 x
   float m=lineM(sx,.045);
   float band=smoothstep(.0,.12,abs(h-3.55)-.15); // 층 띠 그림자
   float soft=kN2(vP*.35+uT*.01)*.25+.75;
   float edge=smoothstep(-12.,-9.,vP.x)*(1.-smoothstep(9.,12.,vP.x));
   float a=inside*m*band*edge*soft*uA;gl_FragColor=vec4(vec3(1.,.84,.58)*a*.12,1.);}
  float kN2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}`});
 sm.fragmentShader=sm.fragmentShader.replace('varying vec2 vP;','varying vec2 vP;float kN2(vec2);');
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(24,12),sm);pl.rotation.x=-Math.PI/2;pl.position.set(0,.022,34);pl.renderOrder=4;pl.userData.dyn=1;pl.frustumCulled=false;scene.add(pl);
 // 먼지
 const N=70,P=new Float32Array(N*3),Ph=new Float32Array(N*3);for(let i=0;i<N;i++){P[i*3]=(Math.random()-.5)*20;P[i*3+1]=.5+Math.random()*2.8;P[i*3+2]=29+Math.random()*7;for(let k=0;k<3;k++)Ph[i*3+k]=Math.random()*6.28;}
 const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(P,3));dg.setAttribute('ph',new THREE.BufferAttribute(Ph,3));
 const dm=new THREE.ShaderMaterial({uniforms:{uA:SU.uA,uT:shared.t},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute vec3 ph;uniform float uT;uniform float uA;varying float vA;void main(){vec3 p=position+vec3(sin(uT*.21+ph.x),sin(uT*.17+ph.y)*.35,cos(uT*.19+ph.z))*.7;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(46./-mv.z,1.5,5.);vA=uA*(.5+.5*sin(uT*.9+ph.x*3.));}',
  fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.86,.62)*vA*.55*(1.-d*d)*step(d,1.),1.);}'});
 const dp=new THREE.Points(dg,dm);dp.frustumCulled=false;dp.userData.dyn=1;dp.renderOrder=5;scene.add(dp);
 // 낮이고 해가 남쪽(유리 쪽)에 있을 때만, 로비 근처에서만
 pl.onBeforeRender=()=>{const d=NXR.sun.value,day=(typeof dayF==='number')?dayF:1,nf=(typeof nightF==='number')?nightF:0;
  const south=THREE.MathUtils.smoothstep(-d.z,.12,.4),near=(typeof pos!=='undefined')&&Math.abs(pos.x)<26&&pos.z>20&&pos.z<80&&pos.y<4?1:0;
  SU.uA.value=day*(1-nf)*south*near;};
}
NX.loaded.push('grain');
