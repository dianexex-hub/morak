// ================= 🍚 노곤 우걱우걱 (DINE, 2026-12-09) =================
// 메뉴: claude/울랄라스낵바_메뉴구성안.md 2번. 이름은 「노곤 우걱우걱」(2026-12-09 다이앤).
// 흐름: 카운터 주문(팔찌 삑) → 진동벨 → 30~60초(돌아다녀도 됨, 셀프 코너에서 반찬) → 드르륵 → 카운터에서 쟁반 받기
//       → 빈 의자에서 먹기(15~25초) → 퇴식구에 쟁반 반납. 반납 안 하고 나가면 아주머니가 한마디.
// 방: 1층 본채 가운데 뒤쪽 x -12~12, z 52~76. 카운터 z 72.4~73.2, 셀프 코너 서쪽 벽, 퇴식구 동쪽 벽.
const DINE={st:'',bell:0,t:0,menu:null,side:0,nag:0,
 counter:{x:0,z:71.7},self:{x:-10.4,z:60.5},ret:{x:10.4,z:63.5},seats:[]};
const DMENU=[
 {sec:'🍲 국·찌개 정식 (공깃밥 + 반찬 셋)'},
 {k:'miyeok',n:'🥣 미역국 정식',p:'9,000',e:'🥣',msg:'찜질방에선 생일이 아니어도 미역국'},{k:'doenjang',n:'🍲 된장찌개',p:'9,000',e:'🍲',msg:'보글보글, 엄마 맛'},
 {k:'kimchi',n:'🌶 김치찌개',p:'9,000',e:'🍲',msg:'땀 뺐는데 또 땀 난다'},{k:'yukgae',n:'🔥 육개장',p:'10,000',e:'🍲',msg:'얼큰~ 해장 아님 주의'},{k:'hwangtae',n:'🐟 황태해장국',p:'10,000',e:'🥣',msg:'속이 확 풀린다'},
 {sec:'🍚 밥'},
 {k:'dolsot',n:'🍚 돌솥비빔밥',p:'10,000',e:'🍚',msg:'치이익~ 누룽지까지 긁는다',sz:1},{k:'bori',n:'🌾 보리밥 (열무·된장)',p:'9,000',e:'🍚',msg:'고추장 한 숟갈 슥슥'},
 {k:'jeyuk',n:'🥩 제육덮밥',p:'10,000',e:'🍛',msg:'밥도둑 검거'},{k:'omu',n:'🍳 오므라이스',p:'9,000',e:'🍳',msg:'케첩으로 ♨ 그려 주셨다'},{k:'donkatsu',n:'🍖 돈까스',p:'10,000',e:'🍖',msg:'찜질방 돈까스는 왜 맛있을까'},
 {sec:'🍜 면'},
 {k:'ramyeon',n:'🍜 끓인 라면',p:'5,000',e:'🍜',msg:'냄비 뚜껑에 덜어 먹기'},{k:'tteokmandu',n:'🥟 떡만두라면',p:'6,500',e:'🍜',msg:'다 넣었다'},
 {k:'kalguksu',n:'🍜 칼국수',p:'8,000',e:'🍜',msg:'후루룩, 바지락 몇 개 세는 중'},{k:'naengmyeon',n:'🧊 물냉면 · 비빔냉면',p:'9,000',e:'🍜',msg:'살얼음 육수 원샷 · 「가위 드릴까요?」'},
 {k:'kongguksu',n:'🥣 콩국수',p:'10,000',e:'🥣',msg:'설탕파? 소금파? …오늘은 둘 다',season:'s'},
 {sec:'🥟 분식·곁들이'},
 {k:'gimbap',n:'🍙 김밥',p:'4,000',e:'🍙',msg:'꽁다리는 내 거'},{k:'tteokbokki',n:'🌶 떡볶이',p:'5,000',e:'🌶',msg:'국물에 김밥 찍기 추천'},
 {k:'mandu',n:'🥟 군만두',p:'5,000',e:'🥟',msg:'바삭!'},{k:'gamjajeon',n:'🥔 감자전',p:'8,000',e:'🥞',msg:'겉바속쫀'},
 {sec:'❄ 계절 메뉴'},
 {k:'tteokguk',n:'🥣 떡만둣국',p:'9,000',e:'🥣',msg:'한 그릇 먹으면 한 살 더?',season:'w'},{k:'patjuk',n:'🫘 동지 팥죽',p:'8,000',e:'🥣',msg:'새알심 나이만큼 먹기',season:'dongji'},
 {k:'samgye',n:'🐔 삼계탕',p:'15,000',e:'🍲',msg:'복날엔 줄 서서',season:'bok'},
 {sec:'🍹 마실 것'},
 {k:'sikhye',n:'🍚 식혜',p:'2,000',t:'drink'},{k:'sujeong',n:'🟤 수정과',p:'2,000',t:'drink'},{k:'soda',n:'🥤 탄산음료',p:'2,000',t:'drink'},
 {k:'beer',n:'🍺 캔맥주 (1인 1병)',p:'4,000',t:'drink',booze:1},{k:'makgeolli',n:'🍶 막걸리 (1인 1병)',p:'4,000',t:'drink',booze:1},
];
Object.assign(DR,{sujeong:{liq:'#8a4a26',label:['수정과'],shape:'cup',msg:'계피 향이 코끝을 찌른다'},soda:{liq:'#e8f4f0',label:['탄산'],shape:'cup',msg:'크으~ 목이 따끔'},beer:{liq:'#e8b83a',label:['맥주'],shape:'cup',msg:'캬— 목욕 뒤 한 모금'},makgeolli:{liq:'#f2ede0',label:['막걸리'],shape:'cup',msg:'걸쭉하니 좋다~'}});
function dineSeasonOk(s){if(!s)return true;const d=new Date(Date.now()+324e5),m=d.getUTCMonth()+1,day=d.getUTCDate();
 if(s==='w'||s==='s')return kstSeason()===s;
 if(s==='dongji')return m===12&&day>=18&&day<=25;          // 동짓날(12월 21·22일) 앞뒤 사흘
 if(s==='bok')return (m===7&&day>=10)||(m===8&&day<=20);   // 초복~말복 무렵
 return false;}

// ---- 꾸밈: 큰 사진 메뉴판 · 진동벨 꽂이 · 셀프 코너 · 퇴식구 · 평상 2 · 아주머니 ----
{const W=1800,H=760;
 const mdraw=(g,w,h)=>{g.fillStyle='#2a1e14';g.fillRect(0,0,w,h);g.strokeStyle='#e9cf8a';g.lineWidth=8;g.strokeRect(14,14,w-28,h-28);
  g.fillStyle='#ffd9a0';g.textAlign='center';g.font='70px "SgJua",HsSaemaul,sans-serif';g.fillText('노곤 우걱우걱',w/2,92);g.font='28px "SgYeonsung",sans-serif';g.fillStyle='#e9cf8a';g.fillText('주문은 카운터에서 · 진동벨이 울리면 가지러 오세요 · 반찬은 셀프',w/2,136);
  const items=DMENU.filter(i=>!i.sec&&!i.t);const cols=8,cw=(w-60)/cols,ch=190;
  items.forEach((it,i)=>{const c=i%cols,r=(i/cols)|0,x=30+c*cw,y=160+r*ch;g.fillStyle=it.season?'#4a2a1a':'#3a2a1c';g.fillRect(x+6,y+6,cw-12,ch-12);
   if(NX.dishImg){g.drawImage(NX.dishImg,(i%8)*160,((i/8)|0)*160,160,160,x+cw/2-52,y+8,104,104);}else{g.font='58px sans-serif';g.fillText(it.e,x+cw/2,y+68);}g.fillStyle='#fff';g.font='24px "SgYeonsung",sans-serif';g.fillText(it.n.replace(/^\S+\s/,''),x+cw/2,y+142);
   g.fillStyle=it.season?'#ff9a7a':'#ffd9a0';g.font='bold 22px sans-serif';g.fillText((it.season?'한정 · ':'')+it.p,x+cw/2,y+176);});};
 const mt=canvasTexF(W,H,mdraw,['SgJua','SgYeonsung']);DINE.mtDraw=()=>{mdraw(mt.image.getContext('2d'),W,H);mt.needsUpdate=true;};   // 음식 사진(food.js)이 늦게 오면 다시 그림
 plane(8.2,8.2*H/W,lam(0xffffff,{map:mt,emissive:0x302010}),0,2.45,BZ1-T-.02,Math.PI);
 // 진동벨 꽂이 (카운터 위 오른쪽)
 const bm=lam(0x2a2a30),bl=new THREE.MeshBasicMaterial({color:0xff5a3a});
 for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.04,14),bm);b.position.set(3.6+(i%3)*.22,1.15+((i/3)|0)*.045,72.8);scene.add(b);
  const d=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.045,8),bl);d.position.set(3.6+(i%3)*.22,1.155+((i/3)|0)*.045,72.8);scene.add(d);}
 plane(1.1,.3,signMat('진동벨','#2a2a30','#ffd9a0',320,88,46),4.1,1.55,73.21,Math.PI);
 // 셀프 코너 (서쪽 벽)
 solid(-11.85,-10.95,0,.9,58,63,lam(0xb8bcc0),1,0);solid(-11.9,-10.9,.9,.95,57.95,63.05,lam(0xe8eaec));
 [[0xc0392b,58.6],[0xe8b03a,59.6],[0xf2e27a,60.6],[0x9ac24a,61.6]].forEach(([c,z])=>{const bw=new THREE.Mesh(new THREE.CylinderGeometry(.32,.26,.16,16),lam(0xd8dadc));bw.position.set(-11.4,.98,z);scene.add(bw);
  const f=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.04,16),lam(c));f.position.set(-11.4,1.05,z);scene.add(f);});
 cBoxD(.5,1.3,.45,lam(0xeef2f4),-11.45,.65,63.6); // 정수기
 plane(2.6,.5,signMat('셀프 코너 · 김치·깍두기·단무지·콩나물 · 물','#3a6a3a','#ffffff',900,170,46),-11.83,1.75,60.5,Math.PI/2);
 plane(1.3,.3,signMat('…남기지 마세요','#fff4d8','#c0392b',400,92,48),-11.83,1.35,62.4,Math.PI/2);
 // 퇴식구 (동쪽 벽)
 solid(10.95,11.85,0,1,62,65,lam(0x8a8e92),1,0);
 const hole=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.7),new THREE.MeshBasicMaterial({color:0x14161a}));hole.position.set(11.86,1.45,63.5);hole.rotation.y=-Math.PI/2;scene.add(hole);
 for(let i=0;i<4;i++)solid(11,11.7,1+i*.035,1.03+i*.035,62.4+i*.04,63.2+i*.04,lam(i%2?0x6a4a3a:0x8a5a3a));
 plane(1.6,.4,signMat('퇴식구 · 잘 먹었습니다~','#2a2a30','#ffd9a0',520,130,44),11.84,2.3,63.5,-Math.PI/2);
 // 평상 2개 (좌식)
 for(const x of [-9,9]){pys(x-1,x+1,0,.42,68.4,70.8,lam(0x8a6a3a));solid(x-.45,x+.45,.42,.72,69.1,70.1,lam(0x5a3a22));
  for(const [dx,dz] of [[-.7,0],[.7,0]])DINE.seats.push({x:x+dx,z:69.6+dz,y:.42,ry:dx<0?Math.PI/2:-Math.PI/2,low:1,flat:1});}
 // 테이블 의자 자리 (building.js 테이블 x -7·0·7, z 57.5·64, 의자 x±1.2)
 for(const x of [-7,0,7])for(const z of [57.5,64])for(const dx of [-1.2,1.2])DINE.seats.push({x:x+dx,z,y:.51,ry:dx<0?Math.PI/2:-Math.PI/2});
 // 카운터 아주머니
 guest(-1.2,0,73.9,0xf0c8a0,'jjim',null,Math.PI);
 DINE.aunt={x:-1.2,z:73.9};}
function cBoxD(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);circles.push({x,z,r:.3,lv:0});return o;}

// ---- 버튼·표시 ----
{const d=document.createElement('div');d.id='dineT';d.style.cssText='position:fixed;right:14px;top:130px;background:rgba(40,24,14,.82);color:#ffe2b0;padding:6px 10px;border-radius:12px;font:700 13px var(--f-sign);display:none;z-index:4';document.body.appendChild(d);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='dineBtn';$('shopBtn').after(b);b.onclick=dineAct;
 const s=document.createElement('button');s.className='btn hi ctx';s.id='sideBtn';s.textContent='🥢 반찬 담기';b.after(s);
 const SIDES=['배추김치','깍두기','단무지','콩나물무침','물 한 컵'];
 s.onclick=()=>{const k=DINE.side++;traySnd();if(k===4)waterSnd();popText(`🥢 ${SIDES[k%5]} 담았다`);if(k===6)setTimeout(()=>showNotice('…「남기지 마세요」 팻말이 유난히 눈에 띈다',3200),900);};}
function dineIn(){return level===0&&Math.abs(pos.x)<12&&pos.z>52&&pos.z<76;}
const dNear=(p,r)=>Math.hypot(pos.x-p.x,pos.z-p.z)<r;
const dCounter=()=>level===0&&Math.abs(pos.x)<4.2&&pos.z>68.8&&pos.z<72.6; // 카운터 앞 넓게
function dineSeat(){let best=null,bd=1.7;for(const s of DINE.seats){if(s.taken)continue;const d=Math.hypot(pos.x-s.x,pos.z-s.z);if(d<bd){bd=d;best=s;}}return best;}
function dineIcon(it){if(NX.old)return '';let ic=it.t?nxiIcon(it.k):'';if(ic)return ic;const L=DMENU.filter(i=>!i.sec&&!i.t),i=L.indexOf(it);if(i<0)return '';return `<i class="ic dd" style="background-position:-${(i%8)*36}px -${((i/8)|0)*36}px"></i>`;}
function dineMenu(){let h='<h3>🍚 노곤 우걱우걱 <span id="menuX">✕</span></h3><div class="note">고르고 팔찌로 「삑」 → 진동벨을 드려요 · 울리면 카운터로</div>',buf='',secH='',cnt=0;
 const flush=()=>{if(cnt)h+=secH+'<div class="grid">'+buf+'</div>';};
 DMENU.forEach(it=>{if(it.sec){flush();secH=`<div class="sec">${it.sec}</div>`;buf='';cnt=0;return;}if(!dineSeasonOk(it.season))return;
  buf+=`<button data-k="${it.k}">${dineIcon(it)}${it.n}${it.season?'<em style="font-size:9px;color:#c0392b;font-style:normal"> 한정</em>':''}<small>${it.p}원</small></button>`;cnt++;});flush();
 $('menu').innerHTML=h;$('menuX').onclick=()=>$('menu').classList.remove('show');
 document.querySelectorAll('#menu button[data-k]').forEach(b=>b.onclick=()=>dineOrder(DMENU.find(i=>i.k===b.dataset.k)));$('menu').dataset.own='dine';$('menu').classList.add('show');}
function dineOrder(it){if(!it||busy)return;$('menu').classList.remove('show');
 if(it.booze){if(!eatOk('drink'))return;if(DINE.booze){showSub('(아주머니) 술은 한 분당 한 병이에요~',2600);awkwardSnd();return;}DINE.booze=1;DINE.drunkUntil=TT+600;setTimeout(()=>{BODY.h=Math.max(BODY.h,.55);},3800);}
 if(it.t==='drink'){if(!eatOk('drink'))return;busy=true;tagAnim();recordTab(it);setTimeout(()=>consume(it,()=>{busy=false;}),1300);return;}
 if(Date.now()<fullUntil){awkwardSnd();showNotice(FULL_MSG,4000,'full');return;}
 dineVariant(it,v=>dineConfirm(Object.assign({},it,v)));}
// 고를 거리가 있는 메뉴(2026-12-23): 콩국수 설탕/소금, 냉면 물/비빔 + 가위, 라면 계란·치즈 추가(+500원)
function dineVariant(it,go){const no=['그만둘래요',null];
 if(it.k==='kongguksu')return ask('(아주머니) 콩국수는 설탕파? 소금파?',[['🍬 설탕',()=>go({msg:'설탕 반 스푼. 단짠의 경계에서 흔들린다'}),1],['🧂 소금',()=>go({msg:'소금 톡톡. 정통의 맛'})],['…둘 다',()=>go({msg:'둘 다 넣었다. 아무도 나를 말리지 못한다'})],no]);
 if(it.k==='naengmyeon')return ask('(아주머니) 물냉면? 비빔냉면?',[['🧊 물냉면',()=>cut('mul'),1],['🌶 비빔냉면',()=>cut('bibim')],no]);
 if(it.k==='ramyeon')return ask('(아주머니) 라면에 뭐 추가할래요? (+500원)',[['그냥 주세요',()=>go({}),1],['🥚 계란 +500',()=>go({opt:'egg',p:'5,500',n:'🍜 끓인 라면 (계란)',msg:'노른자를 톡 터뜨려 면에 슥슥'})],['🧀 치즈 +500',()=>go({opt:'cheese',p:'5,500',n:'🍜 끓인 라면 (치즈)',msg:'치즈가 쭈욱~ 늘어난다'})],['🥚🧀 둘 다 +1,000',()=>go({opt:'both',p:'6,000',n:'🍜 끓인 라면 (계란·치즈)',msg:'다 넣었다. 냄비 뚜껑에 덜어 먹기'})],no]);
 go({});
 function cut(kind){const nm=kind==='mul'?'🧊 물냉면':'🌶 비빔냉면';
  ask('(아주머니) 가위 드릴까요?',[['✂ 네, 주세요',()=>go({opt:kind,n:nm,msg:kind==='mul'?'가위로 싹둑싹둑. 살얼음 육수 원샷':'가위로 싹둑, 슥슥 비볐다. 맵다!'}),1],['아니요, 길게 갈게요',()=>go({opt:kind,n:nm,msg:'면은 길게 가야 제맛. 목에 걸릴 뻔'})],no]);}}
function dineConfirm(it){
 DINE.side=0;DINE.left=false;
 tagAnim();recordTab(it);DINE.menu=it;DINE.st='wait';DINE.bell=1+(Math.random()*30|0);DINE.t=rnd(30,60);
 setTimeout(()=>{showSub(`(아주머니) ${DINE.bell}번 진동벨이요~ 울리면 가지러 오세요`,3000);popText(`📳 진동벨 ${DINE.bell}번`);},1100);}
function dineAct(){const s=DINE.st;
 if(!s&&dCounter())return dineMenu();
 if(s==='ready'&&dCounter()){DINE.st='tray';traySnd();popText(`🍱 ${DINE.menu.n.replace(/^\S+\s/,'')} 쟁반 받았다 · 빈자리에 앉아요`);return;}
 if(s==='tray'){const seat=dineSeat();if(!seat)return;DINE.st='eat';DINE.seat=seat;DINE.t=rnd(15,25);pos.x=seat.x;pos.z=seat.z;faceYaw=seat.ry;
  if(DINE.menu.sz)sizzleSnd();popText(`${DINE.menu.e} 잘 먹겠습니다!`);DINE.chew=0;return;}
 if(s==='done'&&dNear(DINE.ret,2.6)){DINE.st='';DINE.nag=0;traySnd();popText('🧺 쟁반 반납 완료');dineAuntAfter(DINE.left);DINE.left=false;}}
// 반납한 뒤 아주머니 한마디: 남겼으면 잔소리, 깨끗이 비웠으면 식혜 서비스 한 잔
function dineAuntAfter(left){if(left){showSub('(아주머니) …남기지 말랬잖아요~ 팻말 못 봤어요?',3400);bubbleAt(DINE.aunt.x,2.1,DINE.aunt.z,'남기지 마세요~');awkwardSnd();return;}
 showSub('(퇴식구) 잘 먹었습니다~',2200);if(Math.random()<.3||Date.now()<fullUntil)return;
 setTimeout(()=>ask('(아주머니) 다 드셨네~ 식혜 한 잔 서비스예요',[['🍚 감사히 마실게요',()=>{if(busy||!eatOk('drink'))return;busy=true;consume({k:'sikhye',n:'식혜',p:'0',t:'drink'},()=>{busy=false;});},1],['괜찮아요',null]]),1400);}
function dineFrame(dt){boozeFrame();const inR=dineIn(),s=DINE.st,el=$('dineT');
 if(s==='wait'){DINE.t-=dt;if(DINE.t<=0){DINE.st='ready';buzzSnd();setTimeout(buzzSnd,1100);showNotice(`📳 드르륵! 드르륵!\n「주문하신 ${DINE.bell}번 나왔습니다~」`,3600);voice([['u',.12],['i',.1],['a',.12],['i',.1],['a',.3]],300,.12,0,false);}}
 if(s==='eat'){DINE.t-=dt;pos.x=DINE.seat.x;pos.z=DINE.seat.z;me.soak=true;faceYaw=DINE.seat.ry;me.arms[1].rotation.x=-1.6+Math.sin(TT*5)*.25;
  DINE.chew-=dt;if(DINE.chew<=0){DINE.chew=4;if(/🍜|🥣|🍲/.test(DINE.menu.e))slurpSnd();else crunch();}
  if(DINE.t<=0){DINE.st='done';DINE.left=DINE.side>=7||(DINE.side>=5&&Math.random()<.6);eatAdd('meal');popText(DINE.menu.msg);if(DINE.left)setTimeout(()=>popText('…조금 남겼다'),1800);setTimeout(()=>popText('빈 쟁반은 퇴식구(동쪽 벽)로'),2600);}}
 if(s==='done'&&!inR&&!DINE.nag){DINE.nag=1;const a=DINE.aunt;bubbleAt(a.x,2.1,a.z,'쟁반은 저기 반납이요~');showSub('(아주머니) 쟁반은 저기 반납이요~',2600);}
 if(s==='done'&&inR&&DINE.nag===1)DINE.nag=2;
 // 버튼
 let lab='';if(inR&&!cur){if(!s&&dCounter())lab='🍚 주문하기';else if(s==='ready'&&dCounter())lab='🍱 쟁반 받기';else if(s==='tray'&&dineSeat())lab='🍽 앉아서 먹기';else if(s==='done'&&dNear(DINE.ret,2.6))lab='🧺 쟁반 반납';}
 const b=$('dineBtn');if(lab)b.textContent=lab;b.classList.toggle('show',!!lab);
 $('sideBtn').classList.toggle('show',inR&&!cur&&s!=='eat'&&dNear(DINE.self,1.8));
 const txt=s==='wait'?`📳 진동벨 ${DINE.bell}번 · 기다리는 중`:s==='ready'?`📳 ${DINE.bell}번 드르륵! 카운터로`:s==='tray'?'🍱 쟁반 들고 있어요 · 빈자리에 앉아요':s==='eat'?`${DINE.menu.e} 먹는 중… ${Math.ceil(DINE.t)}초`:s==='done'?'🧺 빈 쟁반 · 퇴식구에 반납':'';
 el.textContent=txt;el.style.display=txt?'block':'none';}

// 🍺 한 잔 했으면 10분 동안: 볼이 발그레, 열탕(42℃↑)·건식 사우나 앞에서 지배인 한마디
let dineWarnAt=null;
function boozeFrame(){if(!DINE.drunkUntil||TT>DINE.drunkUntil)return;BODY.h=Math.max(BODY.h,.4);
 const z=level===0?campusZone(pos.x,pos.z):null,sauna=z&&z.k==='sauna'&&pos.x<CAMPUS.saltX,hot=cur&&!cur.cold&&parseInt(cur.temp)>=42,key=sauna?'sauna':hot?cur.name:null;
 if(key&&key!==dineWarnAt){dineWarnAt=key;showSub('(지배인 심) 한 잔 하셨으면 뜨거운 탕은 쉬어 가세요',3200);}if(!key)dineWarnAt=null;}
