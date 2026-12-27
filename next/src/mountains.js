// ===== 노곤: 먼 산 (Blender, assets/mountains.glb ← next/tools/mountains.py) =====
// 산줄기 3겹(가까운 겹 육산 → 먼 겹 바위 봉우리). 정점 색 R=빛 G=높이 B=겹 번호를 시간대 하늘색(안개빛)과 섞어 칠함 → 낮·노을·밤 하늘과 어울림.
// 하늘처럼 카메라를 따라다님(loop.js). 불러오기 실패·?v4면 예전 각진 원뿔 산 그대로.
window.mtRidge=new THREE.ShaderMaterial({uniforms:{top:skyU.top,hor:skyU.hor,night:skyU.night,sunCol:skyU.sunCol,sunDir:skyU.sunDir},vertexColors:true,side:THREE.DoubleSide,
vertexShader:'varying vec3 vC;varying vec3 vP;void main(){vC=color.rgb;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform vec3 top,hor,sunCol,sunDir;uniform float night;varying vec3 vC;varying vec3 vP;
void main(){float lit=vC.r,hf=vC.g,ly=vC.b;
vec3 rock=mix(vec3(.17,.25,.25),vec3(.30,.33,.34),hf*hf)*(.65+.7*lit);
rock=mix(rock,top*.6,.25)*mix(1.,.22,night);
float haze=max(.38+.5*ly,1.-smoothstep(0.,.3,hf));
vec3 c=mix(rock,hor,clamp(haze,0.,1.));
vec2 dh=normalize(vP.xz+1e-3),sh=normalize(sunDir.xz+1e-3);
c+=sunCol*pow(max(dot(dh,sh),0.),6.)*.12*(1.-night)*lit*(1.-ly*.3);
gl_FragColor=vec4(c,1.);}`});
if(!NX.old)new THREE.GLTFLoader().load('assets/mountains.glb?v='+VERSION,gl=>{
 const g=new THREE.Group();g.name='nx:mountains';
 gl.scene.traverse(o=>{if(o.isMesh){o.material=mtRidge;o.frustumCulled=false;o.userData.dyn=1;}});
 g.add(gl.scene);g.userData.dyn=1;window.mtGrp=g;scene.add(g);MTOLD.forEach(m=>scene.remove(m));NX.loaded.push('mountains.glb');
},undefined,e=>console.warn('NEXT 먼 산 불러오기 실패',e));
