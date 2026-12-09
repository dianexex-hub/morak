// ================= front-desk kiosk (self check-in) =================
function tapSnd(){if(!ok())return;S.tone(1250,AC.currentTime,.07,.05,'square');}
function kioskJingle(){if(!ok())return;const t=AC.currentTime;[784,988,1175,1568].forEach((f,i)=>{S.tone(f,t+i*.11,.4,.07,'triangle');S.tone(f*2,t+i*.11,.15,.015);});}
function printSnd(){if(!ok())return;const t=AC.currentTime;for(let i=0;i<16;i++)S.noise(t+i*.075,.06,.22,'bandpass',2200+(i%2)*700,3);S.tone(2100,t+1.3,.12,.07,'square');S.tone(2100,t+1.45,.12,.07,'square');}
const KSTEPS=[['name','닉네임'],['face','얼굴'],['top','상의'],['bot','하의'],['hat','모자'],['acc','액세서리'],['done','확인']];
const NICK_A=['뜨끈한','촉촉한','노곤한','보들보들','미끈한','개운한','말랑한','몽글몽글','따끈한','반질반질'],NICK_B=['계란','식혜','귤','수건','바가지','오리','양머리','때타올','바나나우유','목욕바구니'];
const randNick=()=>(NICK_A[(Math.random()*NICK_A.length)|0]+' '+NICK_B[(Math.random()*NICK_B.length)|0]).slice(0,10);
let kioskOpen=false,kStep=0,kLook=null,kFirst=true,kR=null,kScene,kCam,kAv=null,kYaw=.35,kDrag=null,kT=0,myLocker=0;
function kInit(){const cv=$('kCv');kR=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});kR.setPixelRatio(Math.min(2,devicePixelRatio||1));
 kScene=new THREE.Scene();kCam=new THREE.PerspectiveCamera(30,1,.1,50);kCam.position.set(0,1.05,4.3);kCam.lookAt(0,.88,0);
 kScene.add(new THREE.HemisphereLight(0xffffff,0x9a8a7a,.95));const dl=new THREE.DirectionalLight(0xffffff,.65);dl.position.set(2,4,3);kScene.add(dl);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(.75,40),new THREE.MeshLambertMaterial({color:0xe9dcc6}));fl.rotation.x=-Math.PI/2;kScene.add(fl);
 kAv=buildAvatar(kLook.sk,'clothes','mine',kLook);kScene.add(kAv.g);
 cv.addEventListener('pointerdown',e=>{kDrag=e.clientX;try{cv.setPointerCapture(e.pointerId);}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(kDrag!==null){kYaw+=(e.clientX-kDrag)*.012;kDrag=e.clientX;}});
 const up=()=>kDrag=null;cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);}
function kRender(){if(!kioskOpen)return;requestAnimationFrame(kRender);const cv=$('kCv'),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 const pr=kR.getPixelRatio();if(cv.width!==Math.round(w*pr)||cv.height!==Math.round(h*pr))kR.setSize(w,h,false);
 kCam.aspect=w/h;kCam.fov=w/h<.8?38:30;kCam.updateProjectionMatrix();kT+=.016;
 if(kDrag===null)kYaw+=.004;kAv.g.rotation.y=kYaw+Math.sin(kT*.7)*.15;kAv.arms[0].rotation.x=Math.sin(kT*1.6)*.12;kAv.arms[1].rotation.x=-Math.sin(kT*1.6)*.12;kAv.body.position.y=Math.abs(Math.sin(kT*1.6))*.012;
 kR.render(kScene,kCam);}
function kRefresh(){applyLook(kAv,kLook);if(kAv.nameS)kAv.nameS.visible=false;setOutfit(kAv,'clothes');setHead(kAv,'mine');$('kTag').textContent=kLook.n||'닉네임';$('kTag').classList.toggle('empty',!kLook.n);}
function openKiosk(first){kFirst=!!first;kLook=Object.assign({},myLook);kStep=0;kioskOpen=true;document.body.classList.add('kiosk');$('kiosk').classList.add('show');$('kRcpt').classList.remove('show','go');
 $('kClose').style.display=kFirst?'none':'';if(!kR)kInit();kRefresh();kShow();kRender();kioskJingle();kBrandFix();
 if(!coarse)setTimeout(()=>{const i=$('kNick');i&&i.focus();},350);}
function closeKiosk(){kioskOpen=false;kMode='kiosk';document.body.classList.remove('kiosk');$('kiosk').classList.remove('show');}
const tile=(k,v,label,icon,col)=>`<button class="kt" data-k="${k}" data-v="${v}"><span class="ki"${col!==undefined?` style="--c:${hexOf(col)}"`:''}>${icon}</span>${label}</button>`;
const sw=(k,v)=>`<button class="ks" data-k="${k}" data-v="${v}" style="background:${hexOf(v)}" aria-label="${hexOf(v)}"></button>`;
function swatches(k,list){return `<div class="kSw">${list.map(c=>sw(k,c)).join('')}<label class="ks cus" title="직접 고르기">🎨<input type="color" data-kc="${k}"></label></div>`;}
function grid(k,list){return `<div class="kGrid">${list.map((it,i)=>tile(k,i,it[0],it[1])).join('')}</div>`;}
function kContent(){const s=KSTEPS[kStep][0],L=kLook;
 if(s==='name')return `<h3>어서 오세요! 👋 닉네임을 정해 주세요</h3><div class="kName"><input id="kNick" maxlength="10" autocomplete="off" placeholder="예: 노곤한 계란" value="${(L.n||'').replace(/"/g,'&quot;')}"><button id="kDice">🎲 랜덤</button></div><div class="kHint" id="kNickHint">최대 10자 · 같은 탕방 손님들 머리 위에 보여요</div>`+
  (kFirst&&hadSavedLook?`<button id="kQuick" class="kQuick">지난번 모습 그대로 입장하기 ▶</button>`:'')+`<div class="kNote">${kNoteTxt()}</div>`;
 if(s==='face')return `<h3>얼굴을 꾸며 주세요</h3><h4>피부색</h4>${swatches('sk',SKINS)}<h4>눈</h4>${grid('ey',EYES)}<h4>입</h4>${grid('mo',MOUTHS)}<h4>머리 모양</h4>${grid('hr',HAIRS)}<h4>머리색</h4>${swatches('hc',HAIRCOL)}<h4>볼터치</h4><div class="kGrid">${tile('bl',1,'있음','🌸')}${tile('bl',0,'없음','⚪')}</div>`;
 const sec=(t,k,ck,list)=>`<h3>${t}</h3><div class="kGrid">${list.map((it,i)=>tile(k,i,it[0],it[1])).join('')}</div><h4>색깔</h4>${swatches(ck,SWATCH)}`;
 if(s==='top')return sec('상의를 골라 주세요 👕','tp','tc',TOPS);
 if(s==='bot')return sec('하의를 골라 주세요 👖','bt','bc',BOTS);
 if(s==='hat')return sec('모자를 골라 주세요 🧢','ht','htc',HATS)+`<div class="kHint">온천 안에서는 「머리」 버튼으로 수건·양머리로 바꿔 쓸 수 있어요</div>`;
 if(s==='acc')return sec('액세서리를 골라 주세요 ✨ (여러 개 가능)','am','acc',ACCS);
 const chip=c=>`<i class="kChip" style="background:${hexOf(c)}"></i>`;
 return `<h3>이대로 체크인할까요?</h3><table class="kSum">
  <tr><th>닉네임</th><td>${(L.n||'').replace(/</g,'&lt;')}</td></tr>
  <tr><th>얼굴</th><td>${chip(L.sk)} ${EYES[L.ey][0]} · ${MOUTHS[L.mo][0]} · ${HAIRS[L.hr][0]} ${L.hr?chip(L.hc):''}</td></tr>
  <tr><th>상의</th><td>${chip(L.tc)} ${TOPS[L.tp][0]}</td></tr><tr><th>하의</th><td>${chip(L.bc)} ${BOTS[L.bt][0]}</td></tr>
  <tr><th>모자</th><td>${L.ht?chip(L.htc)+' ':''}${HATS[L.ht][0]}</td></tr><tr><th>액세서리</th><td>${accMask(L)?chip(L.acc)+' '+ACCS.filter((_,i)=>i&&accMask(L)&(1<<i)).map(a=>a[0]).join(', '):'없음'}</td></tr>
  <tr class="fee"><th>입욕료</th><td>₩0 <small>(개발자가 아직 돈 받는 법을 몰라요)</small></td></tr></table><div class="kHint">바꾸고 싶은 단계는 위의 탭을 눌러 다시 고를 수 있어요</div>`;}
function kMark(){document.querySelectorAll('#kOpt [data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k==='am'?(+b.dataset.v?!!(accMask(kLook)&(1<<+b.dataset.v)):!accMask(kLook)):String(kLook[b.dataset.k])===b.dataset.v));
 document.querySelectorAll('#kOpt [data-kc]').forEach(i=>{i.value=hexOf(kLook[i.dataset.kc]);const lab=i.parentNode,cus=!document.querySelector(`#kOpt .ks[data-k="${i.dataset.kc}"].on`);lab.classList.toggle('on',cus);if(cus)lab.style.background=hexOf(kLook[i.dataset.kc]);else lab.style.background='';});}
function kShow(){const st=$('kSteps');st.innerHTML=KSTEPS.map((s,i)=>`<button data-step="${i}" class="${i===kStep?'on':i<kStep?'done':''}">${i+1} ${s[1]}</button>`).join('');
 const o=$('kOpt');o.innerHTML=kContent();o.scrollTop=0;kMark();
 $('kPrevB').style.visibility=kStep?'visible':'hidden';$('kNext').textContent=kStep===KSTEPS.length-1?'✔ 체크인 완료':'다음 ▶';
 const ni=$('kNick');if(ni){ni.oninput=()=>{kLook.n=ni.value.trim().slice(0,10);$('kNickHint').classList.remove('bad');kRefresh();};
  $('kDice').onclick=()=>{tapSnd();ni.value=kLook.n=randNick();$('kNickHint').classList.remove('bad');kRefresh();};}
 const q=$('kQuick');if(q)q.onclick=()=>{if(!kLook.n){kNeedName();return;}kFinish();};
 const on=st.querySelector('.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'});}
function kNeedName(){const h=$('kNickHint');if(!h)return;h.classList.remove('bad');void h.offsetWidth;h.classList.add('bad');h.textContent='닉네임을 먼저 입력해 주세요 (🎲 랜덤도 돼요)';awkwardSnd&&awkwardSnd();}
function kGo(i){if(i>0&&!kLook.n){kStep=0;kShow();kNeedName();return;}kStep=Math.max(0,Math.min(KSTEPS.length-1,i));tapSnd();kShow();}
$('kOpt').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,v=+b.dataset.v;
 if(k==='am'){const m=accMask(kLook);kLook.am=v?m^(1<<v):0;if(v&&(kLook.am&(1<<v)))kLook.acc=ACCS[v][2];syncAc(kLook);tapSnd();kMark();kRefresh();return;}
 kLook[k]=v;
 const def={tp:['tc',TOPS],bt:['bc',BOTS],ht:['htc',HATS],ac:['acc',ACCS]}[k];if(def)kLook[def[0]]=def[1][v][2];tapSnd();kMark();kRefresh();});
$('kOpt').addEventListener('input',e=>{const i=e.target;if(!i.dataset||!i.dataset.kc)return;kLook[i.dataset.kc]=parseInt(i.value.slice(1),16);kMark();kRefresh();});
$('kSteps').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b)kGo(+b.dataset.step);});
$('kPrevB').onclick=()=>kGo(kStep-1);
$('kNext').onclick=()=>{if(kStep===0&&!kLook.n){kNeedName();return;}if(kStep===KSTEPS.length-1)kFinish();else kGo(kStep+1);};
$('kClose').onclick=()=>{tapSnd();closeKiosk();};
addEventListener('keydown',e=>{if(!kioskOpen)return;if(e.key==='Enter'&&!$('kRcpt').classList.contains('show')){e.preventDefault();$('kNext').click();}else if(e.key==='Escape'&&!kFirst)closeKiosk();},true);
function kFinish(){if(!myLocker)myLocker=1+((Math.random()*32)|0);const L=kLook,now=new Date(Date.now()+9*3600e3),pad=n=>String(n).padStart(2,'0');
 $('kRcptBody').innerHTML=`<b>♨ 노곤</b><br>입장 확인증<div class="dash"></div>${now.getUTCFullYear()}.${pad(now.getUTCMonth()+1)}.${pad(now.getUTCDate())} ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}<br>손님 &nbsp; ${L.n.replace(/</g,'&lt;')}${kMode==='mgr'?'<br>담당 &nbsp; 지배인 심 🤵':''}<br>사물함 &nbsp; ${myLocker}번<br>팔찌 &nbsp; 발급 완료 ✔<div class="dash"></div>입욕료 &nbsp; ₩0${badgeHtml()}<div class="dash"></div>즐거운 목욕 되세요 ♨<br><span class="bar">|||| ||| || |||| | |||</span>`;
 $('kRcpt').classList.add('show','go');printSnd();}
$('kEnterB').onclick=()=>{tapSnd();myLook=Object.assign({},kLook);try{localStorage.setItem('morak-next-look',JSON.stringify(myLook));}catch(_){}
 myColor=myLook.sk;applyLook(me,myLook);updHeadBtn();closeKiosk();
 if(kFirst){started=true;popText(`${myLook.n}님, 체크인 완료! 사물함은 ${myLocker}번이에요`);startNet();setChat(!coarse);}else popText('새 모습으로 갈아입었어요 ✨');};

const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function angLerp(a,b,t){let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*t;}
// ---- new-version notice ----
function verNum(v){const p=String(v).split('.');return (+p[0]||0)+parseFloat('0.'+(p[1]||'0'))+(+p[2]||0)*1e-6;} // 소수처럼 비교 + 세 번째 자리: 2.3.1 > 2.3 > 2.11 > 2.1
async function checkUpdate(){try{const r=await fetch('./index.html?v='+Date.now(),{cache:'no-store'});if(!r.ok)return;const t=await r.text();const m=t.match(/const VERSION='([0-9.]+)'/);if(m&&verNum(m[1])>verNum(VERSION)){$('updTxt').textContent=`♨️ 새 버전 v${m[1]}이 나왔어요! 새로고침하면 적용돼요`;$('upd').classList.add('show');}}catch(_){}}
$('updBtn').onclick=()=>location.reload();
setTimeout(checkUpdate,15000);setInterval(checkUpdate,90000);
// 🟩 덜 받았으면 막대가 다 찰 때까지 기다렸다가 입장 (loadbar.js)
{const go=$('kEnterB').onclick;$('kEnterB').onclick=()=>{if(ldbReady())return go();const b=$('kEnterB'),t=b.textContent;b.textContent='준비 중…';$('kLoad').style.display='block';
 const iv=setInterval(()=>{if(ldbReady()){clearInterval(iv);b.textContent=t;go();}},200);};}
