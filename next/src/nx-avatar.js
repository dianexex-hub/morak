// ===== 노곤: 한 덩어리 아바타 =====
// assets/avatar.glb(Blender) 의 몸 하나를 기존 legs/arms 묶음에 그대로 입힌다(묶음이 곧 뼈).
// 그래서 걷기·앉기·헤엄·탁구 같은 기존 동작 코드가 새 몸도 그대로 움직인다. 색은 8칸 팔레트(구역별) → 몸 그리기 1번.
// 구역: 0 피부(머리·목·손·발) 1 윗몸 2 위팔 3 아래팔 4 골반 5 허벅지 6 정강이. ?v4 면 예전 몸.
// 대상: 나·다른 손님(온라인)·키오스크 미리보기·가상 손님(guests)·걷는 NPC(walkers). 옷이 NX_OK에 없으면(농부 등) 예전 몸.
NX.avs=[];NX.npc=new Set();NX.avGeo=null;NX.avBones=null;const NX_BIND=.8,NX_REST=.27;
// 4.5등신(2026-12-26 시안에 맞춰 다시 잼): 뼈 자리·머리 크기는 next/tools/body_shape.py 와 같아야 함(A=NX_BIND, SH_X·SH_Z, HIP, KNEE_Z, NECK_Z, HEAD_C).
// 얼굴·예전 머리카락·모자는 예전 좌표(중심 높이 1.15, 반지름 .27) 그대로 두고 머리 뼈 그룹을 NX_HS 배로 줄여 달걀형 새 머리에 맞춤
const NX_CUT=.07,NX_SH=[.165,1.03-NX_CUT],NX_HIP=[.085,.60-NX_CUT],NX_KNEE=.08+.23*(.52-NX_CUT)/.52,NX_NECK=1.15-NX_CUT,NX_HC0=1.295,NX_HC=NX_HC0-NX_CUT,NX_HS=[.150/.27,.160/.27,.145/.27],NX_ARMK=1.2,NX_HD=NX_HIP[1]-.38; // NX_CUT: 다리 줄인 만큼(body_shape LEG_CUT), NX_HC0: 줄이기 전 머리 중심(hats.glb 좌표), NX_ARMK: 팔 길이 배(손에 드는 것·팔찌 자리), NX_HD: 앉을 때 내릴 높이
// 소매·하의 길이·무늬 표는 avatar.js 의 W_SLEEVE·W_BZ·W_TPAT·W_BPAT(찜질방 꾸미기). 무늬는 팔레트 알파에 담아 셰이더가 그림.
const NX_OK={clothes:1,towel:1,jjim:1,kid:1,farmer:1};
function nxZones(av){const sk=av.skin.color.getHex(),L=av.look||defLook(),o=av.outfit;
 if(o==='clothes'){const sl=W_SLEEVE[L.tp]??1,z=W_BZ[L.bt]||[1,1,1];return [sk,L.tc,sl>=1?L.tc:sk,sl>=2?L.tc:sk,z[0]?L.bc:sk,z[1]?L.bc:sk,z[2]?L.bc:sk,sk];}

 if(o==='farmer')return [sk,0xd9cfa8,sk,sk,0x3b5d8a,0x3b5d8a,0x3b5d8a,sk];
 if(o==='towel')return [sk,sk,sk,sk,0xfbf9f3,0xfbf9f3,sk,sk];
 if(o==='jjim')return [sk,0xf08a4b,0xf08a4b,sk,0xe07a3b,0xe07a3b,sk,sk];
 return [sk,sk,sk,sk,0x3a8ae0,0x3a8ae0,sk,sk];}
function nxPats(av){const L=av.look||defLook(),z=[0,0,0,0,0,0,0,0];if(av.outfit==='farmer'){z[1]=7;z[4]=z[5]=z[6]=6;return z;} // 농부: 셔츠 리넨 결(7)·멜빵바지 데님(6)
 if(av.outfit!=='clothes')return z;const t=W_TPAT[L.tp]||0,b=W_BPAT[L.bt]||0,s=W_SLEEVE[L.tp]??1,q=W_BZ[L.bt]||[1,1,1];z[1]=t;z[2]=s>=1?t:0;z[3]=s>=2?t:0;q.forEach((on,i)=>z[4+i]=on?b:0);return z;} // 무늬는 옷이 있는 구역에만
function nxPaint(av){if(!av.nx)return;const on=!!NX_OK[av.outfit];
 av.nx.mesh.visible=on;av.nx.old.forEach(m=>m.visible=!on);av.extra.forEach(m=>m.visible=!on||!!m.userData.nk);
 if(!on)return;const d=av.nx.pal.image.data,pt=nxPats(av);nxZones(av).forEach((c,i)=>{d[i*4]=c>>16&255;d[i*4+1]=c>>8&255;d[i*4+2]=c&255;d[i*4+3]=pt[i]*32;});av.nx.pal.needsUpdate=true;}
// 무늬(팔레트 알파 = 무늬 번호×32): 1 체크 2 세로줄 3 은박 4 꽃점 5 타월결. 묶는 자세 좌표(vNxP)로 그려서 몸에 붙어 다님.
function nxPatShader(mat){mat.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNxP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvNxP=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vNxP;')
  .replace('#include <map_fragment>',`vec4 nxT=texture2D(map,vUv);float nxId=floor(nxT.a*255./32.+.5);vec3 nxM=vec3(1.);vec2 q=vec2(vNxP.x+vNxP.z*.7,vNxP.y);
 if(nxId==1.){float a=step(.55,fract(q.x*7.)),b=step(.55,fract(q.y*7.));nxM=vec3(1.+.22*a-.2*b);}
 else if(nxId==2.){nxM=vec3(1.+.35*step(.82,fract(q.x*11.)));}
 else if(nxId==3.){nxM=vec3(.82+.35*abs(sin(q.y*38.+sin(q.x*11.)*2.5)));}
 else if(nxId==4.){vec2 g=fract(q*vec2(8.,8.))-.5;float f=1.-smoothstep(.12,.18,length(g));nxM=mix(vec3(1.),vec3(1.9,1.7,1.8),f);}
 else if(nxId==5.){nxM=vec3(.95+.05*sin(q.x*140.)*sin(q.y*140.));}
 else if(nxId==6.){float tw=sin((q.x+q.y*1.3)*95.),fd=sin(q.y*9.+sin(q.x*13.)*1.6)*.5+.5;nxM=vec3(.84+.05*tw+.13*fd);nxM.b+=.04;nxM*=1.0-.1*step(.97,fract(q.y*18.));} // 데님: 빗금 결 + 바랜 줄
 else if(nxId==7.){float w=sin(q.x*64.)*sin(q.y*60.),sl=sin(q.y*23.+sin(q.x*5.)*2.)*sin(q.x*17.);nxM=vec3(.94+.03*w+.04*sl);} // 리넨: 올이 보이는 성긴 결 + 슬러브
 diffuseColor.rgb*=nxT.rgb*nxM;`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=nxM*vColor.rgb;');};}
// 새 몸 비율에 맞춰 예전 좌표로 만든 물건을 옮김: 몸 위 덧옷·몸에 거는 액세서리는 좁고 길어진 몸통에, 팔에 든 것은 길어진 팔에. 머리 쪽(높이 1.05 위)은 줄어든 머리 그룹에 그대로 넣음.
function nxBody(m,kx=.62,kz=.5){const p=m.position,G=m.geometry,flat=G&&G.type==='TorusGeometry'&&Math.abs(m.rotation.x)>1;p.set(p.x*kx,.6-NX_CUT+(p.y-.38)*.9,p.z*kz);m.scale.x*=kx;if(flat){m.scale.y*=kz;m.scale.z*=.75;}else{m.scale.z*=kz;m.scale.y*=.9;}m.userData.nxr=1;} // flat: 눕힌 고리(옷깃·튜브)는 앞뒤가 y축
const nxHand=y=>Math.max(-.405,y*NX_ARMK); // 팔에 거는 것의 자리(손끝을 넘지 않게)
function nxFit(av){const X=av.nx;if(!X)return;
 av.extra.forEach(m=>{if(m.userData.nxr||!m.userData.nk)return;if(m.parent===av.body){const w=m.geometry.parameters&&(m.geometry.parameters.radiusTop>=.4||m.geometry.type==='TorusGeometry'&&m.geometry.parameters.radius>=.3);nxBody(m,w?.64:.56,w?.55:.41);}else if(av.arms.includes(m.parent)){m.position.y=nxHand(m.position.y);m.userData.nxr=1;}});
 av.accG.children.slice().forEach(m=>{if(m.position.y<1.05){X.accB.add(m);nxBody(m);}});
 av.accX.forEach(m=>{if(!m.userData.nxr&&av.arms.includes(m.parent)){m.position.y=nxHand(m.position.y);if(m.geometry&&m.geometry.type==='TorusGeometry'){m.scale.set(.7,.7,1);}m.position.z*=.62;m.userData.nxr=1;}});
 if(av.nameS)av.nameS.position.y=1.82-NX_CUT;}
function nxUpgrade(av){if(av.nx||!NX.avGeo)return;const npc=NX.npc.has(av);if(npc&&!NX_OK[av.outfit])return;
 const old=av.body.children.filter(m=>m.isMesh&&m.material===av.skin);av.legs.concat(av.arms).forEach(p=>{if(p.children[0]&&p.children[0].isMesh)old.push(p.children[0]);});
 // 머리 뼈: 얼굴·머리카락·모자·액세서리를 목(NX_NECK) 기준으로 돌 수 있게 옮김
 const hb=new THREE.Group();hb.position.y=NX_NECK;hb.scale.set(...NX_HS);const hin=new THREE.Group();hin.position.y=(NX_HC-NX_NECK)/NX_HS[1]-1.15;hin.userData.nx=1;hb.add(hin);av.body.add(hb);[av.headG,av.faceG,av.hairG,av.accG].forEach(g=>hin.add(g));
 av.arms.forEach((a,i)=>a.position.set((i?1:-1)*NX_SH[0],NX_SH[1],0));av.legs.forEach((l,i)=>l.position.set((i?1:-1)*NX_HIP[0],NX_HIP[1],0));
 const shins=av.legs.map(l=>{const k=new THREE.Group();k.position.y=-(NX_HIP[1]-NX_KNEE);l.add(k);return k;});
 const map={body:av.body,head:hb,armL:av.arms[0],armR:av.arms[1],legL:av.legs[0],legR:av.legs[1],shinL:shins[0],shinR:shins[1]};
 const bones=NX.avBones.map(n=>map[n]);
 const pal=new THREE.DataTexture(new Uint8Array(32),8,1,THREE.RGBAFormat);pal.magFilter=pal.minFilter=THREE.NearestFilter;
 const mat=new THREE.MeshLambertMaterial({map:pal,emissiveMap:pal,emissive:0x404040,vertexColors:true,skinning:true});nxPatShader(mat);
 const mesh=new THREE.SkinnedMesh(NX.avGeo,mat);mesh.userData.dyn=1; // 화면 밖이면 안 그림(NX.avGeo의 넉넉한 경계 구)
 av.g.add(mesh);
 // 묶는 자세: 팔을 NX_BIND만큼 벌린 모양으로 만든 몸(avatar.py 의 A 와 같아야 함)
 const keep=bones.map(b=>[b.position.clone(),b.rotation.clone()]);
 bones.forEach(b=>b.rotation.set(0,0,0));av.body.position.set(0,0,0);av.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*NX_BIND);
 av.g.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));
 bones.forEach((b,i)=>{b.position.copy(keep[i][0]);b.rotation.copy(keep[i][1]);});
 av.nx={mesh,pal,old,hb,hin,shins,soak:0,joy:0,drop:0,accB:new THREE.Group()};av.body.add(av.nx.accB);nxPaint(av);
 if(NX.hat){applyLook(av,av.look);setHead(av,av.head);}nxFit(av);
 if(npc){nxMerge(av);if(av.legs[0].rotation.x<-1)shins.forEach(s=>s.rotation.x=1.25);}} // NPC 얼굴·머리는 재질별로 합침, 앉은 손님은 무릎을 굽힘
// NPC 얼굴·머리: 재질별로 합침. 다시 입히기 전에는 합친 것을 지워야 겹쳐 그리지 않음
function nxMerge(av){const h=av.nx.hin;h.children.filter(m=>m.isMesh).forEach(m=>h.remove(m));applyLook(av,av.look);setHead(av,av.head);mergeUnder(h);}
{const _ba=buildAvatar,_al=applyLook,_so=setOutfit;
 buildAvatar=function(...a){const av=_ba(...a);NX.avs.push(av);nxUpgrade(av);return av;};
 applyLook=function(av,L){if(av.nx)av.nx.accB.clear();_al(av,L);nxPaint(av);nxFit(av);};
 setOutfit=function(av,o){_so(av,o);nxPaint(av);nxFit(av);};}
if(!NX.old)new THREE.GLTFLoader().load('assets/avatar.glb',gl=>{let sm=null;gl.scene.traverse(o=>{if(o.isSkinnedMesh)sm=o;});if(!sm)return;
 NX.avGeo=sm.geometry;NX.avGeo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.7,0),1.9);NX.avBones=sm.skeleton.bones.map(b=>b.name);NX.loaded.push('avatar.glb');
 // NPC 표시. 이 파일보다 먼저 만들어진 손님은 avs에 없으므로 여기서 넣음
 guests.concat(walkers).forEach(o=>{NX.npc.add(o.a);if(!NX.avs.includes(o.a))NX.avs.push(o.a);});
 NX.avs.forEach(nxUpgrade);},undefined,e=>console.warn('NEXT 아바타 불러오기 실패',e));
// 머리카락·수건 모자·목수건(hats.glb, next/tools/hats.py). 불러온 뒤 이미 만든 사람의 머리·액세서리를 다시 입힘
if(!NX.old)new THREE.GLTFLoader().load('assets/hats.glb',gl=>{NX.hat={};gl.scene.traverse(o=>{if(o.isMesh)NX.hat[o.name.replace(/^hat_|_towel$|_short$/g,'')]=o.geometry;});NX.loaded.push('hats.glb');
 NX.avs.forEach(av=>{if(!av.nx)return;if(NX.npc.has(av))nxMerge(av);else{applyLook(av,av.look);setHead(av,av.head);}});},undefined,e=>console.warn('NEXT 모자 불러오기 실패',e));
// 동작: 걷기(무릎·골반), 서 있기(살랑), 탕에 앉기(a.soak), 「좋다~!」 만세(a.joy 초)
function nxAnim(a,moving,dt){const X=a.nx;if(!X||!X.mesh.visible)return;const k=Math.min(1,dt*6),up=a.body.rotation.x>-.5;
 X.soak+=((a.soak&&!moving?1:0)-X.soak)*k;const j=a.joy>0?(a.joy-=dt,Math.min(1,(1.4-a.joy)*7)*Math.min(1,a.joy*4)):0;
 if(moving){const ph=a.phase;X.shins.forEach((s,i)=>s.rotation.x=Math.max(0,Math.sin(ph+(i?Math.PI:0)-.9))*.85);if(up){a.body.rotation.z=Math.sin(ph)*.05;a.body.rotation.y=Math.sin(ph)*.07;}}
 else{X.shins.forEach(s=>s.rotation.x+=(X.soak*1.25-s.rotation.x)*k);a.body.rotation.z*=.85;a.body.rotation.y*=.85;
  if(X.soak>.01)a.legs.forEach(l=>l.rotation.x=l.rotation.x*(1-X.soak)-1.15*X.soak);}
 a.arms.forEach((ar,i)=>{const s=i?1:-1;ar.rotation.z=s*(NX_REST+(moving?0:.03*Math.sin(TT*1.6+i))+X.soak*.6+j*.45);if(j>0)ar.rotation.x=ar.rotation.x*(1-j)-2.75*j;});
 X.hb.rotation.x=-.28*j-.05*X.soak;X.hb.rotation.z=moving?0:Math.sin(TT*.7)*.04;
 // 엉덩이가 높아진 만큼 앉을 때(다리가 앞으로 굽을 때) 몸을 내림. 눕기·헤엄 중엔 건드리지 않음
 if(Math.abs(a.body.rotation.x)<.3){const sit=Math.min(1,Math.max(0,-a.legs[0].rotation.x/1.2));X.drop+=(-NX_HD*sit-X.drop)*k;
  a.body.position.y=(j>0&&!moving?Math.abs(Math.sin((1.4-a.joy)*9))*.05*j:0)+X.drop;}}
{const _aw=animWalk;animWalk=function(a,moving,dt,speed){_aw(a,moving,dt,speed);nxAnim(a,moving,dt);};}
