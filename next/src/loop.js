// ================= loop =================
const ray=new THREE.Raycaster();const tgt=new THREE.Vector3(),dirV=new THREE.Vector3();
let last=performance.now(),TT=0,bloopT=0,hudT=0,tvT=0,crT=0,chimeT=5,warnedClothes=false,curRoom=null,heatT=0;
const roomAt=(x,z)=>level===-1?rooms.find(r=>x>Math.min(r.x0,r.x1)+.2&&x<Math.max(r.x0,r.x1)-.2&&z>Math.min(r.z0,r.z1)+.2&&z<Math.max(r.z0,r.z1)-.2)||null:null;
const levelY=lv=>lv===-1?Y1:lv===1?UH:lv===2?RY:0;
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now; // 첫 프레임은 now<last라 음수가 될 수 있음 → 0으로(음수면 전광판 재질이 비고 물 셰이더가 깨졌음)
 TT+=dt;shared.t.value=TT;
 updateSky(hourNow());
 // ---- movement ----
 let moving=false;
 if(started&&!peelOpen&&!kioskOpen&&!SLIDE.ride&&!lockMove()){
  let fw=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;
  let st=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
  if(keys.ArrowLeft)camYaw+=1.8*dt;if(keys.ArrowRight)camYaw-=1.8*dt;
  const l=Math.hypot(fw,st);if(l>1){fw/=l;st/=l;}
  if(l>.08){
   if(lying)lying=null;
   if(SIT.on){SIT.on=null;$('sitBtn').textContent='🪑 앉기';}
   moving=true;const sp=cur?poolSp():3.2; // 2026-12-22 다이앤: 조금 빠르게(2.8→3.2)
   const mx=-Math.sin(camYaw)*fw+Math.cos(camYaw)*st,mz=-Math.cos(camYaw)*fw-Math.sin(camYaw)*st;
   let nx=pos.x+mx*sp*dt,nz=pos.z+mz*sp*dt;
   const was=stairAt(pos.x,pos.z),nowS=stairAt(nx,nz);
   if(nowS&&nowS!==was&&!nowS.canEnter(pos,level)){nx=pos.x;nz=pos.z;}
   const s2=stairAt(nx,nz);
   if(s2){[nx,nz]=s2.clamp(nx,nz);}
   else{[nx,nz]=collide(nx,nz);
    if(level===0&&!inBldg(nx,nz))[nx,nz]=campusClamp(nx,nz);}   // 마당 + 날개채 안(campus.js)
   pos.x=nx;pos.z=nz;
   faceYaw=angLerp(faceYaw,Math.atan2(mx,mz),Math.min(1,dt*10));
  }
 }
 const onS=stairAt(pos.x,pos.z);
 if(onS){pos.y=onS.y(pos.x,pos.z);level=pos.y<onS.mid?onS.lo:onS.hi;}else{pos.y=levelY(level);if(level===0)pos.y+=campusY(pos.x,pos.z);}
 if(SLIDE.ride)slideRide(dt);
 trainFrame(dt);
 const outdoor=level===0&&!inBldg(pos.x,pos.z)&&!onS;
 const p=((level===0&&!onS&&pos.y<.3)||(level===2&&!ELV.on))?(pools.find(q=>(q.lv||0)===level&&inPool(q,pos.x,pos.z))||null):null;
 if(p!==cur){if(p&&!cur){splash();soakT=0;if(p.juice)setTimeout(()=>showNotice('내가 오렌지 쥬스가 되어가는 기분이다.',3200,'juice'),350);else if(me.outfit==='clothes'&&!warnedClothes){warnedClothes=true;setTimeout(()=>popText(level===2?'Oups, entré tout habillé…':'앗, 옷 입은 채로 들어왔어요…'),400);}}
  cur=p;$('soak').style.opacity=p?1:0;}
 if(cur)soakT+=dt;
 // rooms (B1)
 const room=roomAt(pos.x,pos.z);
 if(room!==curRoom){curRoom=room;
  if(room&&room.key==='love'){showNotice('🔥 으아아 뜨거워라~!\n가슴도 발바닥도 폐도 땀구멍도 눈물샘까지\n활활 타오른다!',4200,'love');}
  const tint=$('tint');const TINT={kiln:'radial-gradient(ellipse at center,rgba(255,120,40,.08),rgba(255,90,20,.42))',love:'radial-gradient(ellipse at center,rgba(255,60,80,.12),rgba(200,0,40,.5))',salt:'radial-gradient(ellipse at center,rgba(255,170,160,.06),rgba(255,140,130,.32))',hinoki:'radial-gradient(ellipse at center,rgba(255,220,150,.04),rgba(240,200,120,.28))',jade:'radial-gradient(ellipse at center,rgba(120,255,190,.04),rgba(60,200,140,.3))'};
  if(room&&TINT[room.key]){tint.style.background=TINT[room.key];tint.style.opacity=1;}else tint.style.opacity=0;
  $('steamOv').style.opacity=room&&room.key==='wet'?1:0;
  canvas.style.filter=room&&room.key==='love'?'url(#heat) saturate(1.3)':'';}
 if(curRoom&&curRoom.key==='love'){heatT+=dt;if(heatT>.08){heatT=0;const ht=$('heatT');ht&&ht.setAttribute('seed',String((Math.random()*100)|0));}}
 if(curRoom&&curRoom.key==='wet'){scene.fog.color.setRGB(.86,.9,.92);scene.fog.near=.3;scene.fog.far=7;}else if(level===-1){scene.fog.near=30;scene.fog.far=220;}else{scene.fog.near=30;scene.fog.far=220;}
 // ---- avatar ----
 sink+=((cur?-.55:0)-sink)*Math.min(1,dt*4);
 me.g.position.set(pos.x,pos.y+sink,pos.z);
 if(lying){me.g.rotation.y=0;me.body.rotation.x+=(-Math.PI/2-me.body.rotation.x)*Math.min(1,dt*6);me.body.position.set(0,.36+(lying.dy||0),.3);}
 else{me.g.rotation.y=faceYaw;me.body.rotation.x+=(0-me.body.rotation.x)*Math.min(1,dt*8);me.body.position.set(0,0,0);}
 me.soak=!!cur;campusFrame(dt);b1Frame(dt);if(SIT.on)me.g.position.set(pos.x,pos.y,pos.z);showerFrame(dt);hjFrame(dt);bathPathFrame(dt); // 앉은 자리 높이(평상 등)는 campusFrame이 정함
 ramenFrame(dt);dineFrame(dt);restFrame(dt);bodyFrame(dt);coFrame(dt);seshFrame(dt);theatreFrame(dt);lightsFrame(dt);nxReliefFrame();animWalk(me,moving&&!cur,dt);dine2Frame(dt);frontFrame(dt,moving);staffFrame(dt);if(!moving&&cur)me.body.position.y=Math.sin(TT*.9)*.02;qeFrame(dt);
 // ---- camera ----
 tgt.set(pos.x,pos.y+(lying?.5:(cur?.55:1.15)),pos.z);
 dirV.set(Math.sin(camYaw)*Math.cos(camPitch),Math.sin(camPitch),Math.cos(camYaw)*Math.cos(camPitch));
 ray.set(tgt,dirV);ray.far=camDist;const hits=ray.intersectObjects(blockers,false);
 const want=hits.length?Math.max(.5,hits[0].distance-.3):camDist;
 camDistNow+=(want-camDistNow)*Math.min(1,dt*(want<camDistNow?20:4));
 camera.position.copy(tgt).addScaledVector(dirV,camDistNow);
 const minY=(onS?pos.y:levelY(level))+.25;if(camera.position.y<minY)camera.position.y=minY;
 if(curRoom){const r=curRoom,cp=camera.position;cp.x=Math.max(Math.min(r.x0,r.x1)+.3,Math.min(Math.max(r.x0,r.x1)-.3,cp.x));cp.z=Math.max(Math.min(r.z0,r.z1)+.3,Math.min(Math.max(r.z0,r.z1)-.3,cp.z));cp.y=Math.min(cp.y,Y1+RH-.25);}
 else if(level===-1&&!onS)camera.position.y=Math.min(camera.position.y,-.55);
 else if(level===0&&inBldg(pos.x,pos.z)&&!onS)camera.position.y=Math.min(camera.position.y,ceilY(pos.x,pos.z)-.3);
 else if(level===1&&pos.x<-15&&pos.z>RXN.z0&&pos.z<RXN.z1)camera.position.y=Math.min(camera.position.y,UH+RXN.hc-.25);
 else if(level===1&&!onS)camera.position.y=Math.min(camera.position.y,H2-.3);
 camera.lookAt(tgt);
 sky.position.copy(camera.position);if(window.mtGrp){mtGrp.position.x=camera.position.x;mtGrp.position.z=camera.position.z;} // 먼 산은 하늘처럼 따라와서 가까워지지 않음
 // ---- doors (open for anyone nearby on that floor) ----
 const people=[[pos.x,pos.z,level]];NET.peers.forEach(pp=>people.push([pp.px,pp.pz,lvOf(pp.t.y)]));walkers.forEach(w=>people.push([w.a.g.position.x,w.a.g.position.z,0]));
 sdoors.forEach(d=>{let want=0;for(const q of people){if(q[2]===d.lv&&Math.abs(q[0]-d.cx)<2.2&&Math.abs(q[1]-d.cz)<2.6){want=1;break;}}if(d.lock)want=0;d.open+=(want-d.open)*Math.min(1,dt*(want?3.5:2));if(d.ax==='z')d.g.position.z=d.c0+d.k*(.8+1.55*d.open);else d.g.position.x=d.k*(.8+1.55*d.open);});
 doors.forEach(d=>{let want=0;if(!d.locked)for(const q of people){if(q[2]===d.lv&&Math.hypot(q[0]-d.cx,q[1]-d.cz)<1.9){want=1;break;}}d.open+=(want-d.open)*Math.min(1,dt*(want?5:2.5));d.piv.rotation.y=d.base+d.sgn*d.open*Math.PI*.5;});
 // ---- 626호 ----
 const labD=level===1?Math.hypot(pos.x-LAB.sx,pos.z-LAB.sz):99;
 if(false&&labD<2.1&&labState===0)labTrigger(); // 🧪 개방 시험 중엔 잠김 안내 끔
 else if(labD>3.2&&labState){labState=0;hideAsk();}
 // ---- effects ----
 const sf=.55+.45*(1-dayF);
 if(window.nxGlowFrame)nxGlowFrame();
 steam.forEach(o=>{o.life+=dt*o.sp;if(o.life>1){o.life=0;if(o.p){const [x,z]=randInPool(o.p);o.x=x;o.z=z;}}const L=o.life;
  if(o.kind===1){o.s.position.set(o.x+o.drift*L,.2+L*1.4,o.z+L*.6);o.s.scale.setScalar(.6+L*1.6);o.s.material.opacity=Math.sin(L*Math.PI)*.3;}
  else if(o.kind===2){o.s.position.set(o.x+o.drift*L*3,1+L*9,o.z+L*3);o.s.scale.setScalar(5+L*10);o.s.material.opacity=Math.sin(L*Math.PI)*.28;}
  else if(o.kind===3){o.s.position.set(o.x+o.drift*L,Y1+.3+L*2.5,o.z);o.s.scale.setScalar(1.4+L*2.4);o.s.material.opacity=Math.sin(L*Math.PI)*.4;o.s.material.color.setScalar(1);return;}
  else{o.s.position.set(o.x+o.drift*L+Math.sin(TT*.5+o.x)*.2*L,.15+L*2.6,o.z+Math.cos(TT*.4+o.z)*.2*L);o.s.scale.setScalar(1.1+L*2.6);o.s.material.opacity=Math.sin(L*Math.PI)*NX_SA*sf;}
  o.s.material.color.setScalar(.5+.5*shared.lite.value);});sbUpdate();
 for(let k=0;k<14;k++){const i=(Math.random()*BN)|0;const [x,z]=randInPool(tp);bPos[i*3]=x;bPos[i*3+2]=z;}
 for(let i=0;i<BN;i++)bPos[i*3+1]=.07+Math.abs(Math.sin(TT*6+i))*.03;
 bGeo.attributes.position.needsUpdate=true;
 updMandarins(dt);farmFrame(dt,now);roamFrame(dt);nbFrame(dt);rpFrame(dt);v4Frame(dt);displayFrame(dt);g41Frame(dt);sky41Frame(dt);chatFrame(dt);if(peelOpen)peelTick(dt);
 fans.forEach(f=>{f.blades.rotation.z-=dt*22;f.head.rotation.y=Math.sin(TT*.5+f.ph)*.8;});
 chimes.forEach((c,i)=>{c.rotation.z=Math.sin(TT*1.3+i)*.08;c.rotation.x=Math.sin(TT*.9+i*2)*.05;});
 snow.visible=snowOn&&(outdoor||level===2)&&!(level===0&&pos.x>61.4&&pos.x<84.6&&pos.z>35&&pos.z<73.6);   // 소극장 안은 눈 숨김
 if(snow.visible){for(let i=0;i<SN;i++){let y=sPos[i*3+1]-sSp[i]*dt;let x=sPos[i*3]+Math.sin(TT+i)*.25*dt;let z=sPos[i*3+2];
  if(y<0)y=22;if(x-pos.x>35)x-=70;if(x-pos.x<-35)x+=70;if(z-pos.z>35)z-=70;if(z-pos.z<-35)z+=70;sPos[i*3]=x;sPos[i*3+1]=y;sPos[i*3+2]=z;}
  sGeo.attributes.position.needsUpdate=true;snow.material.color.setScalar(.55+.45*shared.lite.value);}
 netFrame(dt,now);
 // ---- NPCs ----
 guests.forEach(G=>{if(G.pose!=='lie')G.a.g.position.y=G.base+Math.sin(TT*.8+G.phase)*.03;G.next-=dt;if(G.next<0){G.next=rnd(20,55);if(started)guestSay(G);}});
 const clock=Date.now()/1000;
 walkers.forEach(w=>{const d=(w.rev?-1:1)*clock*w.v+w.o;const [x,z,yaw]=pathAt(w.P,d);w.a.g.position.set(x,w.kid?Math.abs(Math.sin(clock*9+w.o))*.12:0,z);w.a.g.rotation.y=yaw+(w.rev?Math.PI:0);animWalk(w.a,true,dt,w.kid?16:8);
  w.next-=dt;if(w.next<0){w.next=rnd(18,40);if(w.kid&&started&&level===0){const d2=Math.hypot(x-pos.x,z-pos.z);if(d2<25){bubbleAt(x,1.4,z,'꺄르르~');const v=new THREE.Vector3(x-camera.position.x,0,z-camera.position.z).normalize();giggle(v.x*Math.cos(camYaw)-v.z*Math.sin(camYaw),.12*(1-d2/25));}}}});
 npcAvoid(dt);   // NPC가 나·다른 NPC를 비켜 감(crowd.js)
 for(let i=pops.length-1;i>=0;i--){const o=pops[i];o.life+=dt/2.6;o.s.position.y=o.y0+o.life*.7;o.s.material.opacity=o.life<.15?o.life/.15:Math.max(0,1-(o.life-.15)/.85);if(o.life>=1){scene.remove(o.s);o.s.material.dispose();pops.splice(i,1);}}
 tvT-=dt;if(tvT<0){tvT=.12;drawTVch(TT);}
 if(rA.pl)rA.pl.intensity=1.6+Math.sin(TT*7)*.25+Math.sin(TT*13)*.15;
 if(rB.pl)rB.pl.intensity=1.5+Math.sin(TT*3)*.4;
 // ---- audio ----
 if(AC){const at=AC.currentTime;
  const inside=(!outdoor||(level===0&&!!campusZone(pos.x,pos.z)))&&level!==2;   // 한옥 날개채 안도 실내 소리
  const lpf=cur?650:(level===-1?(curRoom?320:420):(inside?1300+7000*pathNear():16000));soakLP.frequency.setTargetAtTime(lpf,at,.35);
  const dw=me.g.position.distanceTo(wfPos);wfGain.gain.setTargetAtTime(.85*Math.pow(Math.max(0,1-dw/32),2),at,.2);
  sfxLoad();const db=Math.hypot(pos.x-BIG.x,pos.z-(-75)),bv=Math.max(0,Math.min(1,1-(db-25)/90));bigGain.gain.setTargetAtTime(sfxLoop('fall',.7*bv)?0:.75*bv,at,.3);
  humGain.gain.setTargetAtTime(level===-1?.05:0,at,.5);
  let fd=99;if(level===0&&inBldg(pos.x,pos.z))fans.forEach(f=>{fd=Math.min(fd,Math.hypot(pos.x-f.g.position.x,pos.z-f.g.position.z));});
  const fv=Math.max(0,1-fd/7)*.09;fanGain.gain.setTargetAtTime(fv,at,.3);fanGain.__lfo.gain.setTargetAtTime(fv*.35,at,.3);
  let sd=99;if(level===0)spouts.forEach(s=>{sd=Math.min(sd,Math.hypot(pos.x-s.x,pos.z-s.z));});const tv=Math.max(0,1-sd/6);trickGain.gain.setTargetAtTime(sfxLoop('spout',.45*tv)?0:.12*tv,at,.3);   // 물대에서 탕으로 졸졸
  const wet=!!(curRoom&&curRoom.key==='wet');hissGain.gain.setTargetAtTime(sfxLoop('steam',wet?.14:0)?0:(wet?.05:0),at,.4);   // 습식사우나 김
  let mid=0;if(cur&&!SIT.on){const k=cur.type==='rect'?Math.max(Math.abs(pos.x-cur.x)/(cur.w/2),Math.abs(pos.z-cur.z)/(cur.d/2)):Math.hypot(pos.x-cur.x,pos.z-cur.z)/cur.r;mid=Math.max(0,1-k/.85);}
  sfxLoop('soak',.3*mid,true);                                                        // 탕 가운데쯤의 작은 보글
  sfxLoop('boil',level===0&&inBldg(pos.x,pos.z)?.3*Math.max(0,1-Math.hypot(pos.x,pos.z-73)/16):0);   // 노곤 우걱우걱 주방
  const dt2=Math.hypot(pos.x-tp.x,pos.z-tp.z);bloopT-=dt;if(bloopT<0){
   let nearE=99;if(outdoor)pools.forEach(q=>{nearE=Math.min(nearE,Math.max(0,edgeDist(q,pos.x,pos.z)));});
   if(cur===tp){bloopT=rnd(.03,.12);burble(.11,(Math.random()*3|0)+1);}
   else if(cur){bloopT=rnd(.25,.9);burble(.09,(Math.random()*3|0)+2,Math.random()<.4);}
   else if(outdoor&&dt2<9){bloopT=rnd(.05,.2);bloop(.09*(1-dt2/9));}
   else if(nearE<8){bloopT=rnd(.4,1.4)*(1+nearE/4);burble(.06*(1-nearE/8),(Math.random()*3|0)+1,Math.random()<.5);}
   else bloopT=.5;}
  crT-=dt;if(crT<0){crT=rnd(.05,.4);if(curRoom&&curRoom.key==='kiln')crackle(.12);}
  chimeT-=dt;if(chimeT<0){chimeT=rnd(6,15);const dc=Math.hypot(pos.x,pos.z-27);if(level===0&&dc<40)chimeSnd((inBldg(pos.x,pos.z)?.025:.07)*Math.max(.25,1-dc/40));}}
 // ---- HUD ----
 hudT-=dt;if(hudT<0){hudT=.25;
  const in1F=level===0&&inBldg(pos.x,pos.z)&&!onS;
  const lockerNear=lockerNearFn();
  const kioNear=level===0&&Math.hypot(pos.x-KIO.x,pos.z-KIO.z)<2;$('kioskBtn').classList.toggle('show',kioNear);$('dressBtn').classList.toggle('show',lockerNear);if(lockerNear)updDress();
  const shopNear=!cur&&shops.some(s=>s.lv===level&&Math.hypot(pos.x-s.x,pos.z-s.z)<s.r&&(level===-1||outdoor||s.k==='wing'));
  $('shopBtn').classList.toggle('show',shopNear);{const M=$('menu'),o=M.dataset.own;if(M.classList.contains('show')&&((o==='shop'&&!shopNear)||(o==='dine'&&!dCounter())||(o==='sesh'&&!SESH.on&&Math.hypot(pos.x-BELL.x,pos.z-BELL.z)>4)))M.classList.remove('show');}
  const mat=nearMat();$('lieBtn').classList.toggle('show',!!(mat||lying));$('lieBtn').textContent=lying?'🛏 일어나기':'🛏 눕기';
  $('peelBtn').classList.toggle('show',cur===juiceP&&!peelOpen&&mandarins.some(m=>m.active));
  const inSS=outdoor&&pos.x>SS.x0&&pos.x<SS.x1+1&&pos.z>SS.z0;const bellNear=outdoor&&Math.hypot(pos.x-BELL.x,pos.z-BELL.z)<2.3;$('bellBtn').classList.toggle('show',bellNear);
  let pl='노곤',sb='';
  const xh=trainHud()||xHud();if(xh){pl=xh[0];sb=xh[1];}
  else if(cur===juiceP&&!mandarins.some(m=>m.active||m.fly)){pl=`${cur.name} · ${cur.temp}`;sb=FARM.active?'귤 농부 아저씨 등장!':'귤이 다 떨어졌어요… 곧 귤 농부 아저씨가 와요';}
  else if(cur){pl=`${cur.name} · ${cur.temp}`;sb=soakT>180?`담근 지 ${fmt(soakT)} · 슬슬 나와서 우유 한 잔 어때요?`:`담근 지 ${fmt(soakT)} · ${cur.desc}`;}
  else if(onS){pl='계단';sb=onS===STAIRS[0]?(level===0?'내려가면 찜질방이에요':'올라가면 1층 로비예요'):(level===0?'2층: 거창 휴게실(수면실·안마의자·오락기)':'내려가면 1층 로비예요');}
  else if(level===1){const r=f2Hud();pl=r[0];sb=r[1];}
  else if(in1F){const r=f1Hud();pl=r[0];sb=r[1];}
  else if(level===-1){if(curRoom){pl=curRoom.name.includes('·')?curRoom.name:curRoom.name;sb=curRoom.sub;}else{pl='지하 · 찜질방';sb=lying?'목침 베고 누워 있어요':mat?'매트에 누울 수 있어요':shopNear?'식혜에 맥반석 계란이죠':'방 6개 · 매트 · 매점 · TV';}}
  else if(level===0&&campusZone(pos.x,pos.z)){const z=campusZone(pos.x,pos.z),g=GATES.some(G=>Math.abs(pos.x-G.x)<2.5&&pos.z>G.z0-1.5&&pos.z<G.z1+1.5);
   if(z.k==='link'){pl='유리 복도';sb='끝에 한옥 탈의실이 있어요';}
   else if(z.k==='change'){pl='한옥 · 탈의실';sb=g?(me.outfit==='towel'?'게이트 너머가 탕이에요 · 되돌아가면 내 옷':'게이트를 지나면 수건 차림이 돼요'):CAMPUS.towels===0?'입구 카운터에서 수건을 받아요':`수건 ${CAMPUS.towels}장 · 바로 앞 게이트는 마당 탕, 안쪽 게이트는 실내탕`;}
   else if(z.k==='bath'){pl='한옥 · 실내탕';sb='열탕 갔다 냉탕, 샤워는 벽 쪽 거울 앞';}
   else if(z.k==='sauna'){if(pos.x<CAMPUS.saltX){pl='한옥 · 건식 사우나';sb='뜨끈한 나무 냄새 · 오래 있으면 어질어질';}else{pl='한옥 · 소금방';sb='소금 바닥에 누워 지지는 곳';}}
   else{pl='한옥 · 매점 · 쉼터';sb=shopNear?'매점이에요 · 목욕 끝엔 우유죠':'목욕 끝엔 바나나우유죠';}}
  else{let near=null,nd=3;pools.forEach(q=>{const e=edgeDist(q,pos.x,pos.z);if(e<nd){nd=e;near=q;}});
   if(inSS){pl='세신 코너';sb=bellNear?'벽에 호출벨이 있어요':'사장님이 안 보이네요…';}
   else sb=shopNear?'💃 울랄라! 스낵바 · 목욕 끝엔 우유죠':near?`앞에 ${near.name}이 있어요 · ${near.temp}`:zoneSub();
   if(!inSS)pl=zoneName();}
  $('place').textContent=pl;$('sub').textContent=sb;
  const hh=kstHour();$('timeBtn').textContent=modeI===0?`🕐 실시간 ${String(Math.floor(hh)).padStart(2,'0')}:${String(Math.floor((hh%1)*60)).padStart(2,'0')}`:`🕐 ${modes[modeI][1]}`;
 if(level===2)frTick();
 }
 renderer.render(scene,camera);perfFrame(dt);
}
