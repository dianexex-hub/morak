// ===== 벽·나무 재질 (2026-12-22, 다이앤: 벽 재질을 다듬자) =====
// 그림 파일 없이 셰이더에서 월드 좌표로 무늬를 그림 → 벽 크기가 달라도 무늬가 늘어나지 않고, 붙은 벽끼리 이어짐.
// kind: plaster 규조토 벽 + 아래 오크 판벽·걸레받이·천장 몰딩 / glass 통유리(하늘 비침·층마다 커튼 그늘) / wood 나뭇결 / hanji 한지 결 / tile 욕실 타일
// userData.keep: 합치기(perf.js)가 재질끼리 섞지 않게.
const FIN_GLSL=`
float fH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float fN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fH(i),fH(i+vec2(1,0)),f.x),mix(fH(i+vec2(0,1)),fH(i+vec2(1,1)),f.x),f.y);}
float fLine(float x,float w){float d=abs(fract(x-.5)-.5),a=fwidth(x);return 1.-smoothstep(w,w+a*1.5,d);}`;
const FIN={
 plaster:`float h=fW.y<-.35?fW.y+4.:(fW.y<3.99?fW.y:fW.y-4.);float side=1.-step(.5,abs(fNo.y));
  float tr=fN(vec2(u*1.3,fW.y*5.))*.6+fN(vec2(u*7.,fW.y*16.))*.4;c*=.93+.12*tr;
  vec3 oak=vec3(.62,.44,.28)*(.86+.2*fN(vec2(u*26.,h*1.4))+.12*fH(vec2(floor(u*5.),3.)));oak*=1.-.45*fLine(u*5.,.012);
  c=mix(c,oak,side*step(h,.95));
  c=mix(c,vec3(.42,.29,.18),side*max(step(abs(h-.98),.045),step(h,.12)));
  c=mix(c,vec3(.46,.33,.21),side*step(3.56,h)*step(h,3.7));
  c*=1.-.22*side*smoothstep(.14,0.,abs(h-.9))*step(h,.93);`,
 glass:`float side=1.-step(.5,abs(fNo.y)),h=mod(fW.y,4.);vec3 V=normalize(cameraPosition-fW);float fr=pow(1.-abs(dot(V,normalize(fNo))),2.);
  float cl=fN(vec2(u*.16,fW.y*.3))*.6+fN(vec2(u*.5+3.,fW.y*.9))*.4;
  c=mix(vec3(.30,.42,.48),fSky,.35+.45*fr)*(.85+.35*cl);
  c+=.10*smoothstep(.02,0.,abs(fract((u+fW.y*.6)*.11)-.5)-.10);
  c=mix(c,vec3(.93,.90,.82),.28*side*smoothstep(2.2,3.6,h));
  c=mix(c,vec3(.17,.18,.2),side*step(h,.10));`,
 wood:`float g=fN(vec2((fW.x+fW.z)*14.,fW.y*1.6))*.6+fN(vec2((fW.x-fW.z)*3.,fW.y*22.))*.4;c*=.82+.34*g;`,
 hanji:`float g=fN(vec2(u*9.,fW.y*2.))*.5+fN(vec2(u*3.,fW.y*24.))*.5;c*=.93+.10*g;c+=.03*step(.93,fN(vec2(u*30.,fW.y*7.)));`,
 tile:`vec2 q=vec2(u*5.,fW.y*10.);q.x+=.5*mod(floor(q.y),2.);float t=fH(floor(q));c*=.90+.14*t;c=mix(c,vec3(.93,.93,.90),max(fLine(q.x,.022),fLine(q.y,.04)));
  vec2 e=fract(q);c+=.07*smoothstep(.75,.95,e.y)*(1.-smoothstep(.95,1.,e.y));`};
function finMat(kind,color,o){const m=lam(color,o);if(NX.old)return m;m.userData.keep=1;
 m.extensions={derivatives:true};
 m.onBeforeCompile=s=>{s.uniforms.fSky=skyc;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 fW,fNo;').replace('#include <project_vertex>','#include <project_vertex>\nfW=(modelMatrix*vec4(transformed,1.)).xyz;fNo=mat3(modelMatrix)*normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#extension GL_OES_standard_derivatives : enable\n#include <common>\nvarying vec3 fW,fNo;uniform vec3 fSky;'+FIN_GLSL)
   .replace('#include <map_fragment>',`#include <map_fragment>\n{vec3 c=diffuseColor.rgb;float u=abs(fNo.x)>abs(fNo.z)?fW.z:fW.x;${FIN[kind]}diffuseColor.rgb=c;}`).replace('#extension GL_OES_standard_derivatives : enable\n','');};
 m.customProgramCacheKey=()=>'fin-'+kind;return m;}
// 여러 도형을 하나로(색은 정점 색 없이 재질로)
function geoJoin(list){let n=0;const L=list.map(g=>{const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count;return q;});const o=new THREE.BufferGeometry();
 for(const [k,s] of [['position',3],['normal',3],['uv',2]]){const A=new Float32Array(n*s);let i=0;L.forEach(g=>{A.set(g.attributes[k].array,i);i+=g.attributes[k].array.length;});o.setAttribute(k,new THREE.BufferAttribute(A,s));}return o;}
