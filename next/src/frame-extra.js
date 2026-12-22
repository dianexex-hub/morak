// ================= 매 프레임: 엘리베이터 · 옥상 · 놀거리 =================
const RP={lx:0,lz:0,chk:0,tomT:0,hydroIn:false,fallIn:false,swim:0};
function poolSp(){return cur===THERM&&pos.z<LANES.z1?2.6:1.4;}
function lockMove(){return ELV.on||PP.on||EGG.open||SCR.on||MASS.on||DINE.st==='eat'||SESH.on||CO.out||!!TRAIN.ride||!!MC.on;}
function petNear(){if(level!==2)return null;for(const k of ['cat','dog']){const p=PETS[k].g.position;if(Math.hypot(p.x-pos.x,p.z-pos.z)<1.6)return PETS[k];}return null;}
function rpFrame(dt){elvFrame(dt);ppFrame(dt);scrubFrame(dt);if(TVCH.osd>0)TVCH.osd-=dt;
 if(EGG.bonk>0){EGG.bonk-=dt;me.body.rotation.x=.5*Math.sin((.5-EGG.bonk)/.5*Math.PI);}
 if(EGG.open&&EGG.fly.length){EGG.fly.forEach(f=>{f.t+=dt*1.5;f.x+=f.vx*dt;f.vy+=300*dt;f.y+=f.vy*dt;});EGG.fly=EGG.fly.filter(f=>f.t<1);eggDraw();}
 NET.peers.forEach(p=>{p.a.g.visible=(lvOf(p.t.y)===2)===(level===2);});
 const clock=Date.now()/1000;
 if(ROOF.on){snow.position.y=RY;musicTick();
  sprays.forEach(s=>{const P=s.P;s.D.forEach((d,i)=>{d.ph+=dt*.9*d.v;if(d.ph>1)d.ph-=1;const u=d.ph,r=s.r*u;P[i*3]=s.x+Math.cos(d.a)*r;P[i*3+1]=s.y+s.h*4*u*(1-u)-u*.3;P[i*3+2]=s.z+Math.sin(d.a)*r;});s.pts.geometry.attributes.position.needsUpdate=true;});
  for(let k=0;k<20;k++){const i=(Math.random()*HB)|0;hbP[i*3]=rnd(HYDRO.x0,HYDRO.x1);hbP[i*3+2]=rnd(HYDRO.z0,HYDRO.z1);}for(let i=0;i<HB;i++)hbP[i*3+1]=.07+Math.abs(Math.sin(TT*7+i))*.05;HYDRO.geo.attributes.position.needsUpdate=true;
  ROOF.mist.forEach(o=>{o.life+=dt*.5;if(o.life>1){o.life=0;o.x=rnd(-2.4,2.4);}const L=o.life;o.s.position.set(o.x,RY+.3+L*1.6,ROOF.mistZ-L*.8);o.s.scale.setScalar(.8+L*1.8);o.s.material.opacity=Math.sin(L*Math.PI)*.22;o.s.material.color.setScalar(.6+.4*shared.lite.value);});
  // 반려동물
  {const D=PETS.dog,[x,z,yaw]=pathAt(D.P,clock*1.15);D.g.position.set(x,0,z);D.g.rotation.y=yaw;D.ph+=dt*11;D.legs.forEach((l,i)=>l.rotation.x=Math.sin(D.ph+(i===0||i===3?0:Math.PI))*.55);D.tail.rotation.z=Math.sin(TT*14)*.6;D.body.position.y=Math.abs(Math.sin(D.ph))*.02;}
  {const C=PETS.cat,cyc=Math.floor(clock/80),tt=clock%80,walk=tt<52,d=(cyc*52+Math.min(tt,52))*.5,[x,z,yaw]=pathAt(C.P,d);C.g.position.set(x,0,z);C.g.rotation.y=yaw;C.nap=!walk;
   if(walk){C.ph+=dt*8;C.legs.forEach((l,i)=>l.rotation.x=Math.sin(C.ph+(i===0||i===3?0:Math.PI))*.45);C.body.scale.set(1,1,1);C.head.rotation.x=0;C.tail.rotation.x=-.4+Math.sin(TT*2)*.15;}
   else{C.legs.forEach(l=>l.rotation.x=1.3);C.body.scale.set(1,.62,1);C.head.rotation.x=.5;C.tail.rotation.x=-1.4;}}
  // 별똥별
  if(nightF>.35&&level===2){STAR.next-=dt;if(STAR.next<=0&&STAR.t<0){STAR.next=rnd(18,40);STAR.t=0;const az=Math.random()*6.283,el=rnd(.55,1.0),dir=new THREE.Vector3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));
   STAR.a=camera.position.clone().addScaledVector(dir,260);STAR.a.y-=RY;STAR.v=new THREE.Vector3(-Math.sin(az),-.35,Math.cos(az)).multiplyScalar(140);STAR.wishUntil=TT+6;}}
  if(STAR.t>=0){STAR.t+=dt;const h=STAR.a.clone().addScaledVector(STAR.v,STAR.t),tl=h.clone().addScaledVector(STAR.v,-.22),P=STAR.line.geometry.attributes.position.array;P[0]=h.x;P[1]=h.y;P[2]=h.z;P[3]=tl.x;P[4]=tl.y;P[5]=tl.z;STAR.line.geometry.attributes.position.needsUpdate=true;
   STAR.line.material.opacity=Math.sin(Math.min(1,STAR.t/1.1)*Math.PI);if(STAR.t>1.1){STAR.t=-1;STAR.line.material.opacity=0;}}
  // 수영·안마·폭포
  const mv=Math.hypot(pos.x-RP.lx,pos.z-RP.lz)>.002;
  if(cur===THERM&&pos.z<LANES.z1&&mv){RP.swim=Math.min(1,RP.swim+dt*4);}else RP.swim=Math.max(0,RP.swim-dt*3);
  if(RP.swim>0){me.body.rotation.x=1.35*RP.swim;me.body.position.y=.38*RP.swim;me.arms[0].rotation.x=Math.sin(TT*6)*2.4*RP.swim;me.arms[1].rotation.x=Math.sin(TT*6+Math.PI)*2.4*RP.swim;}
  const inHydro=cur===THERM&&pos.x>HYDRO.x0&&pos.z>HYDRO.z0&&pos.z<HYDRO.z1;if(inHydro){camera.position.x+=rnd(-.012,.012);camera.position.y+=rnd(-.012,.012);if(!RP.hydroIn)showNotice('💆 Hydromassage…\nLes jets dénouent vos épaules',3000,'cold');if(Math.random()<dt*6)burble(.07,2);}RP.hydroIn=inHydro;
  const inFall=cur===THERM&&Math.abs(pos.x)<FALL.x1&&pos.z>TZ1-1.6;if(inFall&&!RP.fallIn)showNotice('💦 Sous la cascade…\nL’eau vous masse les épaules',3000,'cold');RP.fallIn=inFall;
 }else ROOF.mist.forEach(o=>{o.s.material.opacity=0;});
 RP.lx=pos.x;RP.lz=pos.z;
 RP.chk-=dt;if(RP.chk>0)return;RP.chk=.25;
 // 버튼 보이기
 const lv=level,in1F=lv===0&&inBldg(pos.x,pos.z),free=started&&!lockMove()&&!SLIDE.ride;
 $('elvBtn').classList.toggle('show',free&&!!elvNear());$('elvBtn').textContent=lv===2?'🛗 Ascenseur':'🛗 엘리베이터';
 $('ppBtn').classList.toggle('show',free&&ppSlotNear()>=0);
 $('eggBtn').classList.toggle('show',free&&FUN.eggs>0&&!!eggTarget());$('eggBtn').textContent=lv===2?`🥚 Casser un œuf (${FUN.eggs})`:`🥚 머리로 계란 깨기 (${FUN.eggs})`;
 $('scrubBtn').classList.toggle('show',free&&lv===0&&Math.hypot(pos.x-28.6,pos.z-24.4)<2.8);
 $('tvBtn').classList.toggle('show',free&&lv===-1&&Math.hypot(pos.x,pos.z-50.5)<6&&pos.z>44);
 $('exitBtn').classList.toggle('show',free&&in1F&&Math.hypot(pos.x-EXIT.x,pos.z-EXIT.z)<1.9);
 const pet=petNear();$('petBtn').classList.toggle('show',free&&!!pet);if(pet)$('petBtn').textContent=pet.cat?'🐾 Caresser Minou':'🐾 Caresser Baguette';
 $('wishBtn').classList.toggle('show',free&&lv===2&&TT<STAR.wishUntil&&pos.x>DECK.x0-1&&pos.z<DECK.z1+1&&pos.z>DECK.z0-1);
 chalTick();
 // 토마토: 튼트리인가?
 if(lv===2&&TT>RP.tomT){const pl=PLANTS.find(p=>Math.hypot(p.x-pos.x,p.z-pos.z)<1.3);if(pl){RP.tomT=TT+25;bubbleAt(pl.x,RY+2.2,pl.z,'Teuntri… ?');popText('🍅 …Serait-ce Teuntri ?');}}}
$('petBtn').onclick=()=>{const p=petNear();if(!p)return;const q=p.g.position;bubbleAt(q.x,RY+1.0,q.z,'♥');
 if(p.cat){voice([['i',.08],['a',.14],['o',.3]],rnd(560,640),.1,0);if(ok()){const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=180;const g=AC.createGain();g.gain.value=0;const t=AC.currentTime;
   for(let k=0;k<30;k++)g.gain.setValueAtTime(k%2?.02:.18,t+.4+k*.05);g.gain.setValueAtTime(0,t+1.95);s.connect(f);f.connect(g);g.connect(master);s.start(t+.4);s.stop(t+2);}popText(p.nap?'Minou ronronne en dormant… 💤💕':'Minou ronronne… 💕');}
 else{voice([['a',.07]],rnd(260,300),.14,0);setTimeout(()=>voice([['a',.07]],rnd(270,310),.14,0),220);popText('Baguette remue la queue ! 🐾');}};
$('wishBtn').onclick=()=>{STAR.wishUntil=0;chimeSnd(.08);popText('🌠 Vœu formulé… c’est un secret !');};
function roofHud(){const fr=(a,b)=>[a,b];
 if(cur===THERM){if(pos.z<LANES.z1)return fr('Les Thermes · Couloir de nage','Nagez ! · 38℃');if(pos.x>HYDRO.x0&&pos.z>HYDRO.z0)return fr('Les Thermes · Hydromassage','Les jets massent votre dos');if(Math.abs(pos.x)<FALL.x1&&pos.z>TZ1-1.6)return fr('Les Thermes · Cascade','L’eau tombe sur vos épaules');return fr('Les Thermes de Nogon · 38℃',`Immergé depuis ${fmt(soakT)} · eau de source chaude`);}
 if(lying&&lying.roof)return fr('Belvédère des étoiles',nightF>.35?'Regardez le ciel… une étoile filante ?':'Revenez à la nuit tombée pour les étoiles');
 if(Math.hypot(pos.x-EFL[3].H[0],pos.z-EFL[3].H[1])<2.5)return fr('Ascenseur','Toit-terrasse · 23ᵉ étage');
 if(pos.x>SERRE.x0&&pos.x<SERRE.x1&&pos.z>SERRE.z0&&pos.z<SERRE.z1)return fr('La Serre','Tomates du toit · ça sent l’été');
 if(pos.x>DECK.x0-.5&&pos.z<DECK.z1+.5&&pos.z>DECK.z0-.5)return fr('Belvédère des étoiles','Allongez-vous sur un transat');
 const p=petNear();if(p)return fr(p.cat?'Minou le chat':'Baguette le chien',p.cat?(p.nap?'Il fait la sieste… chut':'Il se promène dans le jardin'):'Il fait le tour des Thermes');
 if(pos.z>TZ0-3&&pos.z<TZ1+3&&Math.abs(pos.x)<TX1+3)return fr('Les Thermes de Nogon','Entrez dans l’eau · 38℃');
 return fr('Toit-terrasse · Jardin à la française','Musique : valse de Nogon · 23ᵉ étage');}
function xHud(){if(ELV.on){const d=ELV.disp,F=ELV.at;if(level===2)return ['Ascenseur',ELV.ph==='ride'?`${ELV.arrow>0?'▲':'▼'} ${d}`:ELV.ph==='choose'?'Choisissez un étage':'Toit-terrasse · 23ᵉ étage'];
  return ['🛗 엘리베이터',ELV.ph==='ride'?`${ELV.arrow>0?'▲ 올라가는 중':'▼ 내려가는 중'} · ${d==='R'?'옥상':d==='B1'?'지하 1층':d+'층'}`:ELV.ph==='choose'?'층을 선택하세요':F.num===-1?'지하 1층':`${F.num}층`];}
 if(PP.on)return ['🏓 탁구',`나 ${PP.score[0]} : ${PP.score[1]} ${PP.mode==='npc'?'아주머니':PP.oppName} · 5점 먼저`];
 if(level===2)return roofHud();return null;}
function nearLounger(){let best=null,bd=1.2;LOUNGE_MATS.forEach(m=>{const d=Math.hypot(pos.x-m.x,pos.z-m.z);if(d<bd){bd=d;best=m;}});return best;}
