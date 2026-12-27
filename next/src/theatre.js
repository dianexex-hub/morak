// ===== 🎻 노곤 소극장 공연 (이벤트) · 🧺 수건으로 자리 맡기 (2026-12-09 → 2026-12-27 장터 거리 끝 소극장으로 이사) =====
// 자리: 장터 거리 끝 노곤 소극장(hall.js) 무대. 매 시 정각부터 8분(KST) · 주소에 #theatre 붙이면 바로. 5분 전 방송. 열리면 막이 걷히고 오케스트라(양머리 수건) + 지휘자 「귤 농부 이상민」(다이앤 지정).
// 끝: 박수 → 「앙코르는 받지 않습니다. 인생으로 돌아가세요.」
// 건물 수치(HL)·바닥 높이(hallY)는 hall.js와 campus.js가 같이 씀. 모양은 next/tools/theatre.py와 같아야 함.
const HL={x0:61.5,x1:84.5,z0:35,z1:73.6,y0:.25,   // 안쪽 범위, 바닥 높이(기단)
 rz:45,rn:18,                                     // 객석: 맨 뒷줄 z45부터 18줄(한 줄 1m). 줄 높이는 아래 HL.fy(뒤로 갈수록 더 가파름: 시야 계산 2026-12-27)
 cz:92,                                            // 부채꼴: 줄은 (x73,z92)를 가운데로 둥글게 휘고, 의자는 그 가운데(무대 쪽)를 봄
 sx:73,sz:65.2,sy:.9,                               // 무대 가운데 x, 무대 앞 z, 무대 높이
 st0:36,st1:43,                                    // 로비 계단 z 구간(양쪽 x 62~66 · 80~84)
 blocks:[[-9.42,9],[-2.9,10],[4.2,9]],pitch:.58};   // 의자 덩어리: 가운데에서 호를 따라 잰 시작 위치·석수
// 줄 높이: 맨 앞줄 +.2m, 뒤로 갈수록 올림폭이 .14m에서 .0135m씩 커짐(맨 뒷줄 약 +4.4m). 앉은 눈높이 1.2m·앞사람 머리끝 1.32m 기준으로 가득 차도 머리 위 여유 7cm 이상(시야 계산, 로비 계단 길이도 이에 맞춤)
HL.fy=[];{HL.fy[HL.rn-1]=HL.y0+.2;for(let r=HL.rn-2;r>=0;r--)HL.fy[r]=HL.fy[r+1]+.14+.0135*(HL.rn-2-r);}HL.top=HL.fy[0]-HL.y0;
function hallY(x,z){if(x<59||x>87||z<33||z>76)return null;
 if(x<HL.x0||x>HL.x1||z<HL.z0||z>HL.z1)return HL.y0;   // 기단(앞 층계참 포함)
 if(z<HL.st1){if(z>HL.st0&&((x>62&&x<66)||(x>80&&x<84)))return HL.y0+HL.top*(z-HL.st0)/(HL.st1-HL.st0);return HL.y0;}
 if(z<HL.rz)return HL.fy[0];
 if(z<HL.sz){const q=HL.cz-HL.rz-Math.hypot(x-HL.sx,z-HL.cz);  // 줄 번호(둥근 줄: 가운데에서 멀수록 뒷줄)
  if(q<0)return HL.fy[0];if(q>=HL.rn)return HL.y0;return HL.fy[Math.floor(q)];}
 return HL.y0+HL.sy;}
const TH={st:'',t:0,players:[],warned:-1,note:0,beat:0};
{const cx=HL.sx,sy=HL.y0+HL.sy,Z=HL.sz;
 TH.curtain=new THREE.Mesh(new THREE.PlaneGeometry(15,5.2),lam(0xa8202a,{side:THREE.DoubleSide}));TH.curtain.position.set(cx,sy+2.6,Z+.3);TH.curtain.userData.dyn=1;TH.curtain.visible=false;TH.curtain.userData.y0=sy+2.6;scene.add(TH.curtain);
 const sl=new THREE.PointLight(0xffd8a0,0,22,1.5);sl.position.set(cx,sy+6,Z+3.8);scene.add(sl);TH.light=sl;
 // 연주자 6 + 지휘자(무대 위 · 객석을 봄 / 지휘자는 객석에 등을 돌림)
 const cols=[0xffd6a5,0xcdb4db,0xb7e4c7,0xa2d2ff,0xffc8dd,0xf7c59f];
 for(let i=0;i<6;i++){const n0=guests.length;guest(cx-4+i*1.6,sy,Z+4.3,cols[i],'jjim','yang',Math.PI);const G=guests[n0];G.show=1;G.a.g.visible=false;TH.players.push(G.a);}
 {const n0=guests.length;guest(cx,sy,Z+2,0xe8c09a,'jjim',null,0);guests[n0].show=1;TH.cond=guests[n0].a;TH.cond.g.visible=false;}
 TH.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(320,80,g=>{g.fillStyle='rgba(40,110,50,.92)';g.fillRect(4,4,312,72);g.fillStyle='#fff';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('🎼 지휘 · 귤 농부 이상민',160,52);}),transparent:true,depthWrite:false}));
 TH.tag.scale.set(1.4,.35,1);TH.tag.position.set(cx,sy+2.5,Z+2);TH.tag.visible=false;scene.add(TH.tag);}
const thDist=()=>Math.hypot(pos.x-HL.sx,pos.z-55);
const thHere=()=>level===0&&thDist()<100;   // 방송·공연 소리가 닿는 곳
function thSched(){if(location.hash.includes('theatre'))return {open:true,pre:false};const k=new Date(Date.now()+324e5),m=k.getUTCMinutes();return {open:m<8,pre:m>=55};}
// 직접 지은 짧은 왈츠(가사 없음): I–vi–IV–V 아르페지오 + 낮은 현
const TH_PROG=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
function thMusic(dt){TH.beat-=dt;if(TH.beat>0||!ok())return;TH.beat=.42;const bar=Math.floor(TH.note/3)%4,ch=TH_PROG[bar],k=TH.note%3,t=AC.currentTime;
 const d=thDist(),v=level!==0?0:d<22?1:d<50?.3:0;if(v>0){
 if(k===0){S.tone(ch[0]/2,t,1.3,.06*v,'sawtooth');S.tone(ch[0]/4,t,1.3,.05*v,'triangle');}else S.tone(ch[k],t,.5,.05*v,'triangle');
 if(TH.note%6===5)S.tone(ch[2]*2,t,.4,.03*v,'sine');}TH.note++;}
function theatreFrame(dt){const s=thSched(),here=thHere(),near=level===0&&thDist()<30;
 if(!TH.st&&s.pre&&TH.warned!==new Date().getHours()&&here){TH.warned=new Date().getHours();chimeSnd&&chimeSnd();showSub('(방송) 5분 뒤 장터 거리 끝 노곤 소극장에서 공연이 열립니다. 의자는 푹신합니다.',4200);}
 if(!TH.st&&s.open){TH.st='opening';TH.t=0;if(here)showSub('(방송) 노곤 소극장 공연이 시작됩니다 🎻',3000);}
 if(TH.st==='opening'){TH.t+=dt;const f=Math.min(1,TH.t/4);
  TH.curtain.visible=true;TH.curtain.position.y=TH.curtain.userData.y0+Math.max(0,TH.t-4)*1.3;TH.light.intensity=f*1.2;
  if(TH.t>6.5){TH.st='play';TH.curtain.visible=false;TH.players.forEach(a=>a.g.visible=true);TH.cond.g.visible=true;TH.tag.visible=true;}}
 if(TH.st==='play'){thMusic(dt);TH.cond.arms.forEach((a,i)=>a.rotation.x=-1.8+Math.sin(TT*3.2+i)*.5);TH.players.forEach((a,i)=>{a.arms[1].rotation.x=-1.4+Math.sin(TT*4+i)*.25;});
  if(!s.open){TH.st='end';TH.t=0;if(near){for(let i=0;i<14;i++)ok()&&S.noise(AC.currentTime+i*.09,.06,.25,'bandpass',1600,1);showSub('(귤 농부 이상민) 앙코르는 받지 않습니다. 인생으로 돌아가세요.',4200);}}}
 if(TH.st==='end'){TH.t+=dt;if(TH.t>3){TH.players.forEach(a=>a.g.visible=false);TH.cond.g.visible=false;TH.tag.visible=false;}
  TH.light.intensity=Math.max(0,1-(TH.t-3)/3)*1.2;if(TH.t>6){TH.st='';TH.light.intensity=0;}}
 hallFrame(dt);towelFrame();}
// ---- 🧺 수건으로 자리 맡기 (휴식존 매트·안마의자) ----
const TSAVE={m:null,at:null};
{const t=new THREE.Mesh(new THREE.BoxGeometry(.55,.05,.38),lam(0xf4f0e8));t.visible=false;t.userData.dyn=1;scene.add(t);TSAVE.m=t;
 const b=document.createElement('button');b.className='btn hi ctx';b.id='saveBtn';$('shopBtn').after(b);
 b.onclick=()=>{if(TSAVE.at){TSAVE.at=null;TSAVE.m.visible=false;popText('수건을 거뒀어요');return;}const m=nearSleep();if(!m)return;TSAVE.at=m;TSAVE.m.position.set(m.x,UH+.11,m.z+.2);TSAVE.m.visible=true;wipeSnd();popText('🧺 수건 올려서 자리 맡았어요');};}
function towelFrame(){const m=level===1?nearSleep():null;const b=$('saveBtn');
 if(TSAVE.at&&level!==1){TSAVE.at=null;TSAVE.m.visible=false;}
 const show=level===1&&!lying&&(TSAVE.at?Math.hypot(pos.x-TSAVE.at.x,pos.z-TSAVE.at.z)<1.2:!!m);b.classList.toggle('show',show);b.textContent=TSAVE.at?'🧺 수건 거두기':'🧺 수건으로 자리 맡기';}
