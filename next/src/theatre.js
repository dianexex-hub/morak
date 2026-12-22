// ===== 🎻 휴식존 숨은 소극장 (이벤트) · 🧺 수건으로 자리 맡기 (2026-12-09) =====
// 자리: 2층 안마의자 쇼룸 서쪽 벽(x 15) 안쪽, z 35~39.7 나무 판벽. 평소엔 판벽 + 아래 틈으로 새는 빛 + 가끔 조율 소리.
// 여는 때: 매 시 정각부터 8분(KST) · 주소에 #theatre 붙이면 바로. 5분 전 방송. 열리면 판벽이 접히고 막이 걷히며 오케스트라(양머리 수건) + 지휘자 「귤 농부 이상민」(다이앤 지정).
// 안마의자 다섯 대가 무대 쪽으로 천천히 돌아감. 끝: 박수 → 「앙코르는 받지 않습니다. 인생으로 돌아가세요.」
const TH={st:'',t:0,panels:[],players:[],warned:-1,note:0,beat:0,face:0};
{const X=15.2,Z0=35,Z1=39.7,W=(Z1-Z0)/4,wood=lam(0x8a6a44),dark=lam(0x2a1a10);
 for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.08,3.6,W-.03),wood);p.position.set(X,UH+1.8,Z0+W*(i+.5));p.userData.dyn=1;scene.add(p);TH.panels.push({m:p,z:Z0+W*(i+.5)});}
 const gap=new THREE.Mesh(new THREE.PlaneGeometry(Z1-Z0,.05),new THREE.MeshBasicMaterial({color:0xffc880}));gap.rotation.y=Math.PI/2;gap.position.set(X+.05,UH+.03,(Z0+Z1)/2);scene.add(gap);
 // 무대(판벽 앞, 열릴 때만 보임)
 const st=new THREE.Group();st.visible=false;scene.add(st);TH.stage=st;
 const fl=new THREE.Mesh(new THREE.BoxGeometry(2.4,.25,Z1-Z0),lam(0x6a3a22));fl.position.set(X+1.25,UH+.125,(Z0+Z1)/2);st.add(fl);
 TH.curtain=new THREE.Mesh(new THREE.PlaneGeometry(Z1-Z0,3.4),lam(0xa8202a,{side:THREE.DoubleSide}));TH.curtain.rotation.y=Math.PI/2;TH.curtain.position.set(X+2.5,UH+1.9,(Z0+Z1)/2);TH.curtain.userData.dyn=1;scene.add(TH.curtain);TH.curtain.visible=false;
 const sl=new THREE.PointLight(0xffd8a0,0,8,1.5);sl.position.set(X+1.5,UH+3,(Z0+Z1)/2);scene.add(sl);TH.light=sl;
 // 연주자 6 + 지휘자
 const cols=[0xffd6a5,0xcdb4db,0xb7e4c7,0xa2d2ff,0xffc8dd,0xf7c59f];
 for(let i=0;i<6;i++){const n0=guests.length;guest(X+.7+(i%2)*.6,UH+.25,Z0+.6+(i>>1)*1.5,cols[i],'jjim','yang',Math.PI/2);const G=guests[n0];G.show=1;G.a.g.visible=false;TH.players.push(G.a);}
 {const n0=guests.length;guest(X+2.0,UH+.25,(Z0+Z1)/2,0xe8c09a,'jjim',null,-Math.PI/2);guests[n0].show=1;TH.cond=guests[n0].a;TH.cond.g.visible=false;}
 TH.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(320,80,g=>{g.fillStyle='rgba(40,110,50,.92)';g.fillRect(4,4,312,72);g.fillStyle='#fff';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('🎼 지휘 · 귤 농부 이상민',160,52);}),transparent:true,depthWrite:false}));
 TH.tag.scale.set(1.4,.35,1);TH.tag.position.set(X+2,UH+2.4,(Z0+Z1)/2);TH.tag.visible=false;scene.add(TH.tag);}
function thSched(){if(location.hash.includes('theatre'))return {open:true,pre:false};const k=new Date(Date.now()+324e5),m=k.getUTCMinutes();return {open:m<8,pre:m>=55};}
// 직접 지은 짧은 왈츠(가사 없음): I–vi–IV–V 아르페지오 + 낮은 현
const TH_PROG=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
function thMusic(dt){TH.beat-=dt;if(TH.beat>0||!ok())return;TH.beat=.42;const bar=Math.floor(TH.note/3)%4,ch=TH_PROG[bar],k=TH.note%3,t=AC.currentTime;
 const near=level===1&&pos.x>13&&pos.z<40.5,v=near?1:.25;
 if(k===0){S.tone(ch[0]/2,t,1.3,.06*v,'sawtooth');S.tone(ch[0]/4,t,1.3,.05*v,'triangle');}else S.tone(ch[k],t,.5,.05*v,'triangle');
 if(TH.note%6===5)S.tone(ch[2]*2,t,.4,.03*v,'sine');TH.note++;}
function theatreFrame(dt){const s=thSched(),on2=level===1;
 if(!TH.st&&s.pre&&TH.warned!==new Date().getHours()&&on2){TH.warned=new Date().getHours();chimeSnd&&chimeSnd();showSub('(방송) 잠시 후 벽이 열립니다. 안마의자에서 일어나지 않으셔도 됩니다.',4200);}
 if(!TH.st&&!s.open&&on2&&pos.x>13&&Math.random()<dt*.05&&ok())S.tone(440+rnd(-8,8),AC.currentTime,.6,.02,'sawtooth'); // 판벽 뒤 조율 소리
 if(!TH.st&&s.open){TH.st='opening';TH.t=0;if(on2)showSub('(방송) 숨은 소극장이 열립니다 🎻',3000);}
 if(TH.st==='opening'){TH.t+=dt;const f=Math.min(1,TH.t/4);TH.panels.forEach((P,i)=>{P.m.rotation.y=f*1.4*(i%2?-1:1);P.m.position.z=P.z+(39.7-P.z)*f*.9;});
  TH.stage.visible=true;TH.curtain.visible=true;TH.curtain.position.y=UH+1.9+Math.max(0,TH.t-4)*1.2;TH.light.intensity=f*1.2;
  if(TH.t>6.5){TH.st='play';TH.curtain.visible=false;TH.players.forEach(a=>a.g.visible=true);TH.cond.g.visible=true;TH.tag.visible=true;}}
 if(TH.st==='play'){thMusic(dt);TH.cond.arms.forEach((a,i)=>a.rotation.x=-1.8+Math.sin(TT*3.2+i)*.5);TH.players.forEach((a,i)=>{a.arms[1].rotation.x=-1.4+Math.sin(TT*4+i)*.25;});
  if(!s.open){TH.st='end';TH.t=0;if(level===1){for(let i=0;i<14;i++)ok()&&S.noise(AC.currentTime+i*.09,.06,.25,'bandpass',1600,1);showSub('(귤 농부 이상민) 앙코르는 받지 않습니다. 인생으로 돌아가세요.',4200);}}}
 if(TH.st==='end'){TH.t+=dt;if(TH.t>3){TH.players.forEach(a=>a.g.visible=false);TH.cond.g.visible=false;TH.tag.visible=false;}
  const f=Math.max(0,1-(TH.t-3)/3);TH.panels.forEach((P,i)=>{P.m.rotation.y=f*1.4*(i%2?-1:1);P.m.position.z=P.z+(39.7-P.z)*f*.9;});TH.light.intensity=f*1.2;
  if(TH.t>6){TH.st='';TH.stage.visible=false;}}
 // 안마의자: 공연 중엔 무대(서쪽 앞) 쪽으로 천천히 돌아감
 const want=TH.st==='play'||TH.st==='opening'?1:0;TH.face+=(want-TH.face)*Math.min(1,dt*.4);
 MCH.forEach(c=>{if(!c.g)return;const tz=37.3,ang=Math.atan2(15.6-c.x,tz-c.z);c.g.rotation.y=-Math.PI/2+(ang+Math.PI/2)*TH.face*(c.k==='cera'?0:1);});
 towelFrame();}
// ---- 🧺 수건으로 자리 맡기 (휴식존 매트·안마의자) ----
const TSAVE={m:null,at:null};
{const t=new THREE.Mesh(new THREE.BoxGeometry(.55,.05,.38),lam(0xf4f0e8));t.visible=false;t.userData.dyn=1;scene.add(t);TSAVE.m=t;
 const b=document.createElement('button');b.className='btn hi ctx';b.id='saveBtn';$('shopBtn').after(b);
 b.onclick=()=>{if(TSAVE.at){TSAVE.at=null;TSAVE.m.visible=false;popText('수건을 거뒀어요');return;}const m=nearSleep();if(!m)return;TSAVE.at=m;TSAVE.m.position.set(m.x,UH+.11,m.z+.2);TSAVE.m.visible=true;wipeSnd();popText('🧺 수건 올려서 자리 맡았어요');};}
function towelFrame(){const m=level===1?nearSleep():null;const b=$('saveBtn');
 if(TSAVE.at&&level!==1){TSAVE.at=null;TSAVE.m.visible=false;}
 const show=level===1&&!lying&&(TSAVE.at?Math.hypot(pos.x-TSAVE.at.x,pos.z-TSAVE.at.z)<1.2:!!m);b.classList.toggle('show',show);b.textContent=TSAVE.at?'🧺 수건 거두기':'🧺 수건으로 자리 맡기';}
