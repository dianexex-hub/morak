// ================= 🎲 놀거리: 탁구 · 계란 박치기 · 등 밀어주기 · 냉온탕 챌린지 · TV 채널 · 퇴장 영수증 =================
// 다른 손님과 주고받는 것은 액션 'fun' 하나로 보낸다(funNetInit). 상대를 가리킬 때는 MYTOK(이 창의 임시 표식)이나 위치를 쓴다.
const MYTOK=Math.random().toString(36).slice(2,9);
const FUN={sessionStart:Date.now(),eggs:0,eggCracks:0,ttae:0,pp:{w:0,l:0}};
const lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v;}catch(_){return d;}},lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}};
FUN.pp=lsGet('morak-next-pp',{w:0,l:0});
const myNick=()=>myLook.n||'손님';
{const st=document.createElement('style');st.textContent=`
.fbox{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:rgba(20,18,30,.9);border:2px solid rgba(255,214,150,.7);border-radius:18px;padding:12px 16px;color:#fff;font:500 14px 'Noto Sans KR',sans-serif;text-align:center;display:none;z-index:30;min-width:240px}
.fbox.show{display:block}.fbox .row{display:flex;gap:8px;justify-content:center;margin-top:8px}
.fbox button{border:0;border-radius:999px;padding:9px 16px;font:700 14px 'Noto Sans KR',sans-serif;cursor:pointer;background:rgba(255,255,255,.18);color:#fff}.fbox button.go{background:#e88046}
#ppScore{font:800 22px 'Noto Sans KR',sans-serif;letter-spacing:1px}#ppHit{font-size:18px!important;padding:12px 26px!important}
#eggCv,#scrubCv{display:block;margin:4px auto;border-radius:12px;touch-action:none;cursor:pointer}
#chal{position:fixed;left:50%;top:94px;transform:translateX(-50%);background:rgba(20,40,70,.72);border:1px solid rgba(180,220,255,.6);color:#eaf6ff;border-radius:999px;padding:5px 14px;font:600 12px 'Noto Sans KR',sans-serif;display:none;z-index:9;white-space:nowrap}
#rcpt2{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;z-index:40}#rcpt2.show{display:flex}
#rcpt2 .paper{background:#fffdf6;color:#222;width:min(300px,86vw);max-height:80vh;overflow:auto;padding:18px 18px 14px;font:13px/1.55 ui-monospace,Menlo,monospace;box-shadow:0 10px 30px rgba(0,0,0,.4);animation:rcIn .9s ease-out}
@keyframes rcIn{from{transform:translateY(-40px);clip-path:inset(0 0 100% 0)}to{transform:none;clip-path:inset(0 0 0 0)}}
#rcpt2 .dash{border-top:1px dashed #999;margin:8px 0}#rcpt2 .r{display:flex;justify-content:space-between;gap:8px}#rcpt2 .stamp{display:inline-block;border:3px solid #d0302a;color:#d0302a;border-radius:50%;padding:8px 6px;font-weight:800;transform:rotate(-12deg);margin:6px 4px;font-size:11px}
#rcpt2 button{margin-top:10px;width:100%;border:0;border-radius:10px;padding:10px;background:#e88046;color:#fff;font:700 14px 'Noto Sans KR',sans-serif;cursor:pointer}
@media (max-width:600px){#chal{top:118px}}`;document.head.appendChild(st);
 const mk=(id,cls,html)=>{const d=document.createElement('div');d.id=id;if(cls)d.className=cls;d.innerHTML=html;document.body.appendChild(d);return d;};
 mk('ppBox','fbox','<div id="ppScore"></div><div id="ppMsg" style="font-size:12px;opacity:.8;margin-top:2px"></div><div class="row"><button id="ppHit" class="go">🏓 치기! (Space)</button><button id="ppX">✕</button></div>');
 mk('eggBox','fbox','<div id="eggMsg">껍질을 눌러서 까요 (Space)</div><canvas id="eggCv" width="240" height="240"></canvas><div class="row"><button id="eggX">내려놓기 ✕</button></div>');
 mk('scrubBox','fbox','<div id="scrubMsg"></div><canvas id="scrubCv" width="260" height="200"></canvas><div class="row"><button id="scrubHit" class="go">🧽 박박! (Space)</button><button id="scrubX">✕</button></div>');
 mk('chal','','');mk('rcpt2','','<div class="paper"><div id="rcBody"></div><button id="rcX">아직 더 놀래요 ♨</button></div>');
 [['ppBtn','🏓 탁구 치기'],['eggBtn','🥚 머리로 계란 깨기'],['scrubBtn','🧽 등 밀어주기'],['tvBtn','📺 채널 돌리기'],['exitBtn','🧾 계산하기 (퇴장)'],['petBtn','🐾 Caresser'],['wishBtn','🌠 Faire un vœu']].forEach(([id,t])=>{const b=document.createElement('button');b.className='btn hi ctx';b.id=id;b.textContent=t;$('peelBtn').after(b);});}

// ---- 네트워크 ----
function funNetInit(room){NET.fun=room.makeAction('fun');NET.fun.onMessage((d,c)=>{try{funRecv(d,c.userId);}catch(_){}});}
function funSend(d){d.nk=myNick();if(NET.mode==='on'&&NET.fun)NET.fun.send(d).catch(()=>{});}
const nearMe=(x,z,y,r)=>Math.hypot(x-pos.x,z-pos.z)<r&&lvOf(y)===level;
function funRecv(d,uid){if(!d||typeof d!=='object'||typeof d.k!=='string')return;const nk=typeof d.nk==='string'?d.nk.slice(0,10):'손님';
 const xyz=[d.x,d.y,d.z].every(isNum);
 if(d.k==='pp')ppRecv(d,nk);
 else if(d.k==='egg'&&xyz){if(lvOf(d.y)!==level)return;const fr=level===2;bubbleAt(d.x,d.y+1.95,d.z,fr?'Aïe… !':'아야…!');eggCrackSnd();
  if(nearMe(d.x,d.z,d.y,.9)){popText(fr?`${nk} vous a cassé un œuf sur la tête ! 🥚💥`:`${nk}님이 내 머리에 계란을 깼다! 🥚💥`);ahSound(rnd(170,200),.18,0);}}
 else if(d.k==='scrub'&&xyz&&isNum(d.g)){if(lvOf(d.y)!==level)return;bubbleAt(d.x,d.y+1.95,d.z,'시원~하다');if(nearMe(d.x,d.z,d.y,1.2))showNotice(`🧽 ${nk}님이 등을 밀어줬어요\n때 국수 ${d.g.toFixed(1)}g 🍜`,3600);}}

// ---- 🏓 탁구 (찜질방 홀) ----
const PPT={x:-8,z:40};const PPS=[{x:-10.15,z:40,f:Math.PI/2},{x:-5.85,z:40,f:-Math.PI/2}];
{const top=lam(0x1f5a7a),wt=lam(0xffffff),lg=lam(0x2a2a2a);
 solid(PPT.x-1.37,PPT.x+1.37,Y1+.7,Y1+.76,PPT.z-.76,PPT.z+.76,top,0,-1);
 for(const [a,b] of [[-1.2,-.6],[1.2,-.6],[-1.2,.6],[1.2,.6]])solid(PPT.x+a-.04,PPT.x+a+.04,Y1,Y1+.7,PPT.z+b-.04,PPT.z+b+.04,lg);
 solid(PPT.x-1.37,PPT.x+1.37,Y1+.761,Y1+.765,PPT.z-.015,PPT.z+.015,wt);solid(PPT.x-1.37,PPT.x+1.37,Y1+.761,Y1+.765,PPT.z-.76,PPT.z-.72,wt);solid(PPT.x-1.37,PPT.x+1.37,Y1+.761,Y1+.765,PPT.z+.72,PPT.z+.76,wt);
 const net=new THREE.Mesh(new THREE.PlaneGeometry(.02,1.6),new THREE.MeshLambertMaterial({color:0xf4f4f4,side:THREE.DoubleSide}));net.scale.set(1,1,1);net.position.set(PPT.x,Y1+.84,PPT.z);net.rotation.set(0,Math.PI/2,0);
 const netM=new THREE.Mesh(new THREE.BoxGeometry(.01,.15,1.6),new THREE.MeshLambertMaterial({color:0xeeeeee,transparent:true,opacity:.7}));netM.position.set(PPT.x,Y1+.84,PPT.z);scene.add(netM);
 const ps=plane(1.6,.4,signMat('탁구 · 한 판 어때요?','#3a2a20','#ffd9a0',640,160,58),PPT.x,Y1+2.75,PPT.z,0);const ps2=ps.clone();ps2.rotation.y=Math.PI;scene.add(ps2);}
boxes.push({x0:PPT.x-1.4,x1:PPT.x+1.4,z0:PPT.z-.8,z1:PPT.z+.8,lv:-1});
const ppBall=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),new THREE.MeshBasicMaterial({color:0xffa030}));ppBall.userData.dyn=1;ppBall.visible=false;scene.add(ppBall);
const ajumma=buildAvatar(0xf7c59f,'jjim','yang');ajumma.g.visible=false;
const PP={on:false,mode:'',slot:0,opp:null,score:[0,0],ball:null,inv:null,serveT:0,hitAnim:0,oppName:''};
const PP_DUR=.95,PP_WIN=[.32,.2];
function ppSnd(low){if(!ok())return;const t=AC.currentTime;S.tone(low?520:980,t,.07,.16,'sine');S.noise(t,.02,.12,'highpass',3000);}
function ppSlotNear(){if(level!==-1)return -1;for(let i=0;i<2;i++)if(Math.hypot(pos.x-PPS[i].x,pos.z-PPS[i].z)<1.5)return i;return -1;}
function ppPeerAt(i){let best=null;NET.peers.forEach((p,id)=>{if(lvOf(p.t.y)===-1&&Math.hypot(p.px-PPS[i].x,p.pz-PPS[i].z)<1.6)best=p;});return best;}
function ppStart(mode,slot,opp,oppName,iServe){PP.on=true;PP.mode=mode;PP.slot=slot;PP.opp=opp;PP.oppName=oppName;PP.score=[0,0];PP.ball=null;lying=null;
 pos.x=PPS[slot].x;pos.z=PPS[slot].z;faceYaw=PPS[slot].f;camYaw=PPS[slot].f+Math.PI;camPitch=.32;
 if(mode==='npc'){const o=PPS[1-slot];ajumma.g.visible=true;ajumma.g.position.set(o.x,Y1,o.z);ajumma.g.rotation.y=o.f;}
 paddle(me,true);if(mode==='npc')paddle(ajumma,true);$('ppBox').classList.add('show');ppUI(mode==='npc'?'찜질방 아주머니가 상대해 주신대요':`${oppName}님과 한 판!`);
 PP.serveT=iServe?1.2:(mode==='npc'?1.6:0);PP.serveBy=iServe?'me':(mode==='npc'?'npc':'peer');}
function ppUI(msg){$('ppScore').textContent=`나 ${PP.score[0]} : ${PP.score[1]} ${PP.mode==='npc'?'아주머니':PP.oppName}`;if(msg!==undefined)$('ppMsg').textContent=msg;}
function ppEnd(msg){PP.on=false;paddle(me,false);paddle(ajumma,false);PP.ball=null;ppBall.visible=false;ajumma.g.visible=false;$('ppBox').classList.remove('show');if(msg)showNotice(msg,3600);}
function ppLaunch(fromMe){PP.ball={fromMe,t:0,hit:false};ppBall.visible=true;ppSnd(false);}
function ppPoint(meWon){PP.ball=null;ppBall.visible=false;if(meWon)PP.score[0]++;else PP.score[1]++;
 const npc=PP.mode==='npc';const lines=npc?(meWon?['어머머 놓쳤네~','아이고 공이 왜 이렇게 빨라','호호, 제법인데?']:['호호, 젊은 사람이 그것도 못 받아?','아줌마 아직 안 죽었어~','어머 들어갔네?']):[meWon?'득점!':'실점…'];
 const say=lines[(Math.random()*lines.length)|0];if(npc){const p=ajumma.g.position;bubbleAt(p.x,Y1+2.1,p.z,say.length>12?(meWon?'어머머~':'호호~'):say);}ppUI(say);
 if(PP.score[0]>=5||PP.score[1]>=5){const win=PP.score[0]>=5;win?FUN.pp.w++:FUN.pp.l++;lsSet('morak-next-pp',FUN.pp);if(win)ahSound(190,.2,0);else awkwardSnd();
  setTimeout(()=>ppEnd(win?`🏓 승리! ${PP.score[0]} : ${PP.score[1]}\n${npc?'아주머니: 다음엔 안 봐줘~':'멋진 경기였어요'}`:`🏓 패배… ${PP.score[0]} : ${PP.score[1]}\n${npc?'아주머니: 호호, 또 와~':'다음엔 이길 거예요'}`),900);return;}
 PP.serveT=1.4;PP.serveBy=meWon?'me':(npc?'npc':'peer');}
function ppHit(){if(!PP.on)return;PP.hitAnim=.25;const b=PP.ball;if(!b||b.fromMe)return;const w=b.t-PP_DUR;if(w>-PP_WIN[0]&&w<PP_WIN[1]){b.hit=true;ppLaunch(true);if(PP.mode==='peer')funSend({k:'pp',a:'hit',to:PP.opp});}}
function ppMiss(){if(PP.mode==='peer')funSend({k:'pp',a:'miss',to:PP.opp});ppPoint(false);}
$('ppHit').onclick=ppHit;$('ppX').onclick=()=>{if(PP.mode==='peer')funSend({k:'pp',a:'quit',to:PP.opp});ppEnd('탁구를 그만뒀어요');};
$('ppBtn').onclick=()=>{const i=ppSlotNear();if(i<0||PP.on)return;const peer=ppPeerAt(1-i);
 if(peer){PP.inv={slot:i,t:performance.now()};funSend({k:'pp',a:'inv',tok:MYTOK,slot:i});popText('탁구 한 판 하자고 했어요… 🏓');
  setTimeout(()=>{if(PP.inv&&!PP.on){PP.inv=null;popText('대답이 없네요… 아주머니가 대신 쳐 주신대요');ppStart('npc',i,null,'',true);}},9000);}
 else ppStart('npc',i,null,'',true);};
function ppRecv(d,nk){if(d.a==='inv'&&typeof d.tok==='string'&&!PP.on){const mine=ppSlotNear();if(mine<0||mine===d.slot)return;
  ask(`${nk}님이 탁구 한 판 하재요 🏓`,[['좋아요',()=>{funSend({k:'pp',a:'ok',to:d.tok,tok:MYTOK});ppStart('peer',mine,d.tok,nk,false);},true],['다음에',null]]);return;}
 if(d.to!==MYTOK)return;
 if(d.a==='ok'&&PP.inv&&typeof d.tok==='string'){const s=PP.inv.slot;PP.inv=null;ppStart('peer',s,d.tok,nk,true);}
 else if(!PP.on||PP.mode!=='peer')return;
 else if(d.a==='hit')ppLaunch(false);
 else if(d.a==='miss')ppPoint(true);
 else if(d.a==='quit')ppEnd(`${nk}님이 탁구를 그만뒀어요`);}
addEventListener('keydown',e=>{if(e.code!=='Space'||(e.target&&e.target.tagName==='INPUT'))return;if(PP.on){e.preventDefault();ppHit();}else if(EGG.open){e.preventDefault();eggPeelNext();}else if(SCR.on){e.preventDefault();scrubTap();}});
function ppFrame(dt){if(!PP.on)return;const me0=PPS[PP.slot],op=PPS[1-PP.slot];pos.x=me0.x;pos.z=me0.z;faceYaw=me0.f;
 if(PP.hitAnim>0){PP.hitAnim-=dt;me.arms[1].rotation.x=-1.6*Math.sin((.25-PP.hitAnim)/.25*Math.PI);}
 if(PP.serveT>0){PP.serveT-=dt;if(PP.serveT<=0){if(PP.serveBy==='me'){ppLaunch(true);if(PP.mode==='peer')funSend({k:'pp',a:'hit',to:PP.opp});}else if(PP.serveBy==='npc')ppLaunch(false);}}
 const b=PP.ball;if(!b)return;b.t+=dt;const A=b.fromMe?me0:op,B=b.fromMe?op:me0,f=b.t/PP_DUR;
 const sx=A.x+Math.sign(B.x-A.x)*.45,ex=B.x-Math.sign(B.x-A.x)*.45,x=sx+(ex-sx)*f;
 let y;if(f<.62){const u=f/.62;y=1.0+(.79-1.0)*u+.35*Math.sin(u*Math.PI);}else{const u=(f-.62)/.38;y=.79+(1.0-.79)*u+.22*Math.sin(Math.min(u,1)*Math.PI);}
 if(!b.bounced&&f>=.62){b.bounced=true;ppSnd(true);}
 ppBall.position.set(x,Y1+Math.max(.05,y-(f>1.15?(f-1.15)*3:0)),PPT.z+Math.sin(f*3)*.08);
 if(b.fromMe){if(PP.mode==='npc'&&!b.done&&b.t>=PP_DUR-.05){b.done=true;const p=Math.max(.3,.6-PP.score[0]*.03);
   if(Math.random()<p){ajumma.arms[1].rotation.x=-1.4;ppLaunch(false);}else b.miss=true;}
  if(b.miss&&b.t>PP_DUR+.35)ppPoint(true);}
 else if(!b.hit&&b.t>PP_DUR+PP_WIN[1])ppMiss();}

// ---- 🥚 계란 박치기 + 껍질 까기 ----
function eggGot(){FUN.eggs++;setTimeout(()=>popText(level===2?'🥚 Un œuf dans la poche !':'🥚 하나는 주머니에 쏙 · 누군가의 머리로 깨 보세요'),1400);}
function eggCrackSnd(){if(!ok())return;const t=AC.currentTime;S.noise(t,.05,.5,'bandpass',1800,2);S.noise(t+.05,.12,.25,'bandpass',3200,1.5);}
function eggTarget(){let best=null,bd=1.6;const chk=(x,y,z,o)=>{if(lvOf(y)!==level)return;const d=Math.hypot(x-pos.x,z-pos.z);if(d<bd){bd=d;best=Object.assign({x,y,z},o);}};
 NET.peers.forEach(p=>{if(p.a.g.visible)chk(p.px,p.py,p.pz,{peer:1});});guests.forEach(G=>{if(G.a.g.visible){const q=G.a.g.position;chk(q.x,q.y,q.z,{G});}});
 walkers.forEach(w=>{if(!w.kid){const q=w.a.g.position;chk(q.x,0,q.z,{w});}});if(PP.on)return null;return best;}
const EGG={open:false,cells:[],left:0,fly:[]};
$('eggBtn').onclick=()=>{const t=eggTarget();if(!t||FUN.eggs<=0||EGG.open)return;FUN.eggs--;FUN.eggCracks++;
 faceYaw=Math.atan2(t.x-pos.x,t.z-pos.z);EGG.bonk=.5;eggCrackSnd();const fr=level===2;
 setTimeout(()=>{bubbleAt(t.x,(t.G?t.y+.55:t.y)+1.95,t.z,fr?'Aïe… !':'아야…!');if(t.G||t.w)ahSound(rnd(150,230),.16,0);},200);
 funSend({k:'egg',x:+t.x.toFixed(2),y:+t.y.toFixed(2),z:+t.z.toFixed(2)});setTimeout(eggOpen,700);};
function eggOpen(){EGG.open=true;EGG.cells=[];const R1=.5,N1=6,N2=9;
 for(let i=0;i<N1;i++)EGG.cells.push({r0:0,r1:R1,a0:i/N1*6.283,a1:(i+1)/N1*6.283,on:true});
 for(let i=0;i<N2;i++)EGG.cells.push({r0:R1,r1:1.03,a0:(i+.4)/N2*6.283,a1:(i+1.4)/N2*6.283,on:true});
 EGG.cells.forEach(c=>{c.j=rnd(-.05,.05);});EGG.left=EGG.cells.length;EGG.fly=[];$('eggMsg').textContent=level===2?'Écalez l’œuf : touchez la coquille (Espace)':'톡! 금이 갔어요 · 껍질을 눌러서 까요 (Space)';$('eggX').textContent=level===2?'Poser ✕':'내려놓기 ✕';$('eggBox').classList.add('show');eggDraw();}
function eggDraw(){const c=$('eggCv'),g=c.getContext('2d'),W=240,cx=120,cy=125,rx=72,ry=92;g.clearRect(0,0,W,W);
 g.fillStyle='#fffaf0';g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill();g.fillStyle='rgba(240,200,120,.25)';g.beginPath();g.ellipse(cx,cy+10,rx*.55,ry*.5,0,0,7);g.fill();
 EGG.cells.forEach(cl=>{if(!cl.on)return;g.save();g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.clip();g.beginPath();const st=10;
  for(let k=0;k<=st;k++){const a=cl.a0+(cl.a1-cl.a0)*k/st;g.lineTo(cx+Math.cos(a)*rx*cl.r1,cy+Math.sin(a)*ry*cl.r1);}
  for(let k=st;k>=0;k--){const a=cl.a0+(cl.a1-cl.a0)*k/st;g.lineTo(cx+Math.cos(a)*rx*cl.r0,cy+Math.sin(a)*ry*cl.r0);}
  g.closePath();g.fillStyle='#8a5a36';g.fill();g.strokeStyle='#4a2a14';g.lineWidth=1.6;g.stroke();g.restore();});
 EGG.fly.forEach(f=>{g.fillStyle=`rgba(138,90,54,${Math.max(0,1-f.t)})`;g.beginPath();g.arc(f.x,f.y,7,0,7);g.fill();});}
function eggRemove(cl,x,y){cl.on=false;EGG.left--;tickSnd&&tickSnd();EGG.fly.push({x,y,vx:rnd(-80,80),vy:rnd(-160,-60),t:0});
 if(EGG.left<=0){setTimeout(()=>{$('eggBox').classList.remove('show');EGG.open=false;crunch();popText(level===2?'🥚 Miam ! Parfaitement écalé':'🥚 깔끔하게 까서 냠! 역시 맥반석 계란');},500);}}
function eggPeelNext(){const on=EGG.cells.filter(c=>c.on);if(!on.length)return;const cl=on[(Math.random()*on.length)|0],a=(cl.a0+cl.a1)/2,r=(cl.r0+cl.r1)/2;eggRemove(cl,120+Math.cos(a)*72*r,125+Math.sin(a)*92*r);}
$('eggCv').addEventListener('pointerdown',e=>{const c=$('eggCv'),b=c.getBoundingClientRect(),x=(e.clientX-b.left)*240/b.width,y=(e.clientY-b.top)*240/b.height;
 const dx=(x-120)/72,dy=(y-125)/92,r=Math.hypot(dx,dy);let a=Math.atan2(dy,dx);if(a<0)a+=6.283;
 const cl=EGG.cells.find(c=>c.on&&r>=c.r0-.05&&r<=c.r1+.08&&((a>=c.a0&&a<c.a1)||(a+6.283>=c.a0&&a+6.283<c.a1)));if(cl)eggRemove(cl,x,y);else if(r<1.05)eggPeelNext();});
$('eggX').onclick=()=>{$('eggBox').classList.remove('show');EGG.open=false;};

// ---- 🧽 등 밀어주기 (세신 코너) ----
const SCR={on:false,t:0,taps:0,target:null,noodles:[],self:false};
function scrubPeer(){let best=null,bd=2.6;NET.peers.forEach(p=>{if(lvOf(p.t.y)!==0)return;const d=Math.hypot(p.px-pos.x,p.pz-pos.z);if(d<bd){bd=d;best=p;}});return best;}
$('scrubBtn').onclick=()=>{if(SCR.on)return;const p=scrubPeer();SCR.on=true;SCR.t=7;SCR.taps=0;SCR.noodles=[];SCR.target=p;SCR.self=!p;
 $('scrubMsg').textContent=p?`${p.a.look&&p.a.look.n?p.a.look.n:'손님'}님 등을 밀어 드려요 · 7초 동안 천천히 쓱— 쓱—`:'혼자서는 손이 안 닿아요… 효자손으로 천천히 쓱— (7초)';$('scrubBox').classList.add('show');scrubDraw();};
function scrubTap(){if(!SCR.on||SCR.t<=0||(SCR.stroke||0)>0)return;SCR.stroke=1.2;SCR.taps+=2.5; // 2026-12-09 노곤: 연타 대신 천천히 쓱— 미는 동작
if(ok())S.noise(AC.currentTime,.9,.12,'bandpass',rnd(700,1000),1.2);for(let k=0;k<5;k++)SCR.noodles.push({x:rnd(60,200),y:rnd(50,140),vy:rnd(10,40),l:rnd(8,18),a:rnd(0,3)});me.arms[1].rotation.x=-1.2+Math.random()*.4;}
$('scrubHit').onclick=scrubTap;$('scrubX').onclick=()=>{SCR.on=false;$('scrubBox').classList.remove('show');};
function scrubDraw(){const c=$('scrubCv'),g=c.getContext('2d');g.clearRect(0,0,260,200);g.fillStyle='#b7c4c6';g.fillRect(0,0,260,200);
 const sk='#'+new THREE.Color(SCR.target?SCR.target.c:myColor).getHexString();g.fillStyle=sk;g.beginPath();g.ellipse(130,120,80,95,0,0,7);g.fill();g.fillStyle='#fbf9f3';g.fillRect(40,165,180,40);
 g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=3;g.beginPath();g.moveTo(130,40);g.lineTo(130,165);g.stroke();
 g.strokeStyle='#8a8478';g.lineWidth=3;g.lineCap='round';SCR.noodles.forEach(n=>{g.beginPath();g.moveTo(n.x,n.y);g.quadraticCurveTo(n.x+n.l*.5,n.y+4,n.x+n.l,n.y+Math.sin(n.a)*3);g.stroke();});
 g.fillStyle='#2a6fd8';const tx=90+Math.sin(performance.now()/60)*50,ty=95+Math.cos(performance.now()/80)*20;g.fillRect(tx-18,ty-12,36,24);
 g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText(`${Math.max(0,SCR.t).toFixed(1)}초 · 천천히 쓱—`,10,22);}
function scrubFrame(dt){if(!SCR.on)return;SCR.t-=dt;if(SCR.stroke>0){SCR.stroke-=dt;me.arms[1].rotation.x=-1.6+Math.sin((1.2-SCR.stroke)/1.2*Math.PI)*.7;}SCR.noodles.forEach(n=>{n.y+=n.vy*dt;n.vy+=40*dt;});scrubDraw();
 if(SCR.t<=0){SCR.on=false;$('scrubBox').classList.remove('show');const g=SCR.taps*.36*(SCR.self?.5:1)+rnd(0,1.5);FUN.ttae=Math.max(FUN.ttae,g);const best=lsGet('morak-next-ttae',0);if(g>best)lsSet('morak-next-ttae',+g.toFixed(1));
  showNotice(`🍜 때 국수 ${g.toFixed(1)}g${g>=8?' · 제면왕':''}${SCR.self?'\n(효자손이라 반만 나왔어요)':''}`,3800);
  if(SCR.target){const p=SCR.target;funSend({k:'scrub',x:+p.px.toFixed(2),y:+p.py.toFixed(2),z:+p.pz.toFixed(2),g:+g.toFixed(1)});bubbleAt(p.px,p.py+1.95,p.pz,'시원~하다');}}}

// ---- ♨🧊 냉온탕 챌린지: 온탕 3분 → 냉탕 30초 × 3번 ----
const CHAL={round:0,need:'hot',done:false};
const isHot=p=>p&&!p.cold&&parseInt(p.temp)>=38,isCold=p=>p&&p.cold;
function badges(){return lsGet('morak-next-badges',[]);}
function addBadge(b){const a=badges();if(!a.includes(b)){a.push(b);lsSet('morak-next-badges',a);}}
function badgeHtml(){const a=badges();return a.length?`<div class="dash"></div>${a.map(b=>`<span style="display:inline-block;border:2px solid #d0302a;color:#d0302a;border-radius:50%;padding:6px 4px;font-weight:800;transform:rotate(-10deg);font-size:10px;margin:2px">🏅${b}</span>`).join('')}`:'';}
function chalTick(){const el=$('chal'),fr=level===2;
 if(cur&&CHAL.need==='hot'&&isHot(cur)){if(soakT>=180){CHAL.need='cold';popText(fr?'Défi : maintenant 30 s au bain froid ! 🧊':`챌린지 ${CHAL.round+1}/3 · 이제 냉탕 30초! 🧊`);}}
 else if(cur&&CHAL.need==='cold'&&isCold(cur)){if(soakT>=30){CHAL.round++;CHAL.need='hot';if(CHAL.round>=3){CHAL.round=0;ahSound(195,.2,0);showNotice('✨ 몸이 개운해졌다\n온탕↔냉탕 세 번 · 피가 도는 게 느껴진다',4500);CHAL.fresh=TT+60;}else popText(`챌린지 ${CHAL.round}/3 완료 · 다시 온탕 3분 ♨`);}}
 let txt='';if(cur&&isHot(cur)&&CHAL.need==='hot')txt=fr?`♨→🧊 Défi ${CHAL.round+1}/3 · bain chaud ${fmt(Math.max(0,180-soakT))}`:`♨→🧊 냉온탕 챌린지 ${CHAL.round+1}/3 · 온탕 ${fmt(Math.max(0,180-soakT))} 남음`;
 else if(cur&&isCold(cur)&&CHAL.need==='cold')txt=`🧊 냉탕 ${fmt(Math.max(0,30-soakT))} 남음 · 챌린지 ${CHAL.round+1}/3`;
 else if(CHAL.need==='cold'&&!cur)txt=fr?'🧊 Défi : allez au bain froid (en bas)':`🧊 챌린지 ${CHAL.round+1}/3 · 냉탕으로 가요 (30초)`;
 el.textContent=txt;el.style.display=txt?'block':'none';}

// ---- 📺 TV 채널 6개 ----
const TVCH={ch:0,osd:0};const TV_NAMES=['뉴스','날씨','목욕 운세','홈쇼핑','요리','장작 ASMR'];
function tvDay(){return Math.floor((Date.now()+9*3600e3)/864e5);}
function tvHash(s){let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h;}
const FORTUNE=['귤을 세 개 까면 좋은 일이 생겨요','오늘은 냉탕에서 30초 버티면 대길','사랑방은 5분만… 운이 녹아요','바나나우유가 행운의 음료예요','세신 사장님을 만날 수도 있어요','계란을 깨면 걱정도 깨져요','탁구 아주머니를 이기는 날','슬라이드 타면 근심이 쑥 내려가요'];
function drawTVch(t){const ch=TVCH.ch,g=tvG,W=192,H=108;
 if(ch===0)drawTV(t);
 else if(ch===1){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#3a7bd5');gr.addColorStop(1,'#a8d8ff');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 13px sans-serif';g.fillText('노곤 날씨',8,18);
  const hh=kstHour(),night=hh<6||hh>18.5;g.fillStyle=night?'#f6f0c0':'#ffd23a';g.beginPath();g.arc(40,55,16,0,7);g.fill();if(night){g.fillStyle='#3a7bd5';g.beginPath();g.arc(48,50,14,0,7);g.fill();}
  if(snowOn){g.fillStyle='#fff';for(let i=0;i<14;i++){const x=(i*37+t*20)%W,y=(i*23+t*30)%H;g.fillRect(x,y,2,2);}}
  g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText('노천탕 40℃ · 냉탕 16℃',80,50);g.fillText(`바깥 ${night?'-4':'2'}℃ · ${snowOn?'눈':'맑음'}`,80,68);g.fillText('옥상 Thermes 38℃',80,86);}
 else if(ch===2){g.fillStyle='#3a1f5a';g.fillRect(0,0,W,H);g.fillStyle='#f6d36b';g.font='bold 13px sans-serif';g.fillText('✨ 오늘의 목욕 운세',8,18);
  const f=FORTUNE[tvHash(myNick()+tvDay())%FORTUNE.length];g.fillStyle='#fff';g.font='bold 11px sans-serif';g.fillText(`${myNick()}님`,8,40);g.fillText(f.slice(0,16),8,60);g.fillText(f.slice(16),8,76);
  g.fillStyle='#c9a8ff';g.fillText(`행운의 탕: ${['노천탕','귤탕','쑥탕','냉탕','Thermes'][tvHash(myNick()+'t'+tvDay())%5]}`,8,98);}
 else if(ch===3){g.fillStyle='#d8302a';g.fillRect(0,0,W,H);g.fillStyle='#ffe23a';g.fillRect(0,0,W,22);g.fillStyle='#d8302a';g.font='bold 13px sans-serif';g.fillText('노곤 홈쇼핑 · 마감 임박!',8,16);
  g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText('이태리타올 100장 세트',8,42);g.font='bold 18px sans-serif';g.fillText('₩19,900',8,66);
  g.fillStyle=Math.sin(t*8)>0?'#ffe23a':'#fff';g.font='bold 12px sans-serif';g.fillText(`주문 폭주! ${(1234+Math.floor(t*7)%9000).toLocaleString()}건`,8,88);g.fillStyle='#ffd0d0';g.font='10px sans-serif';g.fillText('(전화는 안 받아요)',8,102);
  g.fillStyle='#2a6fd8';for(let k=0;k<5;k++)g.fillRect(118+k*10,40+Math.sin(t*3+k)*4,8,40);}
 else if(ch===4){g.fillStyle='#fff3dc';g.fillRect(0,0,W,H);g.fillStyle='#8a3b22';g.font='bold 12px sans-serif';g.fillText('👩‍🍳 맥반석 계란 맛있게 먹기',6,16);
  const st=['1. 팔찌로 삑! 계란을 산다','2. 이마에 톡 (남의 이마도 OK)','3. 껍질을 살살 깐다','4. 소금 살짝 찍기','5. 식혜 한 모금 꿀꺽'],k=Math.floor(t/3)%st.length;
  g.fillStyle='#333';g.font='bold 12px sans-serif';g.fillText(st[k],8,50);g.fillStyle='#8a5a36';g.beginPath();g.ellipse(150,72,18,23,Math.sin(t*2)*.3,0,7);g.fill();g.fillStyle='#999';g.font='10px sans-serif';g.fillText(`${k+1}/${st.length}`,8,100);}
 else{g.fillStyle='#120804';g.fillRect(0,0,W,H);for(let i=0;i<9;i++){const x=60+i*9+Math.sin(t*5+i)*3,h=30+Math.abs(Math.sin(t*3.3+i*1.7))*28;const gr=g.createLinearGradient(0,95-h,0,95);gr.addColorStop(0,'rgba(255,220,80,0)');gr.addColorStop(.5,'#ff8a1a');gr.addColorStop(1,'#ffdd6a');g.fillStyle=gr;g.beginPath();g.ellipse(x,95-h/2,8,h/2,0,0,7);g.fill();}
  g.fillStyle='#5a3218';g.fillRect(50,94,95,8);g.fillStyle='#ffd9a0';g.font='bold 11px sans-serif';g.fillText('🔥 장작 ASMR · 2시간',6,14);}
 if(TVCH.osd>0){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(W-74,4,70,20);g.fillStyle='#7CFC9A';g.font='bold 12px monospace';g.fillText(`CH${ch+1} ${TV_NAMES[ch].slice(0,4)}`,W-70,18);}
 tvTex.needsUpdate=true;}
$('tvBtn').onclick=()=>{TVCH.ch=(TVCH.ch+1)%6;TVCH.osd=2.5;if(ok())S.tone(1600,AC.currentTime,.05,.05,'square');popText(`📺 CH${TVCH.ch+1} · ${TV_NAMES[TVCH.ch]}`);};

// ---- 🧾 퇴장 영수증 (1층 정문 안쪽) ----
const EXIT={x:0,z:29.6};
function priceOf(p){const m=String(p).match(/[\d,]+(?!.*\d)/);return m?parseInt(m[0].replace(/,/g,''))||0:0;}
$('exitBtn').onclick=()=>{const tab=lsGet('morak-next-tab',[]).filter(t=>t&&t.t>=FUN.sessionStart),grp={};let tot=0;tab.forEach(t=>{const k=t.n;grp[k]=grp[k]||{n:0,p:priceOf(t.p)};grp[k].n++;tot+=priceOf(t.p);});
 const now=new Date(Date.now()+9*3600e3),pad=n=>String(n).padStart(2,'0');const esc=s=>String(s).replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;');
 let h=`<div style="text-align:center"><b>♨ 노곤</b><br>퇴장 영수증</div><div class="dash"></div>${now.getUTCFullYear()}.${pad(now.getUTCMonth()+1)}.${pad(now.getUTCDate())} ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}<br>손님 ${esc(myNick())} · 사물함 ${myLocker||'-'}번<div class="dash"></div>`;
 const keys=Object.keys(grp);if(!keys.length)h+='<div>팔찌로 태그한 내역이 없어요</div>';keys.forEach(k=>{h+=`<div class="r"><span>${esc(k)} ×${grp[k].n}</span><span>${(grp[k].p*grp[k].n).toLocaleString()}</span></div>`;});
 h+=`<div class="dash"></div><div class="r"><b>합계</b><b>₩${tot.toLocaleString()}</b></div><div class="r"><span>입욕료</span><span>₩0</span></div><div class="r"><b>결제 금액</b><b>₩0</b></div><div style="font-size:11px;color:#c0392b;margin-top:4px">※ 개발자가 아직 돈 받는 법을 몰라요 (2)</div>`;
 const bestT=lsGet('morak-next-ttae',0);h+=`<div class="dash"></div><b>오늘의 기록</b><br>🏓 탁구 ${FUN.pp.w}승 ${FUN.pp.l}패<br>🥚 계란 박치기 ${FUN.eggCracks}번${bestT?`<br>🍜 때 국수 최고 ${bestT}g`:''}`;
 h+=badgeHtml();h+='<div class="dash"></div><div style="text-align:center">또 오세요 ♨<br>|||| ||| || |||| | |||</div>';
 $('rcBody').innerHTML=h;$('rcpt2').classList.add('show');printSnd&&printSnd();};
$('rcX').onclick=()=>$('rcpt2').classList.remove('show');

// ---- 건물 안 표지판: 천장에 매다는 줄 ----
function hangRods(x,yTop,z,ry,w,ceil){const ax=Math.cos(ry),az=-Math.sin(ry);for(const k of [-1,1]){const px=x+ax*k*(w/2-.15),pz=z+az*k*(w/2-.15),h=ceil-yTop;const r=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,h,5),darkWood);r.position.set(px,yTop+h/2,pz);scene.add(r);}}
hangRods(9.65,Y1+3.0+.3,43.68,Math.PI,2.6,-.3);      // 찜질방 (지하)
hangRods(9.65,Y1+2.3+.275,SZ1+.02,0,2.4,0);              // ↑ 1층 탈의실
hangRods(PPT.x,Y1+2.75+.2,PPT.z,0,1.6,-.3);               // 탁구 (탁구대 위)

