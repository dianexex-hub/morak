// ===== 「🔧 여기 고쳐줘」 (관리자 전용) =====
// 켜기: 오른쪽 아래 버전 글자를 빠르게 5번 누르거나 주소에 ?dev → 암호. 한 번 켜면 그 브라우저에 기억.
// 누르면: 지금 화면 사진 + 붙여 넣을 글(버전·장소·다시 열기 주소). 사진을 눌러 고칠 곳을 표시할 수 있음.
// 다시 열기: ?at=x,y,z,층,yaw,pitch,dist,시각,옷,수건,눈 → 인트로·체크인 건너뛰고 같은 자리·시점(혼자 모드).
// 주의: 저장소가 공개라 암호는 해시만 둠. 브라우저에서만 확인하는 가벼운 잠금이라 중요한 기능은 여기에 붙이지 말 것.
const FIX={salt:'c4e8bda9352275daf4a77fef94326770',hash:'3e3d25a8796b19bb79635685debf9eb9cfb27a2eab8ade62482cd9d5fee3e0ed',key:'nogon-fix',taps:0,last:0,btn:null,box:null,d:null};
const fixBox=(html)=>{if(!FIX.box){FIX.box=document.createElement('div');FIX.box.id='fixBox';document.body.appendChild(FIX.box);}
 for(const k in keys)keys[k]=false;FIX.box.innerHTML='<div class="fixCard">'+html+'</div>';FIX.box.style.display='flex';return FIX.box;};
const fixClose=()=>{if(FIX.box)FIX.box.style.display='none';};
async function fixHash(pw){const E=new TextEncoder(),k=await crypto.subtle.importKey('raw',E.encode(pw),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode(FIX.salt),iterations:200000},k,256);
 return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');}
function fixShowBtn(){if(FIX.btn)return;const b=FIX.btn=document.createElement('button');b.className='btn hi';b.id='fixBtn';b.textContent='🔧 여기 고쳐줘';b.onclick=fixOpen;$('top').appendChild(b);}
function fixLogin(){const box=fixBox('<b>관리자 암호</b><form id="fixForm"><input id="fixPw" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false"><div class="fixRow"><button class="btn hi" type="submit">켜기</button><button class="btn" type="button" id="fixX">닫기</button></div></form><div id="fixMsg"></div>');
 box.querySelector('#fixX').onclick=fixClose;
 box.querySelector('#fixForm').onsubmit=async e=>{e.preventDefault();const m=box.querySelector('#fixMsg');m.textContent='확인 중…';let ok=false;
  try{ok=await fixHash(box.querySelector('#fixPw').value.trim().toLowerCase())===FIX.hash;}catch(_){m.textContent='이 주소에서는 확인할 수 없어요(https 필요)';return;}
  if(!ok){m.textContent='암호가 달라요';return;}
  try{localStorage.setItem(FIX.key,'1');}catch(_){}
  fixShowBtn();fixClose();popText('🔧 여기 고쳐줘 켜짐');};
 setTimeout(()=>{const i=box.querySelector('#fixPw');i&&i.focus();},50);}
// ---- 기록 만들기 ----
function fixLink(){const f=v=>+v.toFixed(2),h=hourNow();
 const at=[f(pos.x),f(pos.y),f(pos.z),level,f(camYaw),f(camPitch),f(camDist),f(h),me.outfit,CAMPUS.towels|0,snowOn?1:0].join(',');
 return location.origin+location.pathname+'?at='+at;}
function fixText(d,memo){return ['[여기 고쳐줘] 노곤 v'+VERSION+' · '+d.when,memo.trim()||'(할 말)','장소: '+d.place,d.mark?'표시한 곳(x,y,z): '+d.mark:'',
 '기기: '+d.dev,'다시 열기: '+d.link].filter(Boolean).join('\n');}
const fixRay=new THREE.Raycaster();
function fixPick(u,v){fixRay.setFromCamera({x:u*2-1,y:1-v*2},FIX.d.cam);
 let hits=[];try{hits=fixRay.intersectObjects(scene.children,true);}catch(_){}
 const h=hits.find(h=>{if(h.distance>150||!(h.object.isMesh))return false;for(let o=h.object;o;o=o.parent)if(!o.visible||o===sky)return false;return true;});
 return h?[h.point.x,h.point.y,h.point.z].map(n=>n.toFixed(1)).join(', '):'';}
function fixOpen(){
 renderer.render(scene,camera); // 같은 순간에 읽어야 화면이 비지 않음
 const k=Math.min(1,1280/canvas.width),cv=document.createElement('canvas');cv.width=Math.round(canvas.width*k);cv.height=Math.round(canvas.height*k);
 cv.getContext('2d').drawImage(canvas,0,0,cv.width,cv.height);
 const shot=document.createElement('canvas');shot.width=cv.width;shot.height=cv.height;shot.getContext('2d').drawImage(cv,0,0);
 const now=new Date(Date.now()+9*3600e3).toISOString().slice(0,16).replace('T',' ');
 const d=FIX.d={when:now,place:[$('place').textContent,$('sub').textContent].filter(Boolean).join(' · '),link:fixLink(),mark:'',blob:null,cam:camera.clone(),
  dev:`${coarse?'휴대폰':'PC'} ${innerWidth}×${innerHeight} · ${PERF.fps.toFixed(0)}fps`};
 const box=fixBox('<b>🔧 여기 고쳐줘</b><small>사진에서 고칠 곳을 누르면 표시돼요</small><div id="fixShot"></div><textarea id="fixMemo" rows="2" placeholder="어떻게 고칠까요?"></textarea><div class="fixRow"><button class="btn hi" id="fixCopy">① 글 복사</button><button class="btn hi" id="fixImg">② 사진 복사</button><button class="btn" id="fixX">닫기</button></div><div id="fixMsg"></div><textarea id="fixOut" rows="4" readonly></textarea><button class="btn" id="fixOff">이 기기에서 버튼 끄기</button>');
 const msg=t=>box.querySelector('#fixMsg').textContent=t,memo=box.querySelector('#fixMemo'),out=box.querySelector('#fixOut');
 const sync=()=>out.value=fixText(d,memo.value);
 const toBlob=()=>cv.toBlob(b=>d.blob=b,'image/png');
 box.querySelector('#fixShot').appendChild(cv);sync();toBlob();memo.oninput=sync;
 cv.onclick=e=>{const r=cv.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height,g=cv.getContext('2d');
  g.drawImage(shot,0,0);g.strokeStyle='#ff2d55';g.lineWidth=Math.max(3,cv.width/200);g.beginPath();g.arc(u*cv.width,v*cv.height,cv.width/30,0,Math.PI*2);g.stroke();
  d.mark=fixPick(u,v);sync();toBlob();};
 box.querySelector('#fixCopy').onclick=()=>{sync();const no=()=>{out.focus();out.select();msg('아래 글을 길게 눌러 직접 복사해 주세요');};
  if(!navigator.clipboard)return no();navigator.clipboard.writeText(out.value).then(()=>msg('글을 복사했어요. 대화창에 붙여 넣으세요'),no);};
 box.querySelector('#fixImg').onclick=()=>{const no=()=>msg('사진을 길게 누르거나 오른쪽 클릭해서 복사해 주세요');
  if(!d.blob||!navigator.clipboard||!window.ClipboardItem)return no();
  navigator.clipboard.write([new ClipboardItem({'image/png':d.blob})]).then(()=>msg('사진을 복사했어요. 같은 대화창에 붙여 넣으세요'),no);};
 box.querySelector('#fixX').onclick=fixClose;
 box.querySelector('#fixOff').onclick=()=>{try{localStorage.removeItem(FIX.key);}catch(_){}FIX.btn.remove();FIX.btn=null;fixClose();};}
// ---- 켜는 방법 ----
$('ver').style.pointerEvents='auto';
$('ver').addEventListener('click',()=>{const t=performance.now();FIX.taps=t-FIX.last<800?FIX.taps+1:1;FIX.last=t;if(FIX.taps>=5){FIX.taps=0;FIX.btn?fixOpen():fixLogin();}});
try{if(localStorage.getItem(FIX.key)==='1')fixShowBtn();}catch(_){}
if(!FIX.btn&&/[?&]dev\b/.test(location.search))setTimeout(fixLogin,300);
// ---- ?at= 같은 자리 다시 열기 ----
{const a=(new URLSearchParams(location.search).get('at')||'').split(','),n=a.map(Number);
 if(a.length>=11&&[0,1,2,3,4,5,6,7,9].every(i=>Number.isFinite(n[i]))&&[-1,0,1,2].includes(n[3])){
  $('intro').style.display='none';
  const go=()=>{if(!ldbReady())return setTimeout(go,200);
   modeI=modes.push(['fix','기록한 시각',n[7]])-1;snowOn=a[10]==='1';$('snowBtn').textContent=snowOn?'❄ 눈 켜짐':'❄ 눈 꺼짐';
   if(OUTS.includes(a[8]))setOutfit(me,a[8]);CAMPUS.towels=n[9];
   if(n[3]===2)enterRoof();level=n[3];pos.set(n[0],n[1],n[2]);camYaw=n[4];camPitch=n[5];camDist=camDistNow=n[6];started=true;};
  setTimeout(go,100);}}
