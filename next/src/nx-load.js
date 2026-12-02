// ===== 모락 NEXT: Blender 모형 =====
// ?v4 를 붙이면 예전(코드) 모습으로 비교. 불러오기에 실패하면 예전 모습으로 돌아감.
const NX={old:/[?&]v4\b/.test(location.search)||!THREE.GLTFLoader,loaded:[]};
function nxLoad(file,onFail){
 if(NX.old)return;
 new THREE.GLTFLoader().load('assets/'+file,gl=>{
  const g=new THREE.Group();g.name='nx:'+file;const aniso=renderer.capabilities.getMaxAnisotropy();
  gl.scene.traverse(o=>{if(!o.isMesh)return;const map=o.material.map;
   if(map){map.anisotropy=Math.min(8,aniso);map.encoding=THREE.sRGBEncoding;}
   o.material=new THREE.MeshLambertMaterial({map,color:0xffffff});});
  g.add(gl.scene);scene.add(g);NX.loaded.push(file);
 },undefined,e=>{console.warn('NEXT 모형 불러오기 실패',file,e);onFail&&onFail();});
}

// 바닥: Blender로 구운 자연석 판석(assets/floor.jpg, 한 장 8m, floor.py) + 탕 주변 1~2m 젖은 가장자리
// 젖은 곳: 어둡게 + 하늘빛 반사(비스듬히 볼수록) + 석등 빛 반짝임. 조명은 예전처럼 정점(Lambert)이라 가벼움.
function nxFloor(){
 if(NX.old)return;
 new THREE.TextureLoader().load('assets/floor.jpg',t=>{
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(90/8,73/8);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const m=new THREE.MeshLambertMaterial({map:t,color:0xffffff}),LN=[];
  m.onBeforeCompile=s=>{
   const P=pools.map(p=>new THREE.Vector4(p.x,p.z,p.type==='circle'?p.r:p.w/2,p.type==='circle'?-1:p.d/2));
   lanterns.forEach(l=>LN.push(new THREE.Vector4(l.position.x,l.position.y,l.position.z,0)));
   s.uniforms.nxPools={value:P};s.uniforms.nxLan={value:LN};s.uniforms.nxSky=skyc;
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 nxW;')
    .replace('#include <project_vertex>','#include <project_vertex>\nnxW=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 nxW;uniform vec4 nxPools[${P.length}];uniform vec4 nxLan[${LN.length}];uniform vec3 nxSky;
float nxWet(){float d=1e3;for(int i=0;i<${P.length};i++){vec4 p=nxPools[i];vec2 q=nxW.xz-p.xy;
 d=min(d,p.w<0.?length(q)-p.z:max(abs(q.x)-p.z,abs(q.y)-p.w));}
 d+=.28*sin(nxW.x*1.7+nxW.z*.9)+.2*sin(nxW.z*2.3-nxW.x*1.1);return 1.-smoothstep(1.,2.4,d);}`)
    .replace('#include <map_fragment>','#include <map_fragment>\nfloat nxw=nxWet();diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.41,.40),nxw);')
    .replace('#include <envmap_fragment>',`#include <envmap_fragment>
if(nxw>.01){vec3 V=normalize(cameraPosition-nxW);float fr=pow(1.-max(V.y,0.),3.);
 outgoingLight=mix(outgoingLight,nxSky,fr*nxw*.7);
 vec3 n=normalize(vec3(.06*sin(nxW.x*9.+nxW.z*4.),1.,.06*sin(nxW.z*8.-nxW.x*5.)));vec3 g=vec3(0.);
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
