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
  if(p.type==='circle'){const n=Math.max(10,Math.round(p.r*5.5));for(let k=0;k<n;k++){const a=k/n*Math.PI*2+rnd(-.05,.05),rr=p.r+rnd(.2,.45);pts.push([p.x+Math.cos(a)*rr,p.z+Math.sin(a)*rr]);}}
  else{const hw=p.w/2+.35,hd=p.d/2+.35,per=2*(hw+hd)*2,n=Math.max(12,Math.round(per/.75));for(let k=0;k<n;k++){let u=k/n*per,x,z;
   if(u<2*hw){x=-hw+u;z=-hd;}else if((u-=2*hw)<2*hd){x=hw;z=-hd+u;}else if((u-=2*hd)<2*hw){x=hw-u;z=hd;}else{u-=2*hw;x=-hw;z=hd-u;}pts.push([p.x+x+rnd(-.08,.08),p.z+z+rnd(-.08,.08)]);}}
  pts.forEach(([x,z])=>{const s=rnd(.4,.7);rock(x,s*.22,z,s*1.05,s*.5,s*.9);});});}
{const list=scene.children.filter(o=>o.isMesh&&o.geometry===rockGeo);
 const groups=new Map();list.forEach((o,i)=>{const k=o.material;if(!groups.has(k))groups.set(k,[[],[],[],[]]);
  groups.get(k)[(Math.abs(Math.round(o.position.x*7.3+o.position.z*3.1))+i)%4].push(o);});
 const IM=[];groups.forEach((vs,mat)=>vs.forEach((arr,v)=>{if(!arr.length)return;
  const im=new THREE.InstancedMesh(rockGeo,mat,arr.length);arr.forEach((o,i)=>{o.updateMatrix();im.setMatrixAt(i,o.matrix);scene.remove(o);});
  im.userData.dyn=1;scene.add(im);IM.push({im,v,old:mat===rockMat});}));
 if(!NX.old&&THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/rocks.glb',gl=>{
  const G=[0,1,2,3].map(k=>{const o=gl.scene.getObjectByName('rock'+k);const g=o.geometry.clone();g.computeVertexNormals();
   const P=g.attributes.position,N=g.attributes.normal,C=new Float32Array(P.count*3);
   for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ny=N.getY(i);
    const n=.5+.5*Math.sin(x*5.1+z*3.7)*Math.sin(y*4.3-x*2.2),r=Math.hypot(x,y,z);
    let c=[.47,.44,.40].map(v=>v*(.82+.3*n)*(.75+.3*Math.min(1,r)));
    const moss=Math.max(0,ny-.55)*1.6*(.6+.4*n);c=[c[0]*(1-moss)+.30*moss,c[1]*(1-moss)+.38*moss,c[2]*(1-moss)+.22*moss];
    C.set(c,i*3);}
   g.setAttribute('color',new THREE.BufferAttribute(C,3));return g;});
  const newM=new THREE.MeshLambertMaterial({vertexColors:true});
  IM.forEach(({im,v,old})=>{im.geometry=G[v];if(old)im.material=newM;});
  NX.loaded.push('rocks.glb');
 },undefined,e=>console.warn('바위 모형 불러오기 실패',e));}
