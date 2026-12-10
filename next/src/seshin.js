// ===== 🧽 세신 코너 새 단장: 세신사 민재 (전라도 사투리) · 누적 입욕 시간(불림) · 임실치즈 팩 · 완도미역 마사지 · 제면왕 (2026-12-09) =====
// 호출벨을 누르면 민재가 옴(예전 「사장님 안 오심」 개그 대신). 탕에 모두 합쳐 8분 넘게 담가야(불림) 밀어 줌. 코스 고르고 팔찌 태그 → 세신대에 누워 20초.
const SESH={on:false,t:0,course:null,say:0,NEED:8*60};
{guest(29.9,0,25.2,0xe8c09a,'jjim',null,-Math.PI/2);SESH.npc={x:29.9,z:25.2};
 const tg=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(256,72,g=>{g.fillStyle='rgba(35,90,138,.92)';g.beginPath();g.roundRect?g.roundRect(4,4,248,64,30):g.rect(4,4,248,64);g.fill();g.fillStyle='#fff';g.font='bold 32px sans-serif';g.textAlign='center';g.fillText('세신사 민재',128,48);}),transparent:true,depthWrite:false}));
 tg.scale.set(1.1,.31,1);tg.position.set(29.9,2.25,25.2);scene.add(tg);}
const SESH_C=[{k:'basic',n:'🧽 기본 세신',p:'25,000'},{k:'cheese',n:'🧀 기본 + 임실치즈 팩',p:'35,000'},{k:'miyeok',n:'🌊 기본 + 완도미역 마사지',p:'40,000'},{k:'full',n:'👑 풀코스 (치즈 팩 + 미역)',p:'50,000'}];
function seshSoak(){return Object.values(CO.soak).reduce((a,b)=>a+b,0);}
$('bellBtn').onclick=()=>{dingdong();if(SESH.on)return;const s=seshSoak();
 setTimeout(()=>{if(s<SESH.NEED){showSub(`(민재) 아따, 아직 덜 불었당께. 탕에서 쪼까 더 불리고 오쑈잉 (${Math.floor(s/60)}분 / 8분)`,4200);return;}
  showSub('(민재) 왔소잉~ 뭐로 해 드릴까라?',2600);let h='<h3>🧽 세신 · 민재 <span id="menuX">✕</span></h3><div class="note">팔찌로 「삑」 · 세신대에 누워서 20초</div><div class="grid">';
  SESH_C.forEach(c=>h+=`<button data-k="${c.k}">${c.n}<small>${c.p}원</small></button>`);h+='</div>';$('menu').innerHTML=h;$('menu').dataset.own='sesh';$('menu').classList.add('show');
  $('menuX').onclick=()=>$('menu').classList.remove('show');document.querySelectorAll('#menu button[data-k]').forEach(b=>b.onclick=()=>seshStart(SESH_C.find(c=>c.k===b.dataset.k)));},900);};
function seshStart(c){$('menu').classList.remove('show');tagAnim();recordTab(c);SESH.on=true;SESH.t=20;SESH.course=c.k;SESH.say=0;
 pos.x=28.6;pos.z=24.4;faceYaw=Math.PI/2;lying={x:28.6,z:24.4};}
function seshLines(){const L=['누워 보쑈잉. 힘 빼고~','아따 많이도 나오네잉. 잘 불렸구먼','등짝 돌려 보쑈~'];
 if(SESH.course==='cheese'||SESH.course==='full')L.push('임실 치즈 올라가요잉~ 고소허니 좋제?');
 if(SESH.course==='miyeok'||SESH.course==='full')L.push('완도 미역이여. 바다 냄새 나제?');L.push('거의 다 됐소잉');return L;}
function seshFrame(dt){if(!SESH.on)return;SESH.t-=dt;pos.x=28.6;pos.z=24.4;const L=seshLines(),i=Math.floor((20-SESH.t)/(20/L.length));
 if(i<L.length&&i>=SESH.say){SESH.say=i+1;showSub('(민재) '+L[i],3000);voice([['a',.12],['o',.1],['e',.14],['a',.3]],230,.1,0,false);}
 if(Math.random()<dt*2.5&&ok())S.noise(AC.currentTime,.5,.1,'bandpass',rnd(700,1000),1.2);
 if(SESH.t<=0){SESH.on=false;lying=null;const g=Math.min(14,seshSoak()/60*.6+rnd(1,3));FUN.ttae=Math.max(FUN.ttae,g);CAMPUS.wet=1;BODY.h=Math.max(BODY.h,.45);
  showNotice(`🍜 때 국수 ${g.toFixed(1)}g${g>=8?'\n👑 제면왕':''}\n(민재) 다 됐소잉. 피부가 아주 뽀독뽀독허네`,4600);}}
