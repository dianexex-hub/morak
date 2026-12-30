// ===== 음성 채팅 (v-test): 가까이 갈 때만 들림 · 귀마개 =====
// 손님끼리 Trystero(WebRTC)로 마이크 소리를 직접 주고받는다. 서버 없음, 저장 없음.
// 켜기 버튼을 눌러야 마이크가 켜지고(기본 꺼짐), 상대 목소리는 캐릭터 거리로 작아지며 일정 거리 밖에서는 안 들린다.
// 귀마개: 아무 소리도 안 들리고 내 마이크도 끊김. 머리 위에 🎧 표시.
const VC={on:false,ear:false,stream:null,room:null,add:null,rm:null,nodes:new Map(),ears:new Map(),bus:null,
 NEAR:3,FAR:12,GAIN:1.6,mine:null,lvl:0};
// 울림 제거·자동 음량을 켜면 PC가 '통화 중'으로 보고 다른 소리를 줄이거나 끄는 일이 있어서 꺼 둠 (이어폰 권장)
const VC_MIC={echoCancellation:false,noiseSuppression:true,autoGainControl:false};
// 마이크를 켜고 끌 때 게임 소리가 멈춰 있으면 다시 켬
function vcKeepSound(){if(AC&&AC.state!=='running'&&AC.state!=='closed')AC.resume().catch(()=>{});}
function vcOk(){return !!(window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);}
function vcUI(){const v=$('voiceBtn'),e=$('earBtn'),show=NET.mode==='on';
 v.style.display=e.style.display=show?'block':'none';
 v.textContent=VC.on?'🎤 음성 끄기':'🎤 음성 켜기';v.classList.toggle('on',VC.on&&!VC.ear);
 e.textContent=VC.ear?'🎧 귀마개 빼기':'🎧 귀마개 끼기';e.classList.toggle('on',VC.ear);}
function vcBus(){if(VC.bus||!AC)return VC.bus;VC.bus=AC.createGain();VC.bus.gain.value=VC.ear?0:1;VC.bus.connect(master);return VC.bus;}
function vcApplyMic(){if(!VC.stream)return;const live=VC.on&&!VC.ear;VC.stream.getAudioTracks().forEach(t=>{t.enabled=live;});}
function vcEarIcon(p,on){if(!p||!p.a)return;
 if(on&&!p.earSpr){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='46px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🎧',32,34);
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.set(.34,.34,1);s.position.set(0,2.3,0);s.renderOrder=20;s.userData.dyn=1;p.a.g.add(s);p.earSpr=s;}
 if(p.earSpr)p.earSpr.visible=!!on;}
function vcSendEar(){if(VC.earAct)try{VC.earAct.send({e:VC.ear?1:0});}catch(_){}}
// 다른 손님 스트림 받기
function vcGot(stream,info){
 const inf=(info&&typeof info==='object')?info:{peerId:info};
 const id=inf.userId||inf.peerId;
 vcDrop(id);
 try{const a=new Audio();a.srcObject=stream;a.muted=true;a.play&&a.play().catch(()=>{}); // 크롬은 오디오 태그에 붙여야 흐름
  if(!AC||!vcBus())return;const src=AC.createMediaStreamSource(stream),g=AC.createGain(),pan=AC.createStereoPanner?AC.createStereoPanner():null;g.gain.value=0;
  src.connect(g);if(pan){g.connect(pan);pan.connect(VC.bus);}else g.connect(VC.bus);
  VC.nodes.set(id,{src,g,pan,a,stream});}catch(e){}}
function vcDrop(id){const n=VC.nodes.get(id);if(!n)return;try{n.src.disconnect();n.g.disconnect();n.pan&&n.pan.disconnect();n.a.srcObject=null;}catch(_){}VC.nodes.delete(id);}
// 거리에 따라 크기 조절 (0.1초마다)
function vcTick(){
 if(NET.mode!=='on'||!AC)return;
 if(VC.stream)vcKeepSound();
 NET.peers.forEach((p,id)=>vcEarIcon(p,!!VC.ears.get(id)));
 VC.nodes.forEach((n,id)=>{const p=NET.peers.get(id);let k=0,pv=0;
  if(p&&p.a&&!VC.ear&&!VC.ears.get(id)){const g=p.a.g.position,m=me.g.position,dx=g.x-m.x,dz=g.z-m.z,d=Math.hypot(dx,dz);
   k=Math.max(0,Math.min(1,1-(d-VC.NEAR)/(VC.FAR-VC.NEAR)));k=k*k;
   if(Math.abs(g.y-m.y)>2.5)k*=.2; // 다른 층은 작게
   if(d>.01){const vx=dx/d,vz=dz/d;pv=Math.max(-1,Math.min(1,vx*Math.cos(camYaw)-vz*Math.sin(camYaw)))*.8;}}
  n.g.gain.setTargetAtTime(k*VC.GAIN,AC.currentTime,.08);if(n.pan)n.pan.pan.setTargetAtTime(pv,AC.currentTime,.08);});
 // 내가 말하는 중이면 버튼에 불빛
 if(VC.an){const d=VC.anBuf;VC.an.getByteTimeDomainData(d);let m=0;for(let i=0;i<d.length;i++)m=Math.max(m,Math.abs(d[i]-128));$('voiceBtn').classList.toggle('talk',VC.on&&!VC.ear&&m>14);}}
setInterval(vcTick,100);
// 방에 연결될 때마다 online.js가 부른다 (Trystero 구독은 여러 개를 함께 쓸 수 있고, onPeerJoin은 이미 있는 손님도 다시 알려 줌)
function voiceAttach(room){
 voiceDetach();VC.room=room;
 try{room.onPeerStream&&room.onPeerStream(vcGot);
  room.onPeerJoin&&room.onPeerJoin(i=>{const pid=(i&&typeof i==='object')?i.peerId:i;
   if(VC.stream&&room.addStream&&pid){try{room.addStream(VC.stream,{target:pid});}catch(_){}}setTimeout(vcSendEar,500);});
  room.onUserLeave&&room.onUserLeave(c=>{vcDrop(c.userId);VC.ears.delete(c.userId);});
  VC.earAct=room.makeAction('ear');VC.earAct.onMessage((d,c)=>{if(d)VC.ears.set(c.userId,d.e===1);});}catch(e){}
 vcUI();}
function voiceDetach(){VC.nodes.forEach((n,id)=>vcDrop(id));VC.ears.clear();VC.room=null;VC.earAct=null;vcUI();}
// 마이크를 완전히 끔 (브라우저의 녹음 표시도 꺼짐)
function vcStopMic(){VC.on=false;if(!VC.stream)return;try{VC.room&&VC.room.removeStream&&VC.room.removeStream(VC.stream);}catch(_){}
 VC.stream.getTracks().forEach(t=>t.stop());VC.stream=null;VC.an=null;$('voiceBtn').classList.remove('talk');vcKeepSound();}
function voiceLeave(){vcStopMic();voiceDetach();}
async function vcToggle(){
 if(VC.on){vcStopMic();vcUI();return;}
 if(!vcOk()){showNotice('이 주소에서는 마이크를 쓸 수 없어요');return;}
 if(VC.busy)return;VC.busy=true;
 try{const st=await navigator.mediaDevices.getUserMedia({audio:VC_MIC,video:false});
  if(!VC.room){st.getTracks().forEach(t=>t.stop());}else{VC.stream=st;VC.on=true;vcApplyMic();
   if(VC.room.addStream)VC.room.addStream(st);
   vcKeepSound();showNotice('이어폰을 끼면 울림 없이 들려요');
   if(AC){const s=AC.createMediaStreamSource(st);VC.an=AC.createAnalyser();VC.an.fftSize=512;VC.anBuf=new Uint8Array(512);s.connect(VC.an);}}
 }catch(e){vcStopMic();showNotice('마이크를 켜지 못했어요 (권한을 확인해 주세요)');}
 VC.busy=false;vcUI();}
function vcEarToggle(){VC.ear=!VC.ear;if(VC.bus)VC.bus.gain.setTargetAtTime(VC.ear?0:1,AC.currentTime,.03);vcApplyMic();vcSendEar();vcUI();}
$('voiceBtn').onclick=vcToggle;$('earBtn').onclick=vcEarToggle;
setInterval(()=>{if(NET.mode!==VC.lastMode){VC.lastMode=NET.mode;vcUI();}},500);
