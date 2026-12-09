// ================= 🏛 v4.0 Sauna Morak: 지배인 심 · 건물 문 · 타워 외관 · 탁구채 · TV 소파 · 안마의자 · 수면실 =================
// 지배인 심 (로비 프런트, 정장). 키오스크 말고 지배인에게 직접 체크인할 수도 있다(kMode='mgr').
const MGR=(()=>{const L=Object.assign(defLook(),{n:'',sk:0xf1c9a5,ey:0,mo:1,hr:1,hc:0x1a1a1a,bl:0,tp:4,tc:0xf6f6f6,bt:0,bc:0x22252b,ht:0,ac:5,acc:0x111111});
 const a=buildAvatar(0xf1c9a5,'clothes','mine',L);a.g.position.set(FRONT.mgr.x,0,FRONT.mgr.z);a.g.rotation.y=Math.PI/2;
 const suit=lam(0x1f2433);const j=new THREE.Mesh(new THREE.CylinderGeometry(.345,.36,.5,18,1,true,.5,Math.PI*2-1),new THREE.MeshLambertMaterial({color:0x1f2433,side:THREE.DoubleSide}));j.position.y=.68;a.body.add(j);
 a.arms.forEach(p=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.3,8),suit);s.position.y=-.14;p.add(s);});
 const tag=nameSprite('🤵 지배인 심');tag.position.y=1.98;a.g.add(tag);return {a,next:4};})();
const MGR_LINES=['어서 오세요, Sauna Morak입니다','수건은 두 장까지입니다','온천 내에서는 조용히…','엘리베이터는 로비 안쪽입니다','옥상은… 프랑스입니다','체크인 도와드릴까요?'];
{const b=document.createElement('button');b.className='btn hi ctx';b.id='mgrBtn';b.textContent='🤵 지배인 심에게 체크인';$('peelBtn').after(b);}
function kBrandFix(){const m=kMode==='mgr';const br=document.querySelector('.kBrand span');if(br)br.textContent=m?'SAUNA MORAK · FRONT DESK':'MORAK · SELF CHECK-IN';
 const hb=document.querySelector('.kHead b'),hs=document.querySelector('.kHead small');if(hb)hb.textContent=m?'🤵 지배인 심':'♨ 모락 온천';if(hs)hs.textContent=m?'직접 도와드릴게요':'무인 셀프 체크인';}
function kNoteTxt(){return kMode==='mgr'?'※ 지배인 심이 직접 도와드립니다. 🤵<br>천천히 고르셔도 괜찮습니다.':'※ 본 키오스크는 무인으로 운영됩니다.<br>지배인 심에게 직접 체크인할 수도 있어요. 🤵';}
$('mgrBtn').onclick=()=>{if(kioskOpen)return;kMode='mgr';const p=MGR.a.g.position;bubbleAt(p.x,2.4,p.z,'어서 오세요!');voice([['a',.1],['o',.12],['e',.12],['yo',.32]],130,.15,0);openKiosk(false);};
$('kioskBtn').onclick=()=>{kMode='kiosk';openKiosk(false);};
// 건물 문: 남탕·여탕 앞문(노천탕으로), 뒷문(실내 목욕탕으로), 2층 수면실
{const gm=lam(0xc9b48e),wm=lam(0xdfe1e3);
 makeDoor({hx:-18.8,hz:BZ0+T+.04,dx:1,dz:0,w:1.6,h:2.8,y:0,lv:0,swingX:0,swingZ:1,mat:gm});
 makeDoor({hx:18.8,hz:BZ0+T+.04,dx:-1,dz:0,w:1.6,h:2.8,y:0,lv:0,swingX:0,swingZ:1,mat:gm});
 makeDoor({hx:-18.8,hz:52,dx:1,dz:0,w:1.6,h:2.3,y:0,lv:0,swingX:0,swingZ:1,mat:wm});
 makeDoor({hx:18.8,hz:52,dx:-1,dz:0,w:1.6,h:2.3,y:0,lv:0,swingX:0,swingZ:1,mat:wm});
 makeDoor({hx:-15,hz:33.2,dx:0,dz:1,w:1.4,h:2.3,y:UH,lv:1,swingX:-1,swingZ:0,mat:lam(0x3a4a7a)});}
// 23층 타워 3동 + 스카이파크 (바깥에서 보이는 모습, 마리나 베이 샌즈 느낌). 옥상에 올라가면 숨겨진다.
{const facT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#e9ecef';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){g.fillStyle='#3a5068';g.fillRect(0,y+8,w,18);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,y+8,w,3);}g.fillStyle='#d5d9de';for(let x=0;x<w;x+=32)g.fillRect(x,0,3,h);});
 facT.wrapS=facT.wrapT=THREE.RepeatWrapping;facT.repeat.set(.12,.09);const facM=lam(0xffffff,{map:facT});
 const sh=new THREE.Shape();sh.moveTo(50,H2);sh.lineTo(68,H2);sh.lineTo(68,RY-2.4);sh.lineTo(47,RY-2.4);sh.quadraticCurveTo(45,36,50,H2);
 const geo=new THREE.ExtrudeGeometry(sh,{depth:12,bevelEnabled:false});
 for(const x0 of [-21,-6,9]){const m=new THREE.Mesh(geo,facM);m.rotation.y=-Math.PI/2;m.position.set(x0+12,0,0);scene.add(m);}
 const sk=lam(0xf4f4f2);solid(RX0,RX1,RY-2.4,RY-.02,RZ0,RZ1,sk,0);
 const band=lam(0x2a3a4a);solid(RX0-.05,RX1+.05,RY-1.6,RY-.8,RZ0-.05,RZ0+.05,band);solid(RX0-.05,RX1+.05,RY-1.6,RY-.8,RZ1-.05,RZ1+.05,band);}
// 탁구채
function paddle(av,on){if(av.paddle){av.paddle.parent&&av.paddle.parent.remove(av.paddle);av.paddle=null;}if(!on)return;
 const g=new THREE.Group();const blade=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.015,16),lam(0xd8302a));blade.rotation.x=Math.PI/2;blade.position.y=-.1;g.add(blade);
 const handle=new THREE.Mesh(new THREE.BoxGeometry(.03,.1,.02),lam(0x8a6a3a));handle.position.y=.0;g.add(handle);g.position.set(0,-.36,.04);av.arms[1].add(g);av.paddle=g;}
// 찜질방 TV 앞 소파
sofa(0,49.2,0,3,-1,Y1);
// 안마의자 (2층 라운지)
const MASS={on:false,t:0,ch:null};
{const b=document.createElement('button');b.className='btn hi ctx';b.id='massBtn';b.textContent='💺 안마 받기';$('peelBtn').after(b);}
function massNear(){if(level!==1)return null;return MCH.find(c=>Math.hypot(pos.x-c.x+.3,pos.z-c.z)<1.4)||null;}
$('massBtn').onclick=()=>{const c=massNear();if(!c||MASS.on)return;MASS.on=true;MASS.t=8;MASS.ch=c;pos.x=c.x+.3;pos.z=c.z;faceYaw=-Math.PI/2;popText('위이잉~ 안마 시작 (8초)');};
function massFrame(dt){if(!MASS.on)return;MASS.t-=dt;const c=MASS.ch;pos.x=c.x+.3;pos.z=c.z;faceYaw=-Math.PI/2;me.body.position.y=.25+Math.sin(TT*28)*.015;camera.position.x+=rnd(-.006,.006);
 if(Math.random()<dt*3&&ok())S.noise(AC.currentTime,.12,.05,'lowpass',140);if(MASS.t<=0){MASS.on=false;popText(['으아아 시원하다~','어깨가 사르르 녹았다','한 판 더…? (₩0)'][(Math.random()*3)|0]);}}
// 수면실 매트
function nearSleep(){let best=null,bd=1.1;SLEEP.forEach(m=>{const d=Math.hypot(pos.x-m.x,pos.z-m.z);if(d<bd){bd=d;best=m;}});return best;}
// 매 프레임 (지배인 말풍선, 버튼)
const V4={chk:0};
function v4Frame(dt){massFrame(dt);
 V4.chk-=dt;if(V4.chk>0)return;V4.chk=.25;const free=started&&!lockMove()&&!SLIDE.ride&&!kioskOpen;
 $('mgrBtn').classList.toggle('show',free&&level===0&&pos.x>-9.2&&Math.hypot(pos.x+8.6,pos.z-36.5)<2.9);
 $('massBtn').classList.toggle('show',free&&!!massNear());
 MGR.next-=.25;const p=MGR.a.g.position;if(MGR.next<0&&level===0&&started){MGR.next=rnd(14,30);const d=Math.hypot(pos.x-p.x,pos.z-p.z);if(d<9){bubbleAt(p.x,2.45,p.z,MGR_LINES[(Math.random()*MGR_LINES.length)|0]);voice([['o',.1],['a',.12],['e',.12],['yo',.3]],rnd(120,140),.12*(1-d/9),0);}}}
