// ===== 노곤: 밤의 김·빛 =====
// (1) 김: 뭉게 텍스처 + 한 장씩 돌려서 덜 반복, 탕 김은 더 천천히·크게 피어오름, 석등 가까운 김은 밤에 주황빛을 받음
// (2) 빛무리: 석등마다 가짜 글로우(더하기 섞기 빌보드 + 바닥·수면에 번지는 빛 원판). 전부 인스턴싱 2번 그리기.
// 숫자: NXG 맨 위. 주소에 &noglow 를 붙이면 예전 김·빛(비교용).
let NX_SA=.2;
const NXG={steamSlow:.62,steamA:.26,steamNightA:.34,warmR:7,warm:[1.0,.62,.3],haloS:3.2,haloA:.8,poolR:3.2,poolA:.42};
if(!/noglow/.test(location.search+location.hash)){
 // --- 뭉게 텍스처: 부드러운 원 여러 개를 겹친 김 덩어리 (가장자리가 둥글게 사라짐)
 const puffTex=canvasTex(128,128,g=>{const R=(a,b)=>a+Math.random()*(b-a);
  for(let i=0;i<14;i++){const x=R(36,92),y=R(40,92),r=R(16,34),gr=g.createRadialGradient(x,y,0,x,y,r);
   gr.addColorStop(0,'rgba(255,255,255,.34)');gr.addColorStop(.6,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);}
  const im=g.getImageData(0,0,128,128),d=im.data;for(let y=0;y<128;y++)for(let x=0;x<128;x++){const k=(y*128+x)*4,dx=(x-64)/64,dy=(y-64)/64,e=Math.max(0,1-Math.sqrt(dx*dx+dy*dy));d[k+3]*=Math.min(1,e*1.8);}
  g.putImageData(im,0,0);});
 // --- 김 셰이더 바꿔 끼우기: 한 장마다 돌림, 석등 주황
 const LN=lanterns.map(l=>new THREE.Vector4(l.position.x,l.position.y,l.position.z,0));if(!LN.length)LN.push(new THREE.Vector4(0,-99,0,0));
 if(SB.mesh){const N=LN.length;
  SB.mesh.material=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},lan:{value:LN},warmC:{value:new THREE.Color(...NXG.warm)},night:{value:0}}]),
   transparent:true,depthWrite:false,fog:true,
   vertexShader:'attribute vec3 offset;attribute vec3 dat;uniform vec4 lan['+N+'];uniform float night;varying vec2 vUv;varying vec2 vD;varying float vW;\n'+THREE.ShaderChunk.fog_pars_vertex+
    '\nvoid main(){float a=fract(sin(dot(offset.xz,vec2(12.9898,78.233)))*43758.5)*6.2832+offset.y*.35;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));vUv=R*(uv-.5)+.5;vD=dat.yz;'+
    'float w=0.;for(int i=0;i<'+N+';i++){vec3 d=lan[i].xyz-offset;w+=lan[i].w*exp(-dot(d,d)/'+(NXG.warmR*NXG.warmR).toFixed(2)+');}vW=clamp(w*night,0.,1.);'+
    'vec4 mvPosition=modelViewMatrix*vec4(offset,1.0);mvPosition.xy+=position.xy*dat.x;gl_Position=projectionMatrix*mvPosition;\n'+THREE.ShaderChunk.fog_vertex+'\n}',
   fragmentShader:'uniform sampler2D map;uniform vec3 warmC;varying vec2 vUv;varying vec2 vD;uniform float night;varying float vW;\n'+THREE.ShaderChunk.fog_pars_fragment+
    '\nvoid main(){vec4 t=texture2D(map,clamp(vUv,0.,1.));vec3 c=t.rgb*mix(vD.y,.78,night*.7)*mix(vec3(1.),vec3(.86,.9,1.),night);c=mix(c,warmC*(.55+.45*vD.y),vW*.85);gl_FragColor=vec4(c,t.a*vD.x*(1.+vW*.6));\n'+THREE.ShaderChunk.fog_fragment+'\n}'});
  SB.mesh.material.uniforms.map.value=puffTex;}
 steam.forEach(o=>{if(o.p&&!o.kind)o.sp*=NXG.steamSlow;});
 // --- 빛무리: 석등마다 빌보드 1장 + 바닥 원판 1장
 const glowTex=canvasTex(128,128,g=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,'rgba(255,255,255,.55)');gr.addColorStop(.5,'rgba(255,255,255,.14)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);});
 const L=lanterns.filter(l=>l.position.y<10),n=L.length,G={a:0};
 if(n){
  const mk=(bill)=>{const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1);g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);
   const off=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);L.forEach((l,i)=>{off.array[i*3]=l.position.x;off.array[i*3+1]=bill?l.position.y-.15:.06;off.array[i*3+2]=l.position.z;});g.setAttribute('offset',off);g.instanceCount=n;
   const m=new THREE.ShaderMaterial({uniforms:{map:{value:glowTex},col:{value:new THREE.Color(1,.68,.36)},a:{value:0},s:{value:bill?NXG.haloS:NXG.poolR*2},t:shared.t},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'attribute vec3 offset;uniform float s;uniform float t;varying vec2 vUv;varying float vF;void main(){vUv=uv;vF=.92+.08*sin(t*2.3+offset.x*1.7)*sin(t*3.1+offset.z);'+
     (bill?'vec4 mv=modelViewMatrix*vec4(offset,1.);mv.xy+=position.xy*s;gl_Position=projectionMatrix*mv;}':'gl_Position=projectionMatrix*modelViewMatrix*vec4(offset+vec3(position.x,0.,-position.y)*s,1.);}'),
    fragmentShader:'uniform sampler2D map;uniform vec3 col;uniform float a;varying vec2 vUv;varying float vF;void main(){float k=texture2D(map,vUv).a;gl_FragColor=vec4(col*k*a*vF,1.);}'});
   const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=bill?5:1;me.userData.dyn=1;scene.add(me);return m;};
  G.halo=mk(1);G.pool=mk(0);}
 // --- 매 프레임 (loop.js 효과 줄에서 부름)
 window.nxGlowFrame=function(){const nf=typeof nightF==='number'?nightF:0;
  if(SB.mesh&&SB.mesh.material.uniforms.night){const u=SB.mesh.material.uniforms;u.night.value=nf;for(let i=0;i<LN.length&&i<lanterns.length;i++)LN[i].w=Math.min(1,lanterns[i].intensity/1.6);}
  NX_SA=NXG.steamA+(NXG.steamNightA-NXG.steamA)*nf;
  if(G.halo){const I=L.reduce((s,l)=>s+l.intensity,0)/n,k=THREE.MathUtils.clamp((I-.35)/1.4,0,1);G.halo.uniforms.a.value=k*NXG.haloA;G.pool.uniforms.a.value=k*NXG.poolA;}};
}
