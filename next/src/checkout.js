// ===== ⌚ 팔찌 · 진짜 퇴장 · 「오늘의 노곤」 테라피스트 진우 (2026-12-09) =====
// 구성: claude/노곤_계산_구성안.md. 다이앤 결정: 팔찌 보라색, 테라피스트 이름 진우.
// 팔찌 = 사물함 열쇠 = 장부(왼손목, 절대 못 뺌). 프런트에서 「🧾 계산하고 나가기」 → 감열지 영수증 → 팔찌 반납 → 내 옷으로 → 화면 어두워지고 진우의 「오늘의 노곤」.
const CO={soak:{},lieT:0,jjimT:0,swaps:0,lastTemp:0,out:false};
EXIT.x=-8.6;EXIT.z=34.2; // 계산은 로비 프런트(정문은 잠겨 있음)
// ---- 보라 팔찌 (왼손목) ----
function wristband(av){if(av.band)return;const g=new THREE.Group();
 const coil=new THREE.Mesh(new THREE.TorusGeometry(.052,.014,6,18),lam(0x8a4ad8,{emissive:0x1a0a2a}));coil.rotation.x=Math.PI/2;g.add(coil);
 const key=new THREE.Mesh(new THREE.BoxGeometry(.035,.05,.012),lam(0xd9b45a));key.position.set(0,-.045,.05);g.add(key);
 g.position.set(0,-.28*(av.nx?NX_ARMK:1),0);if(av.nx)g.scale.set(.72,1,.72);av.arms[0].add(g);av.band=g;}
// ---- 기록 ----
function coFrame(dt){if(!started||CO.out)return;if(me&&me.arms)wristband(me);
 if(cur){CO.soak[cur.name]=(CO.soak[cur.name]||0)+dt;const t=cur.cold?-1:1;if(CO.lastTemp&&t!==CO.lastTemp)CO.swaps++;CO.lastTemp=t;}
 if(lying)CO.lieT+=dt;if(level===-1)CO.jjimT+=dt;}
// ---- 영수증에 「팔찌 반납하고 나가기」 ----
{const old=$('exitBtn').onclick;$('exitBtn').textContent='🧾 계산하고 나가기';
 $('exitBtn').onclick=()=>{old();const st=(Date.now()-FUN.sessionStart)/3600e3;
  if(st>12)$('rcBody').insertAdjacentHTML('beforeend','<div class="r"><span>초과 이용료 (12시간↑)</span><span>2,000</span></div><div style="font-size:11px">(지배인 심) 손님… 12시간 넘으셨어요. 사시는 건 아니죠?</div>');
  $('rcBody').insertAdjacentHTML('afterbegin',`<div style="text-align:center;font-size:11px;color:#6a3aa8">⌚ 보라 팔찌 · 왼손목 · ${myLocker||'-'}번</div>`);
  if(!$('coGo')){const b=document.createElement('button');b.id='coGo';b.textContent='⌚ 팔찌 반납하고 나가기';b.style.background='#6a3aa8';$('rcX').before(b);b.onclick=checkoutGo;}};}
function eatenTop(){const tab=lsGet('morak-next-tab',[]).filter(t=>t&&t.t>=FUN.sessionStart),c={};
 tab.forEach(t=>{const it=ITEMS.find(i=>i.k===t.k)||DMENU.find(i=>i.k===t.k);if(!it||it.t==='item'||it.sec)return;const n=t.n.replace(/^\S+\s/,'');c[n]=(c[n]||0)+1;});
 return Object.entries(c).sort((a,b)=>b[1]-a[1]);}
function checkoutGo(){$('rcpt2').classList.remove('show');CO.out=true;printSnd&&printSnd();
 if(me.band){me.band.parent.remove(me.band);me.band=null;}setOutfit(me,'clothes');showSub('(지배인 심) 팔찌 받았습니다. 신발장 열쇠 여기요~ 또 오세요~',3000);
 const f=document.createElement('div');f.id='coFade';f.style.cssText='position:fixed;inset:0;background:#120c08;opacity:0;transition:opacity 2.4s;z-index:60';document.body.appendChild(f);
 setTimeout(()=>{f.style.opacity=1;},1800);setTimeout(therapist,4400);}
// ---- 「오늘의 노곤」 ----
const CO_ADV=[];
function therapist(){const stay=(Date.now()-FUN.sessionStart)/60000,soakM=Object.values(CO.soak).reduce((a,b)=>a+b,0)/60,lieM=CO.lieT/60,jjimM=CO.jjimT/60,eat=eatenTop(),eatN=eat.reduce((a,e)=>a+e[1],0);
 let score=Math.round(soakM*4+lieM*3+jjimM*1.5+CO.swaps*4+eatN*3+stay*.4);const over=stay>180||score>120;score=Math.min(100,score);
 const grade=over?'과노곤 · 온천에 사시면 안 돼요':score<=20?'아직 덜 풀림':score<=50?'적당히 노곤':score<=80?'노곤노곤':'녹아내림';
 const longest=Object.entries(CO.soak).sort((a,b)=>b[1]-a[1])[0];
 const body=BODY.h>.3?'볼이 발그레':BODY.h<-.3?'아직 살짝 파르스름':CO.swaps>=4?'개운함':soakM>15?'손가락이 쭈글쭈글':'멀쩡함';
 const h=new Date(Date.now()+324e5).getUTCHours();let adv;
 if(stay>720)adv='…집은 있으시죠? 집에 가서도 이만큼 쉬셔도 돼요.';
 else if(h<5)adv='새벽에 온천까지 오셨네요. 내일 일정이 있다면, 지금 자는 게 오늘 한 일 중 제일 생산적인 일이에요.';
 else if(stay<10)adv='바쁜 와중에 10분이라도 쉬러 온 거, 그게 제일 어려운 거예요. 다음엔 20분 해 봐요.';
 else if(stay>180)adv='충분히 쉬셨어요. 이제 밖에 나가서 물 한 잔 마시고, 미뤄둔 일 딱 하나만 해 봐요. 하나만요.';
 else if(CO.swaps>=4)adv='뜨거웠다 차가웠다 잘 버티셨네요. 인생도 그래요. 단, 인생엔 30초 타이머가 없으니 쉬는 건 직접 정하셔야 해요.';
 else if(eatN>=4)adv='잘 먹고 잘 쉬었으면 된 거예요. 오늘 저녁은 가볍게 드세요.';
 else if(lieM>soakM&&lieM>3)adv='누워만 있다 가셨네요. 아주 잘하셨어요. 쉬는 것도 일정이에요.';
 else if(!eatN)adv='물은 꼭 드세요. 땀 뺀 만큼은요.';
 else adv='오늘 쉰 걸 미안해하지 마세요. 내일의 당신이 고마워할 거예요.';
 const fm=m=>m>=60?`${Math.floor(m/60)}시간 ${Math.round(m%60)}분`:`${Math.max(1,Math.round(m))}분`;
 const d=document.createElement('div');d.id='coTh';d.style.cssText='position:fixed;inset:0;z-index:61;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 30%,#4a3424,#120c08);font-family:var(--f-body);color:#3a2a1c;opacity:0;transition:opacity 1.2s';
 d.innerHTML=`<div style="width:min(420px,90vw);max-height:90vh;overflow:auto;background:#fbf5e8;border-radius:16px;padding:20px 22px;box-shadow:0 20px 50px rgba(0,0,0,.5)">
  <div style="display:flex;gap:12px;align-items:center"><div style="font-size:46px">🧖</div><div><div style="font:700 19px var(--f-place)">테라피스트 진우</div><div style="font-size:12px;opacity:.7">양머리 수건 · 동그란 안경 · 식혜 한 잔</div></div></div>
  <div style="margin:14px 0 6px;font:700 15px var(--f-place)">📋 오늘의 노곤</div>
  <div style="font-size:30px;font-weight:800;color:#6a3aa8">${over?'100+':score} <span style="font-size:15px;color:#3a2a1c">· ${grade}</span></div>
  <div style="font-size:13px;line-height:1.7;margin-top:8px">머문 시간 ${fm(stay)} · 담근 시간 ${fm(soakM)}${longest?`<br>제일 오래 담근 탕: ${longest[0]} (${fm(longest[1]/60)})`:''}${eat.length?`<br>먹은 것: ${eat.slice(0,3).map(e=>e[0]+(e[1]>1?' ×'+e[1]:'')).join(' · ')}`:''}<br>몸 상태: ${body}${CO.swaps?` · 온탕↔냉탕 ${CO.swaps}번`:''}</div>
  <div style="margin:14px 0;padding:12px 14px;background:#fff;border-radius:12px;font:16px/1.6 var(--f-place)">“${adv}”</div>
  <div style="text-align:center;font:700 14px var(--f-place);margin:6px 0 12px">노곤했으면, 그걸로 충분해요. 또 오세요.</div>
  <button id="coAgain" style="width:100%;border:0;border-radius:10px;padding:11px;background:#6a3aa8;color:#fff;font:700 15px var(--f-body);cursor:pointer">♨ 다시 들어가기</button></div>`;
 document.body.appendChild(d);requestAnimationFrame(()=>d.style.opacity=1);
 if(ok()){const t=AC.currentTime;S.tone(2400,t+.3,.06,.06,'square');windBell();}
 $('coAgain').onclick=()=>location.reload();
 leaveNet();}
