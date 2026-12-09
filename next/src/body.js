// ===== 🫧 몸 연출 (2026-12-09, 노곤 핵심): 발그레 · 파래짐 · 물방울 · 젖은 발자국 =====
// 온탕(38℃↑)에 담그면 1분에 걸쳐 피부가 발그레, 냉탕은 20초 만에 파르스름, 나오면 1분 반에 걸쳐 원래대로.
// 탕에서 나오면 젖음(CAMPUS.wet): 몸에서 물방울이 떨어지고 걸으면 젖은 발자국(12초 뒤 마름). 수건으로 닦거나 1분 지나면 마름.
const BODY={h:0,shown:9,wetT:0,drops:[],prints:[],lastP:null,side:0};
{const dm=new THREE.MeshBasicMaterial({color:0xcfeaff,transparent:true,opacity:.85}),dg=new THREE.SphereGeometry(.028,6,4);
 for(let i=0;i<14;i++){const m=new THREE.Mesh(dg,dm);m.visible=false;m.userData.dyn=1;scene.add(m);BODY.drops.push({m,v:0,on:0});}
 const ft=canvasTex(64,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(0,0,0,1)';g.beginPath();g.ellipse(32,78,18,40,0,0,7);g.fill();for(let k=0;k<5;k++){g.beginPath();g.arc(16+k*8,24-Math.abs(k-2)*3,5,0,7);g.fill();}});
 const fg=new THREE.PlaneGeometry(.13,.26);
 for(let i=0;i<36;i++){const m=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({map:ft,color:0x1a2228,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;m.userData.dyn=1;scene.add(m);BODY.prints.push({m,t:0});}}
const _bc=new THREE.Color(),_hot=new THREE.Color(0xff7a6a),_cold=new THREE.Color(0x8fb0f0);
function bodySkin(){if(!me||!me.nx||!me.nx.mesh.visible)return;const base=nxZones(me)[0];_bc.setHex(base);
 if(BODY.h>0)_bc.lerp(_hot,BODY.h*.38);else if(BODY.h<0)_bc.lerp(_cold,-BODY.h*.45);
 const d=me.nx.pal.image.data;d[0]=_bc.r*255|0;d[1]=_bc.g*255|0;d[2]=_bc.b*255|0;me.nx.pal.needsUpdate=true;}
function bodyFrame(dt){
 const hot=cur&&!cur.cold&&parseInt(cur.temp)>=38,cold=cur&&cur.cold;
 if(hot)BODY.h=Math.min(1,BODY.h+dt/60);else if(cold)BODY.h=Math.max(-1,BODY.h-dt/20);else BODY.h+=(0-BODY.h)*Math.min(1,dt/90);
 if(CHAL.fresh&&TT<CHAL.fresh&&!cur)BODY.h=Math.max(BODY.h,.35); // 냉온탕 세 번 → 개운하게 혈색
 BODY.rt=(BODY.rt||0)-dt;if(Math.abs(BODY.h-BODY.shown)>.02||(BODY.rt<=0&&Math.abs(BODY.h)>.02)){BODY.shown=BODY.h;BODY.rt=1;bodySkin();}
 // 젖음: 1분 뒤 저절로 마름
 if(CAMPUS.wet){BODY.wetT+=dt;if(BODY.wetT>60){CAMPUS.wet=0;popText('몸이 다 말랐다');}}else BODY.wetT=0;
 const wet=!!CAMPUS.wet&&!cur,wf=wet?Math.max(.25,1-BODY.wetT/60):0,p=me.g.position;
 BODY.drops.forEach(D=>{if(D.on){D.v+=9.8*dt;D.m.position.y-=D.v*dt;if(D.m.position.y<p.y+.02){D.on=0;D.m.visible=false;}}
  else if(wet&&Math.random()<dt*6*wf){D.on=1;D.v=0;D.m.visible=true;D.m.position.set(p.x+rnd(-.22,.22),p.y+rnd(.5,1.3),p.z+rnd(-.18,.18));}});
 // 발자국: 젖은 채로 걸으면 0.55m마다 좌우 번갈아
 if(wet&&(level===0||level===1)){if(!BODY.lastP)BODY.lastP=[p.x,p.z];const dx=p.x-BODY.lastP[0],dz=p.z-BODY.lastP[1],d=Math.hypot(dx,dz);
  if(d>.55){BODY.lastP=[p.x,p.z];const F=BODY.prints.reduce((a,b)=>a.t<b.t?a:b);const yaw=Math.atan2(dx,dz),s=(BODY.side^=1)?.1:-.1;
   F.m.position.set(p.x+Math.cos(yaw)*s,p.y+.015,p.z-Math.sin(yaw)*s);F.m.rotation.z=yaw+Math.PI;F.m.visible=true;F.t=12*wf;F.max=F.t;}}else BODY.lastP=null;
 BODY.prints.forEach(F=>{if(F.t>0){F.t-=dt;F.m.material.opacity=Math.max(0,F.t/F.max)*.32;if(F.t<=0)F.m.visible=false;}});}
