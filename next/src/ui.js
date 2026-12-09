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
const ITEMS=[
 {sec:'🥤 마실 것'},{k:'coffee',n:'☕ 커피우유',p:'2,000',t:'drink'},{k:'banana',n:'🍌 바나나우유',p:'2,000',t:'drink'},{k:'sikhye',n:'🍚 식혜',p:'2,500',t:'drink'},{k:'greentea',n:'🍵 녹차',p:'1,500',t:'drink'},
 {sec:'🥚 먹을 것'},{k:'egg',n:'🥚 맥반석 계란',p:'2개 2,000',t:'egg'},
 {sec:'🧴 목욕용품'},{k:'ttae',n:'🧽 때밀이 수건',p:'1,500',t:'item'},{k:'soap',n:'🧼 비누',p:'1,000',t:'item'},{k:'shampoo',n:'🧴 샴푸 (1회용)',p:'1,000',t:'item'},{k:'razor',n:'🪒 일회용 면도기',p:'1,000',t:'item'},
 {k:'tooth',n:'🪥 칫솔+치약',p:'1,500',t:'item'},{k:'wash',n:'🫧 바디워시',p:'1,500',t:'item'},{k:'tie',n:'🎀 머리끈',p:'500',t:'item'},{k:'lotion',n:'💧 스킨로션 샘플',p:'1,000',t:'item'},{k:'undies',n:'🩲 일회용 속옷',p:'3,000',t:'item'},{k:'hair',n:'🌬 드라이기 (3분)',p:'200',t:'item'},
];
{let h='<h3>매점 <span id="menuX">✕</span></h3><div class="note">팔찌로 태그하면 나갈 때 한꺼번에 계산돼요</div>';let open=false;
 ITEMS.forEach(it=>{if(it.sec){if(open)h+='</div>';h+=`<div class="sec">${it.sec}</div><div class="grid">`;open=true;}else h+=`<button data-k="${it.k}">${it.n}<small>${it.p}원</small></button>`;});h+='</div>';$('menu').innerHTML=h;}
$('shopBtn').onclick=()=>$('menu').classList.toggle('show');
$('menuX').onclick=()=>$('menu').classList.remove('show');
const DR={coffee:{liq:'#b5784a',label:['커피','우유'],shape:'bottle',msg:'캬~ 목욕 끝엔 커피우유'},banana:{liq:'#f3d36b',label:['바나나','우유'],shape:'jar',msg:'달다 달아~'},sikhye:{liq:'#efe3c4',label:['식혜'],shape:'cup',msg:'살얼음 사각사각~'},greentea:{liq:'#86ad55',label:['녹차'],shape:'yunomi',msg:'후~ 속이 따뜻해요'}};
const SH={bottle:['M38 6h34v30q0 14 16 30q12 14 12 34v110q0 14-14 14H24q-14 0-14-14V100q0-20 12-34q16-16 16-30z',58,[34,0,42,12]],jar:['M40 22h30v16q0 8 10 14q22 14 22 50v92q0 22-22 22H30q-22 0-22-22v-92q0-36 22-50q10-6 10-14z',70,[36,14,38,12]],cup:['M12 64h86l-11 156q-1 12-12 12H35q-11 0-12-12z',78,[8,56,94,10]],yunomi:['M16 96h78q6 0 6 6v104q0 26-26 26H36q-26 0-26-26V102q0-6 6-6z',110,null]};
function drinkSVG(k){const d=DR[k],s=SH[d.shape];let h=`<defs><clipPath id="dclip"><path d="${s[0]}"/></clipPath></defs><g clip-path="url(#dclip)"><rect width="110" height="240" fill="rgba(235,242,246,.35)"/><g class="liq"><rect x="0" y="${s[1]}" width="110" height="${240-s[1]}" fill="${d.liq}"/>`;
 if(k==='sikhye')for(let i=0;i<26;i++)h+=`<ellipse cx="${20+Math.random()*70}" cy="${s[1]+20+Math.random()*130}" rx="2.2" ry="1.3" fill="#fffaf0"/>`;
 h+=`</g></g><path d="${s[0]}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="3"/>`;
 if(s[2])h+=`<rect x="${s[2][0]}" y="${s[2][1]}" width="${s[2][2]}" height="${s[2][3]}" rx="3" fill="${k==='banana'?'#5aa0d8':'#e0e0d8'}"/>`;
 if(k==='sikhye')h+='<line x1="70" y1="20" x2="62" y2="150" stroke="#e85a5a" stroke-width="5" stroke-linecap="round"/>';
 if(k==='greentea')h+='<path class="stm" d="M40 80q-8-14 0-26t0-26M60 82q-8-14 0-26t0-26M78 80q-8-14 0-26" stroke="rgba(255,255,255,.8)" stroke-width="3" fill="none"/>';
 const ly=d.shape==='yunomi'?165:150;
 h+=`<rect x="20" y="${ly-26}" width="70" height="${d.label.length*24+10}" rx="6" fill="#fff7ea"/>`;
 d.label.forEach((t,i)=>h+=`<text x="55" y="${ly-4+i*24}" text-anchor="middle" font-family="HsGlidingSerif,serif" font-weight="700" font-size="${t.length>2?15:18}" fill="#8a3b22">${t}</text>`);
 return h;}
const eggSVG='<ellipse cx="55" cy="130" rx="40" ry="52" fill="#8a5a36"/><ellipse cx="42" cy="108" rx="10" ry="16" fill="rgba(255,255,255,.35)"/><g fill="#5a3a20">'+Array.from({length:14},()=>`<circle cx="${30+Math.random()*50}" cy="${95+Math.random()*75}" r="1.6"/>`).join('')+'</g>';
const FULL_MSG='배가 불러서 먹을 수 없다.\n탈수기가 나를 돌려도 물이 한바가지는 나오겠다';
let busy=false,fullUntil=0,drinkTimes=[];
function tagAnim(){const t=$('tagfx');t.classList.remove('go');void t.getBoundingClientRect();t.classList.add('go');beepSnd();}
function recordTab(it){try{const a=JSON.parse(localStorage.getItem('morak-next-tab')||'[]');a.push({k:it.k,n:it.n,p:it.p,t:Date.now()});localStorage.setItem('morak-next-tab',JSON.stringify(a.slice(-200)));}catch(_){}}
document.querySelectorAll('#menu button[data-k]').forEach(b=>b.onclick=()=>{const it=ITEMS.find(i=>i.k===b.dataset.k);if(!it||busy)return;$('menu').classList.remove('show');
 const now=Date.now();if(it.t!=='item'&&now<fullUntil){awkwardSnd();showNotice(FULL_MSG,4000,'full');return;}
 busy=true;tagAnim();recordTab(it);
 setTimeout(()=>{
  if(it.t==='item'){popText(`${it.n} 가방에 쏙 · 나갈 때 계산`);busy=false;return;}
  const el=$('drink');el.classList.remove('go','eat');void el.getBoundingClientRect();
  if(it.t==='egg'){el.innerHTML=eggSVG;el.classList.add('eat');crunch();setTimeout(()=>{popText('톡! 껍질 까서 한 입에 냠');busy=false;eggGot();},2300);return;}
  el.innerHTML=drinkSVG(it.k);el.classList.add('go');gulp();
  drinkTimes=drinkTimes.filter(t=>now-t<60000);drinkTimes.push(now);const isFull=drinkTimes.length>=3;if(isFull){fullUntil=now+120000;drinkTimes=[];}
  setTimeout(()=>{if(isFull){awkwardSnd();showNotice(FULL_MSG,4500,'full');}else popText(DR[it.k].msg);busy=false;},2400);
 },1300);});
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
