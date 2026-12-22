// ===== 🏮 탕으로 가는 길 (2026-12-22, 다이앤: 길은 짧게, 그 사이에 재밌는 효과) =====
// (1) 유리 복도 바닥 등: 지나가는 발걸음에 맞춰 하나씩 켜지며 음이 올라감(오음계) (2) 게이트 쪽으로 갈수록 김이 짙어지고 물소리가 또렷해짐
// (3) 게이트를 나서면 따뜻한 돌길: 맨발에 「앗 뜨」 하고 폴짝
const BPATH={L:[],hot:[],next:0,hop:0,last:-1};
{const Y=.15,paper=0xfff1d0,wood=lam(0x3a2c22);
 for(let i=0;i<8;i++){const x=-24.9-i*1.32,m=new THREE.MeshBasicMaterial({color:0x6a5f50});m.userData.keep=1;
  for(const z of [28.62,32.7]){const b=new THREE.Mesh(new THREE.BoxGeometry(.2,.34,.2),m);b.position.set(x,Y+.22,z);b.userData.dyn=1;scene.add(b);cBox(.25,.04,.25,wood,x,Y+.03,z);cBox(.25,.03,.25,wood,x,Y+.405,z);}
  const g=new THREE.Mesh(new THREE.PlaneGeometry(1.25,3.9),new THREE.MeshBasicMaterial({map:SLAMP.glowM.map,color:0xffc070,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));g.rotation.x=-Math.PI/2;g.position.set(x,Y+.02,30.7);g.userData.dyn=1;scene.add(g);
  BPATH.L.push({x,m,g,on:0,v:0});}
 // 게이트 앞뒤 김
 for(let i=0;i<14;i++)steam.push({s:mkSprite(),life:Math.random(),sp:rnd(.10,.18),x:rnd(-38,-31),z:26.3+rnd(-1.2,1.2),drift:rnd(-.3,.3),kind:0});
 // 따뜻한 돌: 게이트 문 앞 → 마당
 const st=lam(0x8a6f62,{emissive:0x3a1206});for(let i=0;i<6;i++){const x=-32.2+i*1.15,z=26.1-(i>2?(i-2)*.75:0)+(i%2?.28:-.28);const o=new THREE.Mesh(new THREE.CylinderGeometry(.42,.47,.09,9),st);o.position.set(x,.035,z);o.scale.z=.85;o.rotation.y=i;scene.add(o);BPATH.hot.push({x,z});}}
// 0(멀리)~1(게이트): 소리·김에 씀
function pathNear(){if(level!==0)return 0;return Math.max(0,1-Math.hypot(pos.x+36,pos.z-26.3)/9);}
function bathPathFrame(dt){const z=level===0?campusZone(pos.x,pos.z):null,inL=z===CAMPUS.link||(z&&z.k==='change'&&pos.z>28);
 BPATH.L.forEach((l,i)=>{const near=inL&&Math.abs(pos.x-l.x)<.75&&z===CAMPUS.link;
  if(near&&!l.on){l.on=1;if(ok()){const N=[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5];S.tone(N[i],AC.currentTime,.7,.05,'triangle');S.tone(N[i]*2,AC.currentTime,.4,.015,'sine');}}
  if(!inL&&l.on)l.on=0;l.v+=(l.on-l.v)*Math.min(1,dt*(l.on?9:1.2));l.m.color.setRGB(.42+.58*l.v,.37+.52*l.v,.31+.33*l.v);l.g.material.opacity=l.v*.55;});
 if(level===0&&BPATH.hop<=0){const k=BPATH.hot.findIndex(h=>Math.hypot(pos.x-h.x,pos.z-h.z)<.42);if(k>=0&&k!==BPATH.last){BPATH.hop=.32;if(TT>BPATH.next){BPATH.next=TT+45;popText('앗 뜨뜨! 돌이 뜨끈하다');voice([['a',.08],['eu',.1],['eu',.16]],rnd(210,240),.14,0,true);}}BPATH.last=k;}
 if(BPATH.hop>0){BPATH.hop-=dt;me.g.position.y+=Math.sin(Math.max(0,BPATH.hop)/.32*Math.PI)*.2;}}
