// ===== 🛝🍊 슬라이드: Blender 모형 (2026-12-26) =====
// 워터 슬라이드·귤 슬라이드의 겉모습(미끄럼 관·기둥·탑·지붕·사다리)을 assets/slides.glb(next/tools/slides.py)로 바꿔 끼운다. 한 장짜리 그림을 같이 써서 슬라이드마다 그리기 1번.
// 타는 길(곡선)·충돌(circles/boxes/blockers)·물 리본(wfMat)은 newbaths.js 그대로. 예전 코드 모양은 SLOLD에 모아 두었다가 모형이 불러와지면 숨긴다(실패하면 그대로, ?v4도 예전 모습).
// 모형은 「재배치 전」 좌표로 만들었으니 relayout.js가 옮긴 만큼(사다리·귤탑 기준) 밀어서 놓는다.
if(!NX.old&&THREE.GLTFLoader)new THREE.GLTFLoader().load('assets/slides.glb',gl=>{
 const src={};gl.scene.traverse(o=>{if(o.isMesh)src[o.name]=o;});
 if(!src.wslide||!src.gslide)return;
 const map=src.wslide.material.map;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.encoding=THREE.sRGBEncoding;
 const mat=new THREE.MeshLambertMaterial({map,color:0xffffff,side:THREE.DoubleSide});
 const put=(k,dx,dz,old)=>{const m=new THREE.Mesh(src[k].geometry,mat);m.position.set(dx,0,dz);scene.add(m);old.forEach(o=>{o.visible=false;});return m;};
 put('wslide',SLIDE.lad.x-29.75,SLIDE.lad.z-9.5,SLOLD.w);
 put('gslide',GSL.c.x-30,GSL.c.z+27.5,SLOLD.g);
 NX.loaded.push('slides.glb');
},undefined,e=>console.warn('NEXT 슬라이드 모형 불러오기 실패',e));
