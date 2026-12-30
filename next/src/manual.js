// ===== 🕹 직접 모는 전동차: 초록 띠 한 칸 (2026-12-22, 2026-12-23 전동차로, 다이앤) =====
// 자동 전동차와 같은 레일. 늘 자동 전동차 앞(레일 거리 s가 큰 쪽)에 붙어 다니다가, 역에서 「직접 운전하기」를 누르면 떨어져 나와 내가 몲.
// 두 대의 순서는 바뀌지 않음: MC.s >= TRAIN.s + G. 출발역 쪽으로 몰고 가면 앞에 있는 자동 전동차가 밀려감 → 끝에서도 겹치지 않음.
// 앞/뒤 = W·S, ↑·↓, 조이스틱, 화면 단추. 스페이스 = 브레이크. 역 가까이 세우면 내릴 수 있음.
const MC={on:null,s:0,v:0,free:false,btn:0,br:0,G:10.15,VM:13,clk:0,bump:0,hit:-1};
function mcCar(){const g=metroCar({L:4,doors:[-.95],band:0x2f9f74,seat:0x2f8f6a,cab:'drive'});scene.add(g);return g;}
MC.car=mcCar();MC.spare=[0,1].map(()=>{const g=mcCar();g.visible=false;return g;});
MC.rod=new THREE.Mesh(new THREE.BoxGeometry(.1,.08,1),lam(0x2c2a2e));MC.rod.userData.dyn=1;scene.add(MC.rod);
{const st=document.createElement('style');st.textContent=`#mcPad{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);display:none;gap:8px;z-index:31;touch-action:none;user-select:none;-webkit-user-select:none}
#mcPad.show{display:flex}#mcPad button{min-width:58px;min-height:58px;padding:6px 10px;border-radius:16px;border:2px solid rgba(255,255,255,.55);background:rgba(28,74,56,.86);color:#fff;font:500 14px 'Noto Sans KR',sans-serif;cursor:pointer;touch-action:none;white-space:nowrap}
@media(max-width:600px){#mcPad{bottom:122px;gap:5px}#mcPad button{min-width:52px;padding:6px 8px;font-size:13px}}
#mcPad button.dn{background:#f2b632;color:#2a1c00}#mcPad #mcStop{background:rgba(160,48,34,.9)}#mcPad #mcOff{background:#fff8ea;color:#3a2414;display:none}#mcPad #mcOff.show{display:block}`;document.head.appendChild(st);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='mcBtn';b.textContent='🕹 직접 운전하기';$('railBtn').after(b);b.onclick=()=>{const k=railNear();if(k>=0)mcGo(k);};
 const p=document.createElement('div');p.id='mcPad';p.innerHTML='<button id="mcBack">뒤로</button><button id="mcStop">브레이크</button><button id="mcFwd">앞으로</button><button id="mcBell">📢</button><button id="mcOff">내리기</button>';document.body.appendChild(p);
 const hold=(id,dn,up)=>{const e=$(id),u=()=>{e.classList.remove('dn');up();};e.addEventListener('pointerdown',ev=>{ev.preventDefault();e.setPointerCapture&&e.setPointerCapture(ev.pointerId);e.classList.add('dn');dn();});for(const n of ['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,u);e.addEventListener('contextmenu',ev=>ev.preventDefault());};
 hold('mcFwd',()=>MC.btn=1,()=>{if(MC.btn>0)MC.btn=0;});hold('mcBack',()=>MC.btn=-1,()=>{if(MC.btn<0)MC.btn=0;});hold('mcStop',()=>MC.br=1,()=>MC.br=0);
 $('mcBell').onclick=()=>{hornSnd(.1);popText('📢 빵— 지나갑니다~');};$('mcOff').onclick=mcOff;}
const mcStop=k=>STN[k].s+MC.G;
metroShell(MC.car,4,()=>MC.on&&MC.on.ph==='go'&&TRAIN.zoom<3.2);
function mcAt(){for(let k=0;k<4;k++)if(Math.abs(MC.s-mcStop(k))<4.5)return k;return -1;} // 내릴 수 있는 역
function mcGo(k){lying=null;if(SIT.on){SIT.on=null;$('sitBtn').textContent='🪑 앉기';}$('railPan').classList.remove('show');$('railBtn').classList.remove('show');$('mcBtn').classList.remove('show');
 MC.s=mcStop(k);TRAIN.s=Math.min(TRAIN.s,MC.s-MC.G);TRAIN.v=0;MC.v=0;MC.btn=MC.br=0;MC.free=true;MC.hit=k;MC.f=k===3?-1:1; // 장터역에서는 돌아가는 쪽을 앞으로
 TRAIN.zoom=2.4;MC.on={ph:'on',t:0,from:[pos.x,pos.z],k};doorSnd(1,.1);}
function mcOff(){const k=mcAt();if(!MC.on||MC.on.ph!=='go'||k<0||Math.abs(MC.v)>.8)return;MC.v=0;MC.on={ph:'off',t:0,from:[pos.x,pos.z],k};$('mcPad').classList.remove('show');doorSnd(1,.1);}
function mcDrive(dt){const R=MC.on;R.t+=dt;if(R.ph!=='go')return;
 const typing=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);
 const u=typing?0:Math.max(-1,Math.min(1,(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y+MC.btn)),br=!typing&&(keys.Space||MC.br);MC.th=u;
 if(Math.abs(u)>.08){const same=MC.v*u>=0;MC.v+=u*(same?3.6*(1-(MC.v/MC.VM)**2):7.5)*dt;}
 const drag=(br?9:.35+Math.abs(MC.v)*.07)*dt;MC.v=Math.abs(MC.v)<=drag&&Math.abs(u)<.08?0:MC.v-Math.sign(MC.v)*Math.min(Math.abs(MC.v),br||Math.abs(u)<.08?drag:0);
 MC.s+=MC.v*MC.f*dt;const lo=mcStop(0),hi=mcStop(3)+1.5;
 if(MC.s<lo||MC.s>hi){MC.s=Math.max(lo,Math.min(hi,MC.s));if(Math.abs(MC.v)>1.2){MC.bump=1;thumpSnd(.6);popText(Math.abs(MC.v)>6?'쿵!! 살살 몰아 주세요…':'쿵! 끝이에요');}MC.v*=-.22;if(Math.abs(MC.v)<.3)MC.v=0;}
 if(TRAIN.s>MC.s-MC.G){TRAIN.ph+=TRAIN.s-(MC.s-MC.G);TRAIN.s=MC.s-MC.G;TRAIN.dir=1;} // 자동 전동차를 밀고 감
 MC.clk+=Math.abs(MC.v)*dt;motorSnd(Math.abs(MC.v),Math.abs(u)>.08?1:.2,1);if(MC.clk>5.3){MC.clk-=5.3;thumpSnd(.08+.12*Math.min(1,Math.abs(MC.v)/8));}
 const k=mcAt();if(k<0)MC.hit=-1;else if(MC.v===0&&MC.hit!==k&&Math.abs(u)<.08){MC.hit=k;const e=Math.abs(MC.s-mcStop(k));arriveSnd(.06);popText(e<.6?`👏 ${STN[k].n}에 딱 맞게 세웠어요!`:`${STN[k].n} 도착! 내릴 수 있어요`);}}
function mcFollow(dt){const T=TRAIN;if(MC.on)return;
 if(!MC.free){MC.s=T.s+MC.G;return;}
 const d=STN[T.want].s+MC.G-MC.s;MC.s+=Math.sign(d)*Math.min(Math.abs(d),(Math.abs(d)>12?14:2.5)*dt);if(T.s>MC.s-MC.G)T.s=MC.s-MC.G;if(Math.abs(MC.s-T.s-MC.G)<.02&&Math.abs(d)<.02)MC.free=false;}
function mcPlace(dt){const T=TRAIN,g=MC.car,R=MC.on;
 if(!MC.merged&&T.merged){MC.merged=1;[g,...MC.spare].forEach(c=>{const v=c.visible;c.visible=true;metroMerge(c);c.visible=v;});}
 const f=MC.on?MC.f:(MC.free?MC.f:1),[x,z,y0]=carAt(MC.s),ry=y0+(f<0?Math.PI:0);MC.bump=Math.max(0,MC.bump-dt*3);
 const tb=trainAt(MC.s+.8),ta=trainAt(MC.s-.8),cv=Math.atan2(Math.sin(tb[2]-ta[2]),Math.cos(tb[2]-ta[2]))/1.6,lean=Math.max(-.12,Math.min(.12,cv*MC.v*MC.v*.012))*f; // 빨리 돌면 바깥으로 기욺
 g.position.set(x,Math.sin(MC.clk*2.4)*.007*Math.min(1,Math.abs(MC.v)/5),z);g.rotation.set(-MC.bump*.06,ry,(g.rz=(g.rz||0)+(lean-(g.rz||0))*Math.min(1,dt*5)),'YXZ');
 const dw=R&&(R.ph==='on'||R.ph==='off')?1:0;MC.door=(MC.door||0)+Math.sign(dw-(MC.door||0))*Math.min(Math.abs(dw-(MC.door||0)),dt/.45);metroDoors(g,f>0?0:1,MC.door);
 g.lever.rotation.x+=((R&&R.ph==='go'?(MC.th||0)*.5:0)-g.lever.rotation.x)*Math.min(1,dt*9);
 // 연결봉: 자동 전동차에 붙어 있을 때만
 MC.rod.visible=!MC.free;if(MC.rod.visible){const a=trainAt(MC.s-2.2),b=trainAt(T.s+T.GAP+2.7);MC.rod.position.set((a[0]+b[0])/2,.34,(a[1]+b[1])/2);MC.rod.rotation.y=Math.atan2(a[0]-b[0],a[1]-b[1]);MC.rod.scale.z=Math.hypot(a[0]-b[0],a[1]-b[1]);}
 if(R){const at=(lx,lz)=>[x+Math.cos(ry)*lx+Math.sin(ry)*lz,z-Math.sin(ry)*lx+Math.cos(ry)*lz],[sx,sz]=at(MSEAT[0],MSEAT[1]),q=f>0?1:-1,D1=at(q*.35,-.95),D0=at(q*1.55,-.95);
  // 승강장 위의 문 앞 자리(승강장 밖에 섰으면 승강장 끝까지 걸어감)
  const k=R.k,t=STN_DIR[k][0],l=Math.max(-PL.HALF+.4,Math.min(PL.HALF-.4,(D0[0]-STN_AT[k][0])*t[0]+(D0[1]-STN_AT[k][1])*t[1])),P=stnXZ(k,2.45,l),E=stnXZ(k,1.55,l);
  if(R.ph==='on'){if(walkPath([[...R.from,.11],[...P,.11],[...E,.11],[...D0,.11],[...D1,.56],[sx,sz,.56]],R.t,dt,2.3)){R.ph='go';R.t=0;R.yaw=ry;$('mcPad').classList.add('show');showNotice(coarse?'🕹 앞으로를 꾹 누르면 출발해요':'🕹 W 앞으로 · S 뒤로 · 스페이스 브레이크',3200);}}
  else if(R.ph==='go'){pos.set(sx,.56,sz);let d=ry-R.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));camYaw+=d;R.yaw=ry;faceYaw=ry;if(R.t<1.4){camYaw=angLerp(camYaw,ry+Math.PI+.3,Math.min(1,dt*3));camPitch+=(.1-camPitch)*Math.min(1,dt*3);}seatPose(me,true);me.arms.forEach(a=>a.rotation.x=-1.15-(MC.th||0)*.2);
   const k=mcAt();$('mcOff').classList.toggle('show',k>=0&&Math.abs(MC.v)<.8);}
  else if(walkPath([[sx,sz,.56],[...D1,.56],[...D0,.11],[...E,.11],[...P,.11]],R.t,dt,2.3)){pos.y=0;MC.on=null;MC.th=0;T.want=R.k;showNotice(`${STN[R.k].n}\n${ZNAME[STN[R.k].z]}에 도착했어요`,2400);}}
 // 수동 차를 모는 다른 손님
 let n=0;NET.peers.forEach(p=>{if(n<2&&p.py>.51&&p.py<.6&&railDist(p.px,p.pz)<1.2){const c=MC.spare[n++],q=p.a.g.rotation.y;c.visible=true;c.position.set(p.px-Math.cos(q)*MSEAT[0]-Math.sin(q)*MSEAT[1],0,p.pz+Math.sin(q)*MSEAT[0]-Math.cos(q)*MSEAT[1]);c.rotation.y=q;}});for(;n<2;n++)MC.spare[n].visible=false;}
function mcHud(){const mv=Math.abs(MC.v),D=(Math.sign(MC.v)||1)*MC.f;let k=-1,bd=1e9;for(let i=0;i<4;i++){const d=(mcStop(i)-MC.s)*D;if(d>-1&&d<bd){bd=d;k=i;}}
 const a=mcAt();return [`🕹 직접 운전 · 시속 ${Math.round(mv*3.6)}km`,a>=0&&mv<.8?`${STN[a].n}이에요 · 여기서 내릴 수 있어요`:k>=0?`다음은 ${STN[k].n} · ${Math.max(0,Math.round(bd))}m 남음`:'여기가 레일 끝이에요'];}
