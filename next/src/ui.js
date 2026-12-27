// ================= UI helpers =================
let started=false,snowOn=true,cur=null,soakT=0;
function popText(txt){const d=document.createElement('div');d.className='pop';d.textContent=txt;document.body.appendChild(d);setTimeout(()=>d.remove(),2900);}
let noticeTO=0;
function showNotice(txt,ms=3500,cls=''){const n=$('notice');n.className='';n.textContent=txt;if(cls)n.classList.add(cls);void n.offsetWidth;n.classList.add('show');clearTimeout(noticeTO);noticeTO=setTimeout(()=>n.classList.remove('show'),ms);}
let subTO=0;
function showSub(txt,ms=2500){const s=$('subtitle');s.textContent=txt;s.classList.add('show');clearTimeout(subTO);subTO=setTimeout(()=>s.classList.remove('show'),ms);}
function ask(q,btns){$('askQ').textContent=q;const b=$('askBtns');b.innerHTML='';btns.forEach(([label,fn,go])=>{const e=document.createElement('button');e.textContent=label;if(go)e.className='go';e.onclick=()=>{hideAsk();fn&&fn();};b.appendChild(e);});$('ask').classList.add('show');}
function hideAsk(){$('ask').classList.remove('show');}
$('ahBtn').onclick=()=>{const nowT=performance.now();if(nowT-NET.lastSay<1200)return;NET.lastSay=nowT;if(NET.mode==='on'&&NET.say)NET.say.send(1).catch(()=>{});const w=level===2?'C’est bon~ !':sayWords[0];bubbleAt(pos.x,pos.y+(lying?1:2.35)+sink,pos.z,w);ahSound(rnd(165,200),.24,0);me.joy=1.4;
 const near=guests.map(G=>({G,d:G.a.g.position.distanceTo(me.g.position)})).filter(o=>o.d<30).sort((a,b)=>a.d-b.d).slice(0,2);
 near.forEach((o,i)=>setTimeout(()=>guestSay(o.G),900+i*900+Math.random()*700));};
const HEADS=[['mine','없음'],['towel','수건'],['yang','양머리']];let headI=0;
function updHeadBtn(){$('headBtn').textContent='머리: '+(headI===0?(myLook.ht?HATS[myLook.ht][0]:'없음'):HEADS[headI][1]);}
$('headBtn').onclick=()=>{headI=(headI+1)%3;setHead(me,HEADS[headI][0]);updHeadBtn();};updHeadBtn();
const OUTS=['clothes','towel','jjim'];
$('dressBtn').onclick=()=>{const n=OUTS[(OUTS.indexOf(me.outfit)+1)%3];setOutfit(me,n);popText(`${OUT_LABEL[n]}(으)로 갈아입었어요`);updDress();};
function updDress(){$('dressBtn').textContent=`👕 ${OUT_LABEL[OUTS[(OUTS.indexOf(me.outfit)+1)%3]]}(으)로 갈아입기`;}
$('lieBtn').onclick=()=>{if(lying){lying=null;}else{const m=nearMat();if(m){lying=m;pos.x=m.x;pos.z=m.z;}}};
function nearMat(){if(level===2)return nearLounger();if(level===1)return nearSleep();if(level!==-1)return null;let best=null,bd=1.1;mats.forEach(m=>{const d=Math.hypot(pos.x-m.x,pos.z-m.z);if(d<bd){bd=d;best=m;}});return best;}
// ---- shop: items, wristband tag, fullness ----
// 💃 울랄라! 스낵바 (SNACK, 2026-12-09) — 메뉴는 claude/울랄라스낵바_메뉴구성안.md. 계절 메뉴는 KST 날짜로 자동(겨울 12~2월 w / 여름 6~8월 s)
// t: drink(음료 1점) · tea(차 .5) · snack/egg/ice(간식 2) · ramen(컵라면 2, 3분) · set · item(목욕용품). o: 야외점에도 있음
// ===== 🍽 음식 사진(Blender, 2026-12-27): assets/snack_items.webp (24칸 6열, 192px, 투명) =====
// 마시기·먹기 그림과 매점·식당 메뉴 아이콘으로 씀. 순서는 next/tools/food.py ITEM_ORDER와 같아야 함. 사진이 안 오면(?v4·실패) 예전 SVG·이모지 그대로.
const NXI={im:null,url:{},ord:['sikhye','banana','coffee','berry','ion','misu','greentea','ssang','daechu','yuja','sujeong','soda','beer','makgeolli','potato','goguma','hotbar','ttbk','squid','egg','monaka','jjujju','bingsu','ramen']};
if(!NX.old){const im=new Image();im.onload=()=>{NXI.im=im;};im.src='assets/snack_items.webp';}
function nxiUrl(k){const i=NXI.ord.indexOf(k);if(!NXI.im||i<0)return null;if(!NXI.url[k]){const c=document.createElement('canvas');c.width=c.height=192;c.getContext('2d').drawImage(NXI.im,(i%6)*192,((i/6)|0)*192,192,192,0,0,192,192);NXI.url[k]=c.toDataURL('image/png');}return NXI.url[k];}
function nxiSet(el,k){const u=nxiUrl(k);if(!u){el.classList.remove('img');el.setAttribute('viewBox','0 0 110 240');return false;}el.classList.add('img');el.setAttribute('viewBox','0 0 192 192');el.innerHTML=`<image href="${u}" width="192" height="192"/>`;return true;}
function nxiIcon(k){const i=NXI.ord.indexOf(k);return NX.old||i<0?'':`<i class="ic" style="background-position:-${(i%6)*36}px -${((i/6)|0)*36}px"></i>`;}
const nxiName=n=>n.replace(/^\S+\s/,'');
const ITEMS=[
 {sec:'🎁 세트'},{k:'setA',n:'🍚🥚 국룰 세트',p:'4,500',t:'set',of:['sikhye','egg'],msg:'식혜에 계란, 이게 국룰이지'},{k:'setB',n:'💃 울랄라 세트',p:'7,000',t:'set',of:['ramen','egg','sikhye'],msg:'울랄라~! 💃'},
 {sec:'🧊 시원한 음료'},{k:'sikhye',n:'🍚 살얼음 식혜',p:'3,000',t:'drink',o:1},{k:'banana',n:'🍌 바나나우유',p:'1,800',t:'drink',o:1},{k:'coffee',n:'☕ 커피우유',p:'1,800',t:'drink',o:1},
 {k:'berry',n:'🍓 딸기우유',p:'1,800',t:'drink',o:1},{k:'ion',n:'💧 이온음료',p:'2,000',t:'drink',o:1},{k:'misu',n:'🌾 얼음 미숫가루',p:'3,500',t:'drink',o:1},
 {sec:'♨ 따뜻한 차'},{k:'greentea',n:'🍵 녹차',p:'2,000',t:'tea'},{k:'ssang',n:'🥚 쌍화차',p:'3,500',t:'tea'},{k:'daechu',n:'🔴 대추차',p:'3,500',t:'tea'},{k:'yuja',n:'🍋 유자차',p:'3,000',t:'tea',season:'w'},
 {sec:'🥚 계란·간식'},{k:'egg',n:'🥚 맥반석 계란 (2알)',p:'2,000',t:'egg',o:1},{k:'potato',n:'🥔 구운 감자',p:'3,000',t:'snack',e:'🥔',msg:'앗뜨뜨! (손 바꿔 쥐기)'},{k:'goguma',n:'🍠 군고구마',p:'3,000',t:'snack',e:'🍠',msg:'호호 불어 먹는 맛',season:'w'},
 {k:'hotbar',n:'🍢 핫바',p:'3,000',t:'snack',e:'🍢',msg:'케첩이 찜질복에 묻을 뻔'},{k:'ttbk',n:'🌶 컵 떡볶이',p:'4,000',t:'snack',e:'🌶',msg:'맵다! 식혜 어디 갔어'},{k:'squid',n:'🦑 버터 오징어',p:'5,000',t:'snack',e:'🦑',msg:'찜질방 냄새의 정체'},
 {k:'ramen',n:'🍜 컵라면',p:'3,000',t:'ramen'},
 {sec:'🍦 차가운 간식'},{k:'monaka',n:'🍦 모나카 아이스크림',p:'2,000',t:'ice',e:'🍦',msg:'찜질 후 아이스크림은 국룰',o:1},{k:'jjujju',n:'🧊 쭈쭈바',p:'1,500',t:'ice',e:'🧊',msg:'쭉쭉~',o:1},{k:'bingsu',n:'🍧 팥빙수',p:'6,000',t:'ice',e:'🍧',msg:'머리가 띵~!',season:'s',o:1},
 {sec:'🧴 목욕용품'},{k:'ttae',n:'🧽 때밀이 수건',p:'1,500',t:'item'},{k:'soap',n:'🧼 비누',p:'1,000',t:'item'},{k:'shampoo',n:'🧴 샴푸 (1회용)',p:'1,000',t:'item'},{k:'razor',n:'🪒 일회용 면도기',p:'1,000',t:'item'},
 {k:'tooth',n:'🪥 칫솔+치약',p:'1,500',t:'item'},{k:'wash',n:'🫧 바디워시',p:'1,500',t:'item'},{k:'tie',n:'🎀 머리끈',p:'500',t:'item'},{k:'lotion',n:'💧 스킨로션 샘플',p:'1,000',t:'item'},{k:'undies',n:'🩲 일회용 속옷',p:'3,000',t:'item'},{k:'hair',n:'🌬 드라이기 (3분)',p:'200',t:'item'},
];
function kstSeason(){const m=new Date(Date.now()+324e5).getUTCMonth()+1;return m===12||m<=2?'w':m>=6&&m<=8?'s':'';}
let shopKind='main';
function buildMenu(kind){shopKind=kind;const out=kind==='out',ss=kstSeason();
 let h=`<h3>💃 울랄라! 스낵바${out?' · 야외점':kind==='wing'?' · 쉼터점':''} <span id="menuX">✕</span></h3><div class="note">팔찌로 「삑」 태그하면 나갈 때 한꺼번에 계산돼요${out?' · 야외점은 음료·계란·아이스크림만':''}</div>`;let open=false,secH='',cnt=0;
 const flush=()=>{if(cnt)h+=secH+'<div class="grid">'+buf+'</div>';};let buf='';
 ITEMS.forEach(it=>{if(it.sec){flush();secH=`<div class="sec">${it.sec}</div>`;buf='';cnt=0;return;}
  if(it.season&&it.season!==ss)return;if(out&&!it.o)return;
  buf+=`<button data-k="${it.k}">${nxiIcon(it.k)?nxiIcon(it.k)+nxiName(it.n):it.n}${it.season?`<em style="font-size:9px;color:#c0392b;font-style:normal"> ${it.season==='w'?'겨울':'여름'} 한정</em>`:''}<small>${it.p}원</small></button>`;cnt++;});flush();
 $('menu').innerHTML=h;$('menuX').onclick=()=>$('menu').classList.remove('show');
 document.querySelectorAll('#menu button[data-k]').forEach(b=>b.onclick=()=>buyItem(ITEMS.find(i=>i.k===b.dataset.k)));}
$('shopBtn').onclick=()=>{const m=$('menu');if(m.classList.contains('show')){m.classList.remove('show');return;}
 const s=shops.find(s=>s.lv===level&&Math.hypot(pos.x-s.x,pos.z-s.z)<s.r);buildMenu(s&&s.k||'main');m.dataset.own='shop';m.classList.add('show');};
const DR={coffee:{liq:'#b5784a',label:['커피','우유'],shape:'bottle',msg:'캬~ 목욕 끝엔 커피우유'},banana:{liq:'#f3d36b',label:['바나나','우유'],shape:'jar',msg:'달다 달아~'},sikhye:{liq:'#efe3c4',label:['식혜'],shape:'cup',msg:'살얼음 사각사각~'},greentea:{liq:'#86ad55',label:['녹차'],shape:'yunomi',msg:'후~ 속이 따뜻해요'}};
Object.assign(DR,{banana:{liq:'#f3d36b',label:['바나나','우유'],shape:'jar',msg:'역시 목욕 끝엔 이거지'},coffee:{liq:'#b5784a',label:['커피','우유'],shape:'bottle',msg:'허리에 손 얹고 원샷!'},sikhye:{liq:'#efe3c4',label:['식혜'],shape:'cup',msg:'캬~ 마지막 밥알이 안 나온다…'},
 berry:{liq:'#f5a3b8',label:['딸기','우유'],shape:'jar',msg:'분홍분홍해졌다'},ion:{liq:'#d4ecf8',label:['이온','음료'],shape:'bottle',msg:'땀 뺀 만큼 채운다!'},misu:{liq:'#d9bf8f',label:['미숫','가루'],shape:'cup',msg:'고소함이 목을 타고 흐른다'},
 ssang:{liq:'#6a3a1c',label:['쌍화차'],shape:'yunomi',msg:'노른자 동동… 어르신 입맛 인증'},daechu:{liq:'#8a2a1a',label:['대추차'],shape:'yunomi',msg:'몸이 사르르 녹는다'},yuja:{liq:'#f2c14a',label:['유자차'],shape:'yunomi',msg:'겨울엔 역시 유자'}});
const SH={bottle:['M38 6h34v30q0 14 16 30q12 14 12 34v110q0 14-14 14H24q-14 0-14-14V100q0-20 12-34q16-16 16-30z',58,[34,0,42,12]],jar:['M40 22h30v16q0 8 10 14q22 14 22 50v92q0 22-22 22H30q-22 0-22-22v-92q0-36 22-50q10-6 10-14z',70,[36,14,38,12]],cup:['M12 64h86l-11 156q-1 12-12 12H35q-11 0-12-12z',78,[8,56,94,10]],yunomi:['M16 96h78q6 0 6 6v104q0 26-26 26H36q-26 0-26-26V102q0-6 6-6z',110,null]};
function drinkSVG(k){const d=DR[k],s=SH[d.shape];let h=`<defs><clipPath id="dclip"><path d="${s[0]}"/></clipPath></defs><g clip-path="url(#dclip)"><rect width="110" height="240" fill="rgba(235,242,246,.35)"/><g class="liq"><rect x="0" y="${s[1]}" width="110" height="${240-s[1]}" fill="${d.liq}"/>`;
 if(k==='sikhye')for(let i=0;i<26;i++)h+=`<ellipse cx="${20+Math.random()*70}" cy="${s[1]+20+Math.random()*130}" rx="2.2" ry="1.3" fill="#fffaf0"/>`;
 h+=`</g></g><path d="${s[0]}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="3"/>`;
 if(s[2])h+=`<rect x="${s[2][0]}" y="${s[2][1]}" width="${s[2][2]}" height="${s[2][3]}" rx="3" fill="${k==='banana'?'#5aa0d8':'#e0e0d8'}"/>`;
 if(k==='sikhye')h+='<line x1="70" y1="20" x2="62" y2="150" stroke="#e85a5a" stroke-width="5" stroke-linecap="round"/>';
 if(DR[k].shape==='yunomi')h+='<path class="stm" d="M40 80q-8-14 0-26t0-26M60 82q-8-14 0-26t0-26M78 80q-8-14 0-26" stroke="rgba(255,255,255,.8)" stroke-width="3" fill="none"/>';
 const ly=d.shape==='yunomi'?165:150;
 h+=`<rect x="20" y="${ly-26}" width="70" height="${d.label.length*24+10}" rx="6" fill="#fff7ea"/>`;
 d.label.forEach((t,i)=>h+=`<text x="55" y="${ly-4+i*24}" text-anchor="middle" font-family="HsGlidingSerif,serif" font-weight="700" font-size="${t.length>2?15:18}" fill="#8a3b22">${t}</text>`);
 return h;}
const eggSVG='<ellipse cx="55" cy="130" rx="40" ry="52" fill="#8a5a36"/><ellipse cx="42" cy="108" rx="10" ry="16" fill="rgba(255,255,255,.35)"/><g fill="#5a3a20">'+Array.from({length:14},()=>`<circle cx="${30+Math.random()*50}" cy="${95+Math.random()*75}" r="1.6"/>`).join('')+'</g>';
const FULL_MSG='배가 불러서 먹을 수 없다.\n탈수기가 나를 돌려도 물이 한바가지는 나오겠다';
let busy=false,fullUntil=0,drinkTimes=[];
function tagAnim(){const t=$('tagfx');t.classList.remove('go');void t.getBoundingClientRect();t.classList.add('go');beepSnd();}
function recordTab(it){try{const a=JSON.parse(localStorage.getItem('morak-next-tab')||'[]');a.push({k:it.k,n:it.n,p:it.p,t:Date.now()});localStorage.setItem('morak-next-tab',JSON.stringify(a.slice(-200)));}catch(_){}}
// 배부름(공통 · 식당도 씀): 음료 1 · 차 .5 · 간식 2 · 식사 4. 1분 안에 4점 넘으면 2분 동안 못 먹음
const FULLP={drink:1,tea:.5,snack:2,egg:2,ice:2,ramen:2,meal:4};let eatLog=[];
function eatOk(t){const now=Date.now();if(now<fullUntil){awkwardSnd();showNotice(FULL_MSG,4000,'full');return false;}return true;}
function eatAdd(t){const now=Date.now();eatLog=eatLog.filter(e=>now-e[0]<60000);eatLog.push([now,FULLP[t]||1]);if(eatLog.reduce((a,e)=>a+e[1],0)>4){fullUntil=now+120000;eatLog=[];setTimeout(()=>{awkwardSnd();showNotice(FULL_MSG,4500,'full');},2600);return true;}return false;}
function nearBananaBath(){return pools.some(p=>p.name&&p.name.includes('바나나')&&Math.hypot(pos.x-p.x,pos.z-p.z)<(p.r||Math.max(p.w||0,p.d||0))+3);}
const RAMEN={on:false,t:0};
{const d=document.createElement('div');d.id='ramenT';d.style.cssText='position:fixed;right:14px;top:96px;background:rgba(40,24,14,.82);color:#ffe2b0;padding:6px 10px;border-radius:12px;font:700 13px var(--f-sign);display:none;z-index:4';document.body.appendChild(d);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='ramenBtn';b.textContent='🍜 뚜껑 열기';$('shopBtn').after(b);
 b.onclick=()=>{if(!RAMEN.on)return;const el=180-RAMEN.t;
  if(el<90){popText('…아직 면이 딱딱하다. 조금만 더');return;}
  RAMEN.on=false;b.classList.remove('show');$('ramenT').style.display='none';slurpSnd();popText(el<170?'꼬들파 인정 🍜 후루룩~':'후루룩~ 🍜');}}
function ramenStart(){RAMEN.on=true;RAMEN.t=180;pourSnd();popText('정수기에서 뜨거운 물 쪼르륵… 뚜껑 덮고 3분');$('ramenT').style.display='block';$('ramenBtn').classList.add('show');}
function ramenFrame(dt){if(!RAMEN.on)return;const was=RAMEN.t;RAMEN.t=Math.max(0,RAMEN.t-dt);$('ramenT').textContent=RAMEN.t>0?`🍜 컵라면 ${Math.floor(RAMEN.t/60)}:${String(Math.floor(RAMEN.t%60)).padStart(2,'0')}`:'🍜 다 됐다!';
 if(was>0&&RAMEN.t<=0){chimeSnd&&chimeSnd();popText('🍜 다 됐다!');}$('ramenBtn').classList.add('show');}
function eatEmoji(e,k){const el=$('drink');el.classList.remove('go','eat');void el.getBoundingClientRect();if(!(k&&nxiSet(el,k))){el.classList.remove('img');el.setAttribute('viewBox','0 0 110 240');el.innerHTML=`<text x="55" y="150" font-size="90" text-anchor="middle">${e}</text>`;}el.classList.add('eat');crunch();}
function consume(it,done){const el=$('drink');
 if(it.t==='ramen'){ramenStart();eatAdd('ramen');done();return;}
 if(it.t==='egg'){el.classList.remove('go','eat');void el.getBoundingClientRect();if(!nxiSet(el,'egg'))el.innerHTML=eggSVG;el.classList.add('eat');crunch();eatAdd('egg');setTimeout(()=>{popText('톡톡 까서 소금 콕! 노른자가 갈색이다');done();},2300);return;}
 if(it.e){eatEmoji(it.e,it.k);eatAdd(it.t);if(it.k==='squid')setTimeout(()=>showSub('(옆 손님) 어디서 오징어 냄새…?',2400),2600);setTimeout(()=>{popText(it.msg);done();},2300);return;}
 el.classList.remove('go','eat');void el.getBoundingClientRect();if(!nxiSet(el,it.k))el.innerHTML=drinkSVG(it.k);el.classList.add('go');gulp();eatAdd(it.t);
 let msg=DR[it.k].msg;if(it.k==='banana'&&nearBananaBath())msg='…자기 자신을 마시는 기분';
 setTimeout(()=>{popText(msg);if(it.k==='sikhye')setTimeout(()=>popText('(컵을 털어 본다) …밥알 세 톨 남았다'),1800);done();},2400);}
function buyItem(it){if(!it||busy)return;$('menu').classList.remove('show');
 if(it.t!=='item'&&!eatOk(it.t))return;if(it.t==='ramen'&&RAMEN.on){popText('컵라면은 하나씩만요~');return;}
 busy=true;tagAnim();recordTab(it);
 setTimeout(()=>{
  if(it.t==='item'){popText(`${it.n} 가방에 쏙 · 나갈 때 계산`);busy=false;return;}
  if(it.t==='set'){const q=it.of.map(k=>ITEMS.find(i=>i.k===k));const next=()=>{const x=q.shift();if(!x){popText(it.msg);if(it.k==='setB')ahSound&&ahSound(330,.2,0);busy=false;return;}consume(x,()=>setTimeout(next,600));};next();return;}
  consume(it,()=>{busy=false;});
 },1300);}
// ---- 세신 call bell ----
let bellPending=false;
$('bellBtn').onclick=()=>{dingdong();if(bellPending){popText('띵동~ (아직 안 오심)');return;}bellPending=true;popText('띵동~ 사장님을 불렀어요');setTimeout(()=>{bellPending=false;showNotice('사장님이 잠시 자리를 비운 듯 하다',4000);},20000);};
// ---- 626호 door ----
const LAB_MSG='개발자가 성인 Adhd를 앓고 있어 정리가 잘 안되는 관계로 추후 개방할려고 합니다. 껄껄';
let labState=0; // 0 idle, 1 triggered
function labTrigger(){labState=1;awkwardSnd();showNotice(LAB_MSG,4200,'red');
 setTimeout(()=>{if(labState!==1)return;ask('문을 두들길까요?',[['똑똑 두들기기',()=>{knockSnd();setTimeout(()=>{voice([['eu',.15],['eu',.13],['i',.13],['eu',.16],['a',.22],['i',.14],['a',.13],['yo',.5]],230,.22,0,true);showSub('“튼트리는 잘 있나요~?”',2800);},800);setTimeout(()=>showNotice('개발자가 아직 출근하지 않았습니다.\n이제 막 옷을 입고 있다고 합니다',4500),800+2800+400);},true],['그냥 갈래요',null]]);},4400);}
// ---- fake chat ([속마음]) — stays on this screen only, never sent ----
const chatEl=$('chat'),chatLog=$('chatLog');
function setChat(open){chatEl.classList.toggle('show',open);$('chatBtn').style.display=open?'none':'block';}
$('chatBtn').onclick=()=>{setChat(true);$('chatBtn').classList.remove('new');if(!coarse)$('chatIn').focus();};
$('chatX').onclick=()=>setChat(false);
// 💬 v4.1 진짜 채팅: 같은 탕방(P2P) 사람들에게 보냄. 기록은 안 남음. 가끔 지배인 심이 「쉿~」 하고 끼어듦.
const CHAT={last:0,shh:0,bub:[],BAD:/(씨\s*발|시\s*발|ㅅ\s*ㅂ|ㅆ\s*ㅂ|병\s*신|ㅂ\s*ㅅ|좆|존\s*나|졸\s*라|개\s*새|지\s*랄|ㅈ\s*ㄹ|미친\s*놈|미친\s*년|꺼\s*져|fuck|shit|bitch)/gi};
const chatClean=t=>String(t).replace(/[\u0000-\u001f]/g,'').trim().slice(0,80).replace(CHAT.BAD,m=>'♨'.repeat(Math.min(3,m.replace(/\s/g,'').length)));
function chatLine(who,txt,cls){const d=document.createElement('div');if(cls)d.className=cls;if(who){const b=document.createElement('b');b.textContent=who+': ';d.appendChild(b);}d.appendChild(document.createTextNode(txt));chatLog.appendChild(d);
 while(chatLog.children.length>60)chatLog.removeChild(chatLog.firstChild);chatLog.scrollTop=chatLog.scrollHeight;}
function chatBubble(av,txt,y){if(!av||!av.g)return;const lines=[];let t=txt;while(t.length&&lines.length<2){lines.push(t.slice(0,16));t=t.slice(16);}if(t.length)lines[1]=lines[1].slice(0,15)+'…';
 const tex=canvasTex(512,lines.length>1?176:112,(g,w,h)=>{g.font='bold 40px "Noto Sans KR", sans-serif';const tw=Math.min(w-8,Math.max(...lines.map(l=>g.measureText(l).width))+44);
  g.fillStyle='rgba(255,255,255,.94)';g.beginPath();if(g.roundRect)g.roundRect((w-tw)/2,4,tw,h-24,28);else g.rect((w-tw)/2,4,tw,h-24);g.fill();g.beginPath();g.moveTo(w/2-14,h-21);g.lineTo(w/2+14,h-21);g.lineTo(w/2,h-2);g.fill();
  g.fillStyle='#2a2440';g.textAlign='center';g.textBaseline='middle';lines.forEach((l,i)=>g.fillText(l,w/2,4+(h-24)/(lines.length*2)*(i*2+1)));});
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2,lines.length>1?.69:.44,1);sp.position.y=y||2.5;sp.renderOrder=5;
 CHAT.bub=CHAT.bub.filter(b=>{if(b.av===av){b.av.g.remove(b.sp);b.sp.material.map.dispose();return false;}return true;});av.g.add(sp);CHAT.bub.push({av,sp,t:5.5});}
function chatFrame(dt){CHAT.bub=CHAT.bub.filter(b=>{b.t-=dt;b.sp.material.opacity=Math.min(1,b.t/.6);if(b.t>0)return true;b.av.g.remove(b.sp);b.sp.material.map.dispose();return false;});}
function chatRecv(d,id){const p=NET.peers.get(id);if(!p||!d||typeof d.m!=='string')return;const now=performance.now();if(now-(p.lastChat||0)<800)return;p.lastChat=now;
 const m=chatClean(d.m);if(!m)return;const nm=(p.a.look&&p.a.look.n)||'손님';chatLine(nm,m);if(lvOf(p.t.y)===level)chatBubble(p.a,m,p.t.l?1.3:2.5);
 if(!chatEl.classList.contains('show')){$('chatBtn').classList.add('new');}}
$('chatForm').onsubmit=e=>{e.preventDefault();const v=chatClean($('chatIn').value);if(!v)return;const now=performance.now();if(now-CHAT.last<900)return;CHAT.last=now;$('chatIn').value='';
 const alone=!(NET.mode==='on'&&NET.peers.size);if(NET.mode==='on'&&NET.chat)NET.chat.send({m:v}).catch(()=>{});
 chatLine((myLook&&myLook.n)||'나',v,'mine');chatBubble(me,v,lying?1.3:2.5);
 if(alone&&!CHAT.soloTold){CHAT.soloTold=1;setTimeout(()=>chatLine('','지금 이 탕방엔 나 혼자예요. 누가 들어오면 보여요','sys'),300);}
 if(now-CHAT.shh>70000&&Math.random()<.18){CHAT.shh=now;setTimeout(()=>chatLine('',level===2?'Chut~ un peu de calme dans les thermes… (Le gérant Sim)':'쉿~ 온천에서는 조금만 조용히… 🤫 (지배인 심)','warn'),900);}
 if(coarse)$('chatIn').blur();};
// ---- top buttons ----
$('timeBtn').onclick=()=>{modeI=(modeI+1)%modes.length;};
$('snowBtn').onclick=()=>{snowOn=!snowOn;$('snowBtn').textContent=snowOn?'❄ 눈 켜짐':'❄ 눈 꺼짐';$('snowBtn').classList.toggle('off',!snowOn);};
$('soundBtn').onclick=()=>{soundOn=!soundOn;if(master)master.gain.value=soundOn?.9:0;if(soakLP){soakLP.disconnect();if(soundOn)soakLP.connect(AC.destination);}$('soundBtn').textContent=soundOn?'🔊 소리':'🔇 소리';$('soundBtn').classList.toggle('off',!soundOn);};
$('helpBtn').onclick=()=>$('help').classList.toggle('show');
$('enter').onclick=()=>{initAudio();$('intro').classList.add('open');setTimeout(()=>$('intro').style.display='none',1500);setTimeout(()=>openKiosk(true),1000);};
