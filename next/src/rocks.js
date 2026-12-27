// ===== 바위: 예전 각진 돌(rockGeo) → Blender 바위 4종(assets/rocks.glb, next/tools/rocks.py) =====
// pools.js 등에서 rock()으로 만든 돌을 모두 모아 종류(4)×재질별 InstancedMesh로 바꿈(그리기 몇 번으로).
// 모형이 오기 전·실패하면 예전 모양 그대로. 색: 회갈색 + 윗면 이끼 + 틈은 어둡게(정점 색).
// 2026-12-09 다이앤: 다른 탕도 돌로 둘러 줘 → 바깥(1층 마당) 탕 중 둘레에 돌이 없는 탕에 돌 테두리를 두름
{const rk=scene.children.filter(o=>o.isMesh&&o.geometry===rockGeo);
 pools.forEach(p=>{if((p.lv||0)!==0||INP.includes(p)||inBldg(p.x,p.z))return;
  const edge=(x,z)=>p.type==='circle'?Math.abs(Math.hypot(x-p.x,z-p.z)-p.r):Math.max(Math.abs(x-p.x)-p.w/2,Math.abs(z-p.z)-p.d/2);
  if(p===pools[0]&&!NX.old)return; // 큰 노천탕은 Blender 바위(rotenburo.glb)가 이미 둘러쌈
  const per=p.type==='circle'?2*Math.PI*p.r:2*(p.w+p.d);
  if(rk.filter(o=>Math.abs(edge(o.position.x,o.position.z))<.9).length>=per*.6)return; // 이미 돌로 둘러싼 탕
  const pts=[];
  if(p.type==='circle'){const n=Math.max(10,Math.round(p.r*7.5));for(let k=0;k<n;k++){const a=k/n*Math.PI*2+rnd(-.05,.05),rr=p.r+rnd(.2,.45);pts.push([p.x+Math.cos(a)*rr,p.z+Math.sin(a)*rr]);}}
  else{const hw=p.w/2+.35,hd=p.d/2+.35,per=2*(hw+hd)*2,n=Math.max(12,Math.round(per/.55));for(let k=0;k<n;k++){let u=k/n*per,x,z;
   if(u<2*hw){x=-hw+u;z=-hd;}else if((u-=2*hw)<2*hd){x=hw;z=-hd+u;}else if((u-=2*hd)<2*hw){x=hw-u;z=hd;}else{u-=2*hw;x=-hw;z=hd-u;}pts.push([p.x+x+rnd(-.08,.08),p.z+z+rnd(-.08,.08)]);}}
  pts.forEach(([x,z])=>{const s=rnd(.4,.7);rock(x,s*.22,z,s*1.05,s*.5,s*.9);});});}
{const list=scene.children.filter(o=>o.isMesh&&o.geometry===rockGeo);
 const groups=new Map();list.forEach((o,i)=>{const k=o.material;if(!groups.has(k))groups.set(k,[[],[],[],[]]);
  groups.get(k)[(Math.abs(Math.round(o.position.x*7.3+o.position.z*3.1))+i)%4].push(o);});
 const IM=[];groups.forEach((vs,mat)=>vs.forEach((arr,v)=>{if(!arr.length)return;
  const im=new THREE.InstancedMesh(rockGeo,mat,arr.length);arr.forEach((o,i)=>{o.updateMatrix();im.setMatrixAt(i,o.matrix);scene.remove(o);});
  im.userData.dyn=1;scene.add(im);IM.push({im,v,old:mat===rockMat});}));
 if(!NX.old&&THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/rocks.glb',gl=>{
  // 색은 Blender에서 구워 둠(tools/rocks.py: 돌 결·AO·이끼·지의류). 없으면(예전 glb) 계산해서 입힘
  const G=[0,1,2,3].map(k=>{const o=gl.scene.getObjectByName('rock'+k);const g=o.geometry.clone();if(!g.attributes.normal)g.computeVertexNormals();
   if(g.attributes.color)return g;
   const P=g.attributes.position,N=g.attributes.normal,C=new Float32Array(P.count*3);
   for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ny=N.getY(i);
    const n=.5+.5*Math.sin(x*5.1+z*3.7)*Math.sin(y*4.3-x*2.2),r=Math.hypot(x,y,z);
    let c=[.47,.44,.40].map(v=>v*(.82+.3*n)*(.75+.3*Math.min(1,r)));
    const moss=Math.max(0,ny-.55)*1.6*(.6+.4*n);c=[c[0]*(1-moss)+.30*moss,c[1]*(1-moss)+.38*moss,c[2]*(1-moss)+.22*moss];
    C.set(c,i*3);}
   g.setAttribute('color',new THREE.BufferAttribute(C,3));return g;});
  const newM=new THREE.MeshLambertMaterial({vertexColors:true});
  // 폭포 절벽과 같은 돌 결을 약하게(3면 투영) + 물가 젖은 띠(높이 .5 아래 어둡게) → 절벽과 이어져 보임 (2026-12-26)
  new THREE.TextureLoader().load('assets/cliff_rock.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;
   newM.onBeforeCompile=s=>{s.uniforms.cRock={value:t};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 rW,rN;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 nn=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;\n#endif\nrW=(modelMatrix*q).xyz;rN=normalize(mat3(modelMatrix)*nn);}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D cRock;varying vec3 rW,rN;')
     .replace('#include <color_fragment>','#include <color_fragment>\n{vec3 w=pow(abs(normalize(rN)),vec3(4.));w/=w.x+w.y+w.z;float rk=texture2D(cRock,rW.zy*.09).g*w.x+texture2D(cRock,rW.xz*.09).g*w.y+texture2D(cRock,rW.xy*.09).g*w.z;\ndiffuseColor.rgb*=mix(1.,clamp((rk-.55)*1.5+.6,0.,1.4)*1.5,.5);float wt=1.-smoothstep(.15,.65,rW.y);diffuseColor.rgb*=1.-.35*wt;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.8,.95,1.1),wt*.5);}');};
   newM.needsUpdate=true;});
  IM.forEach(({im,v,old})=>{im.geometry=G[v];if(old)im.material=newM;});
  // 거리별 모형(2026-12-27): 가까운 돌은 약 700삼각형, 먼 돌(34m 밖)은 약 170삼각형(rockNlo)으로. 인스턴스를 가까운 것/먼 것 두 InstancedMesh로 나눠 0.4초마다 다시 나눔(눈 앞에서 안 보이게 히스테리시스 34/42m)
  const GL=[0,1,2,3].map(k=>{const o=gl.scene.getObjectByName('rock'+k+'lo');return o?o.geometry.clone():null;});
  if(GL.every(Boolean)){
   const L=IM.map(e=>{const im=e.im,n=im.count,M=new Float32Array(im.instanceMatrix.array.slice(0,n*16)),lo=new THREE.InstancedMesh(GL[e.v],im.material,n);
    lo.userData.dyn=1;lo.frustumCulled=false;im.frustumCulled=false;lo.count=0;scene.add(lo);
    const far=new Uint8Array(n).fill(1),P=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=M[i*16+12];P[i*3+1]=M[i*16+13];P[i*3+2]=M[i*16+14];}
    return {im,lo,M,P,far,n};});
   let lx=1e9,lz=1e9;
   const lod=()=>{const cx=camera.position.x,cz=camera.position.z;if(Math.abs(cx-lx)+Math.abs(cz-lz)<1.5)return;lx=cx;lz=cz;
    L.forEach(e=>{let h=0,f=0;const A=e.im.instanceMatrix,B=e.lo.instanceMatrix;
     for(let i=0;i<e.n;i++){const d=Math.hypot(e.P[i*3]-cx,e.P[i*3+2]-cz);if(e.far[i]){if(d<34)e.far[i]=0;}else if(d>42)e.far[i]=1;
      if(e.far[i]){B.array.set(e.M.subarray(i*16,i*16+16),f*16);f++;}else{A.array.set(e.M.subarray(i*16,i*16+16),h*16);h++;}}
     e.im.count=h;e.lo.count=f;A.needsUpdate=B.needsUpdate=true;});};
   lod();setInterval(lod,400);}
  NX.loaded.push('rocks.glb');
 },undefined,e=>console.warn('바위 모형 불러오기 실패',e));}
