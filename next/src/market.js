// ===== 🍢 장터 노점 음식: Blender market.glb (2026-12-30) =====
// 노점 8칸(zones.js STALLS: 어묵·호떡·군고구마·붕어빵·떡볶이·물떡·달고나·식혜)의 음식. next/tools/food.py --market → assets/market.glb
// 노점마다 덩어리 m0~m7(정점 색만, 쟁반·냄비·꼬치 포함). 로컬 원점=노점 가운데 카운터 윗면, 손님 쪽이 +x. 오른쪽 줄(s=-1)은 180도 돌려 놓음.
if(!NX.old&&THREE.GLTFLoader){
 const mat=new THREE.MeshLambertMaterial({vertexColors:true}),mat2=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.55,depthWrite:false});
 new THREE.GLTFLoader().load('assets/market.glb',gl=>{
  const node={};gl.scene.traverse(o=>{if(o.isMesh)node[o.name]=o;});
  STALLS.forEach((st,i)=>{const n=node['m'+i];if(!n)return;
   const g=n.geometry.clone(),c=g.attributes.color,cd=c.array instanceof Uint16Array?65535:c.array instanceof Uint8Array?255:1,A=new Float32Array(c.count*3);
   for(let k=0;k<c.count;k++){A[k*3]=c.getX(k)/cd;A[k*3+1]=c.getY(k)/cd;A[k*3+2]=c.getZ(k)/cd;}
   g.setAttribute('color',new THREE.BufferAttribute(A,3));
   const m=new THREE.Mesh(g,mat);m.position.set(st.sx,1.02,st.z);m.rotation.y=st.s>0?0:Math.PI;m.scale.setScalar(1.65);m.userData.dyn=1;m.frustumCulled=false;scene.add(m);});
  NX.loaded.push('market.glb');
 },undefined,e=>console.warn('NEXT 장터 음식 모형 불러오기 실패',e));
}
