// ================= online (P2P, serverless) =================
const NET={mode:'',room:null,st:null,say:null,chat:null,jz:null,jzIds:new Map(),n:1,peers:new Map(),lastSend:0,lastSent:'',lastSay:0,lastSnap:0,join:null};
const APP_ID='morak-next.v1',MAX_USERS=12;
function netUI(){const k=NET.peers.size;
 $('net').textContent=NET.mode==='on'?(k?`👥 지금 ${k+1}명 · ${NET.n}번 탕방`:`👤 ${NET.n}번 탕방 · 다른 손님 기다리는 중`):NET.mode==='connecting'?'👥 연결 중…':NET.mode==='solo'?'👤 혼자 모드 (온라인 연결 안 됨)':'';
 guests.forEach((G,i)=>{if(!G.show)G.a.g.visible=i>=k;});} // G.show: 소극장처럼 보이는 때를 따로 정하는 손님
// 계산하고 나가기: 방에서 나가고 다른 손님 화면에서도 바로 사라짐
function leaveNet(){if(typeof voiceLeave==='function')voiceLeave();const r=NET.room;NET.mode='out';NET.room=NET.st=NET.say=NET.chat=NET.jz=null;try{r&&r.leave();}catch(_){}[...NET.peers.keys()].forEach(removePeer);netUI();}
function getJoin(){return new Promise(res=>{if(window.__joinRoom!==undefined)return res(window.__joinRoom);addEventListener('net-ready',()=>res(window.__joinRoom),{once:true});setTimeout(()=>res(window.__joinRoom||null),8000);});}
function localJoin(name){
 const bc=new BroadcastChannel(APP_ID+'/'+name),id=Math.random().toString(36).slice(2),h={st:[],act:{},leave:[],join:[]};let myLast=null;
 const post=m=>bc.postMessage(Object.assign({from:id},m));
 bc.onmessage=e=>{const m=e.data;if(!m||m.from===id)return;
  if(m.t==='st')h.st.forEach(f=>f(m.v,{userId:m.from,self:false,removed:false}));
  else if(m.t==='act')(h.act[m.a]||[]).forEach(f=>f(m.v,{userId:m.from}));
  else if(m.t==='bye')h.leave.forEach(f=>f({userId:m.from}));
  else if(m.t==='hello'){if(myLast)post({t:'st',v:myLast});h.join.forEach(f=>f({peerId:m.from}));if(!m.re)post({t:'hello',re:1});}};
 setTimeout(()=>post({t:'hello'}),50);
 return {makeUserState:()=>({set:v=>{myLast=v;post({t:'st',v});return Promise.resolve();},onChange:f=>h.st.push(f)}),
  makeAction:(n)=>({send:v=>{post({t:'act',a:n,v});return Promise.resolve();},onMessage:f=>(h.act[n]=h.act[n]||[]).push(f)}),
  onUserLeave:f=>h.leave.push(f),onPeerJoin:f=>h.join.push(f),onError:()=>{},getPeers:()=>({}),leave:()=>{post({t:'bye'});bc.close();return Promise.resolve();}};
}
const isNum=v=>typeof v==='number'&&isFinite(v);
function validState(v){return !!v&&typeof v==='object'&&[v.x,v.y,v.z,v.f].every(isNum)&&Math.abs(v.x)<150&&Math.abs(v.z)<150&&v.y>-6&&v.y<75&&[0,1,2].includes(v.o)&&[0,1,2].includes(v.h)&&Number.isInteger(v.c)&&v.c>=0&&v.c<=0xffffff&&(v.w===0||v.w===1)&&(v.l===0||v.l===1)&&(v.L===undefined||validL(v.L))&&(v.n===undefined||(typeof v.n==='string'&&v.n.length<=10));}
async function startNet(){
 if(NET.mode)return;NET.mode='connecting';netUI();
 const local=/[?&]local\b/.test(location.search);
 const J=local?null:await getJoin();
 if(!local&&!J){NET.mode='solo';netUI();return;}
 NET.join=local?(name=>localJoin(name)):(name=>J({appId:APP_ID,maxUsers:MAX_USERS},name));
 joinTang(1);
}
function joinTang(n){
 [...NET.peers.keys()].forEach(removePeer);NET.n=n;
 let room;try{room=NET.join('tang-'+n);}catch(e){NET.mode='solo';netUI();return;}
 NET.room=room;NET.mode='on';NET.lastSent='';
 NET.st=room.makeUserState('av',null,{maxBytes:800,validate:v=>v===null||validState(v)});
 NET.st.onChange((v,c)=>{if(c.self)return;if(c.removed||!validState(v))removePeer(c.userId);else upsertPeer(c.userId,v);});
 NET.say=room.makeAction('say');
 NET.say.onMessage((d,c)=>remoteSay(c.userId));
 NET.chat=room.makeAction('chat');NET.chat.onMessage((d,c)=>chatRecv(d,c.userId));
 NET.jz=room.makeAction('jz');NET.jz.onMessage((d,c)=>jzRecv(d,c.userId));funNetInit(room);if(typeof voiceAttach==='function')voiceAttach(room);
 if(room.onPeerJoin)room.onPeerJoin(()=>setTimeout(jzSnap,400));
 room.onUserLeave(c=>removePeer(c.userId));
 room.onError(err=>{if(err&&err.code==='room-full'&&Object.keys(room.getPeers()).length===0&&n<30){room.leave();joinTang(n+1);}});
 netUI();
}
addEventListener('beforeunload',()=>{try{NET.room&&NET.room.leave();}catch(_){}});
function upsertPeer(id,v){let p=NET.peers.get(id);const lk=(v.L?v.L.join(','):'')+'|'+(v.n||'')+'|'+v.c;
 if(!p){const a=buildAvatar(v.c,OUTS[v.o],HEADS[v.h][0],unpackLook(v.L,v.c,v.n));p={a,t:v,px:v.x,py:v.y,pz:v.z,sink:v.w?-.55:0,o:v.o,h:v.h,c:v.c,lk,lastSay:0};a.g.position.set(v.x,v.y,v.z);a.g.rotation.y=v.f;NET.peers.set(id,p);netUI();}
 if(lk!==p.lk){p.lk=lk;p.c=v.c;applyLook(p.a,unpackLook(v.L,v.c,v.n));}
 if(v.o!==p.o){setOutfit(p.a,OUTS[v.o]);p.o=v.o;}
 if(v.h!==p.h){setHead(p.a,HEADS[v.h][0]);p.h=v.h;}
 p.t=v;p.seen=performance.now();}
function removePeer(id){const p=NET.peers.get(id);NET.jzIds.delete(id);if(!p)return;scene.remove(p.a.g);if(p.spr)scene.remove(p.spr);NET.peers.delete(id);netUI();}
function remoteSay(id){const p=NET.peers.get(id);if(!p)return;const now=performance.now();if(now-p.lastSay<1000)return;p.lastSay=now;
 if(lvOf(p.t.y)!==level)return;const g=p.a.g.position;
 bubbleAt(g.x,g.y+(p.t.l?1:2.35),g.z,level===2?'C’est bon~ !':'좋다~!');p.a.joy=1.4;
 const d=g.distanceTo(me.g.position);if(d<40){const v=new THREE.Vector3().subVectors(g,camera.position).normalize();ahSound(rnd(150,240),Math.max(0,1-d/40)*.2,v.x*Math.cos(camYaw)-v.z*Math.sin(camYaw));}}
function animWalk(a,moving,dt,speed=9){if(moving){a.phase+=dt*speed;const sn=Math.sin(a.phase);a.legs[0].rotation.x=sn*.6;a.legs[1].rotation.x=-sn*.6;a.arms[0].rotation.x=-sn*.5;a.arms[1].rotation.x=sn*.5;a.body.position.y=Math.abs(Math.cos(a.phase))*.04;}
 else{a.legs.forEach(l=>l.rotation.x*=.85);a.arms.forEach(l=>l.rotation.x*=.85);}}
function netFrame(dt,now){
 if(NET.mode!=='on'||!NET.st)return;
 const s={x:+pos.x.toFixed(2),y:+pos.y.toFixed(2),z:+pos.z.toFixed(2),f:+(lying?0:faceYaw).toFixed(2),o:OUTS.indexOf(me.outfit),h:headI,c:myColor,w:cur?1:0,l:lying?1:0,p:peelOpen?1:0,n:myLook.n,L:packLook(myLook)};
 const key=JSON.stringify(s);
 if(now-NET.lastSnap>5000){NET.lastSnap=now;jzSnap();}
 if((key!==NET.lastSent&&now-NET.lastSend>120)||now-NET.lastSend>2000){NET.lastSent=key;NET.lastSend=now;s.b=Math.floor(now/1000)%100000;NET.st.set(s).catch(()=>{});}
 const k=Math.min(1,dt*10);
 NET.peers.forEach((p,id)=>{
  if(now-p.seen>15000){removePeer(id);return;}
  const t=p.t,a=p.a,g=a.g;const mv=Math.hypot(t.x-p.px,t.z-p.pz)>.03;
  p.px+=(t.x-p.px)*k;p.py+=(t.y-p.py)*k;p.pz+=(t.z-p.pz)*k;p.sink+=((t.w?-.55:0)-p.sink)*Math.min(1,dt*4);
  g.position.set(p.px,p.py+p.sink,p.pz);
  if(t.l){g.rotation.y=0;a.body.rotation.x+=(-Math.PI/2-a.body.rotation.x)*k;a.body.position.set(0,.36,.3);}
  else{g.rotation.y=angLerp(g.rotation.y,t.f,k);a.body.rotation.x+=(0-a.body.rotation.x)*k;a.body.position.set(0,0,0);a.soak=!!t.w;const rail=p.py>.4&&p.py<.6&&lvOf(t.y)===0&&railDist(p.px,p.pz)<1.2;animWalk(a,mv&&!t.w&&!rail,dt);if(rail)seatPose(a,true);}
  if(t.p===1&&!p.spr){p.spr=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTex('🍊 귤 까는 중…'),transparent:true,depthWrite:false,fog:false}));p.spr.scale.set(1.3,.65,1);scene.add(p.spr);}
  if(p.spr){p.spr.visible=t.p===1&&lvOf(t.y)===level;p.spr.position.set(g.position.x,g.position.y+2.05,g.position.z);}
 });
}
