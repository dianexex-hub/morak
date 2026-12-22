// ===== 🕹 수동 기차: 내가 운전하는 초록 차 (2026-12-22, 다이앤) =====
// 자동 기차와 같은 레일. 늘 자동 기차 앞(레일 거리 s가 큰 쪽)에 붙어 다니다가, 역에서 「직접 운전하기」를 누르면 떨어져 나와 내가 몲.
// 두 대의 순서는 바뀌지 않음: MC.s >= TRAIN.s + G. 출발역 쪽으로 몰고 가면 앞에 있는 자동 기차가 밀려감 → 끝에서도 겹치지 않음.
// 앞/뒤 = W·S, ↑·↓, 조이스틱, 화면 단추. 스페이스 = 브레이크. 역 가까이 세우면 내릴 수 있음.
const MC={on:null,s:0,v:0,free:false,btn:0,br:0,G:5.9,VM:14,clk:0,bump:0,hit:-1};
function mcCar(){const g=new THREE.Group(),gr=lam(0x2f8f6a),cr=lam(0xf4e6c8),dk=lam(0x2c2a2e),wd=lam(0x9a6a3c),go=lam(0xe0b040,{emissive:0x2a1c00});
 const b=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(p||g).add(o);return o;};
 b(1.5,.16,2.4,dk,0,.36,0);b(1.42,.05,2.3,wd,0,.46,0);b(1.56,.62,.1,gr,0,.76,1.16);b(1.56,.36,.1,gr,0,.62,-1.16);for(const x of [-.76,.76]){b(.08,.32,1.0,gr,x,.6,.68);b(.08,.32,.9,gr,x,.6,-.7);b(.1,.06,1.0,cr,x,.79,.68);b(.1,.06,.9,cr,x,.79,-.7);}
 b(1.62,.07,.14,cr,0,1.09,1.16);b(1.2,.12,.5,wd,0,.68,-.5);b(1.2,.5,.08,wd,0,.96,-.78);
 for(const x of [-.55,.55])for(const z of [-.75,.75]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.1,16),dk);w.rotation.z=Math.PI/2;w.position.set(x,.38,z);g.add(w);}
 b(1.0,.3,.3,dk,0,.98,.92);for(const x of [-.28,.28]){const d=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.03,16),cr);d.rotation.x=Math.PI/2-.5;d.position.set(x,1.15,.8);g.add(d);}
 const bell=new THREE.Mesh(new THREE.SphereGeometry(.1,12,8,0,Math.PI*2,0,Math.PI/2),go);bell.position.set(.55,1.13,1.16);g.add(bell);
 const li=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),lampMat);li.position.set(0,.82,1.24);g.add(li);
 for(const k of [-1,1]){const s=new THREE.Mesh(new THREE.PlaneGeometry(.42,.26),signMat('수동','#f4e6c8','#1f6a4c',168,104,58));s.position.set(k*.5,.8,1.215);g.add(s);}
 // 깃대와 깃발: 멀리서도 보이게
 b(.04,1.5,.04,dk,-.7,1.5,-1.1);const f=new THREE.Mesh(new THREE.PlaneGeometry(.5,.3),lam(0xf2b632,{side:THREE.DoubleSide}));f.position.set(-.7,2.08,-1.36);f.rotation.y=Math.PI/2;g.add(f);
 const lv=new THREE.Group();lv.position.set(.0,.5,.36);g.add(lv);g.lever=lv;b(.06,.62,.06,dk,0,.31,0,lv);b(.46,.07,.07,go,0,.62,0,lv);
 g.userData.dyn=1;scene.add(g);return g;}
MC.car=mcCar();MC.spare=[0,1].map(()=>{const g=mcCar();g.visible=false;return g;});
MC.rod=new THREE.Mesh(new THREE.BoxGeometry(.1,.08,1),lam(0x2c2a2e));MC.rod.userData.dyn=1;scene.add(MC.rod);
{const st=document.createElement('style');st.textContent=`#mcPad{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);display:none;gap:8px;z-index:31;touch-action:none;user-select:none;-webkit-user-select:none}
#mcPad.show{display:flex}#mcPad button{min-width:58px;min-height:58px;padding:6px 10px;border-radius:16px;border:2px solid rgba(255,255,255,.55);background:rgba(28,74,56,.86);color:#fff;font:500 14px 'Noto Sans KR',sans-serif;cursor:pointer;touch-action:none;white-space:nowrap}
@media(max-width:600px){#mcPad{bottom:122px;gap:5px}#mcPad button{min-width:52px;padding:6px 8px;font-size:13px}}
#mcPad button.dn{background:#f2b632;color:#2a1c00}#mcPad #mcStop{background:rgba(160,48,34,.9)}#mcPad #mcOff{background:#fff8ea;color:#3a2414;display:none}#mcPad #mcOff.show{display:block}`;document.head.appendChild(st);
 const b=document.createElement('button');b.className='btn hi ctx';b.id='mcBtn';b.textContent='🕹 직접 운전하기';$('railBtn').after(b);b.onclick=()=>{const k=railNear();if(k>=0)mcGo(k);};
 const p=document.createElement('div');p.id='mcPad';p.innerHTML='<button id="mcBack">뒤로</button><button id="mcStop">브레이크</button><button id="mcFwd">앞으로</button><button id="mcBell">🔔</button><button id="mcOff">내리기</button>';document.body.appendChild(p);
 const hold=(id,dn,up)=>{const e=$(id),u=()=>{e.classList.remove('dn');up();};e.addEventListener('pointerdown',ev=>{ev.preventDefault();e.setPointerCapture&&e.setPointerCapture(ev.pointerId);e.classList.add('dn');dn();});for(const n of ['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,u);e.addEventListener('contextmenu',ev=>ev.preventDefault());};
 hold('mcFwd',()=>MC.btn=1,()=>{if(MC.btn>0)MC.btn=0;});hold('mcBack',()=>MC.btn=-1,()=>{if(MC.btn<0)MC.btn=0;});hold('mcStop',()=>MC.br=1,()=>MC.br=0);
 $('mcBell').onclick=()=>{dingSnd(.1);popText('🔔 땡땡! 지나갑니다~');};$('mcOff').onclick=mcOff;}
const mcStop=k=>STN[k].s+MC.G;
function mcAt(){for(let k=0;k<4;k++)if(Math.abs(MC.s-mcStop(k))<4.5)return k;return -1;} // 내릴 수 있는 역
function mcGo(k){lying=null;if(SIT.on){SIT.on=null;$('sitBtn').textContent='🪑 앉기';}$('railPan').classList.remove('show');$('railBtn').classList.remove('show');$('mcBtn').classList.remove('show');
 MC.s=mcStop(k);TRAIN.s=Math.min(TRAIN.s,MC.s-MC.G);TRAIN.v=0;MC.v=0;MC.btn=MC.br=0;MC.free=true;MC.hit=k;MC.f=k===3?-1:1; // 장터역에서는 돌아가는 쪽을 앞으로
 MC.on={ph:'on',t:0,from:[pos.x,pos.z],k};dingSnd();}
function mcOff(){const k=mcAt();if(!MC.on||MC.on.ph!=='go'||k<0||Math.abs(MC.v)>.8)return;MC.v=0;MC.on={ph:'off',t:0,from:[pos.x,pos.z],k};$('mcPad').classList.remove('show');dingSnd();}
function mcDrive(dt){const R=MC.on;R.t+=dt;if(R.ph!=='go')return;
 const typing=document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);
 const u=typing?0:Math.max(-1,Math.min(1,(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y+MC.btn)),br=!typing&&(keys.Space||MC.br);MC.th=u;
 if(Math.abs(u)>.08){const same=MC.v*u>=0;MC.v+=u*(same?3.6*(1-(MC.v/MC.VM)**2):7.5)*dt;}
 const drag=(br?9:.35+Math.abs(MC.v)*.07)*dt;MC.v=Math.abs(MC.v)<=drag&&Math.abs(u)<.08?0:MC.v-Math.sign(MC.v)*Math.min(Math.abs(MC.v),br||Math.abs(u)<.08?drag:0);
 MC.s+=MC.v*MC.f*dt;const lo=mcStop(0),hi=mcStop(3)+1.5;
 if(MC.s<lo||MC.s>hi){MC.s=Math.max(lo,Math.min(hi,MC.s));if(Math.abs(MC.v)>1.2){MC.bump=1;chugSnd(0,.35);popText(Math.abs(MC.v)>6?'쿵!! 살살 몰아 주세요…':'쿵! 끝이에요');}MC.v*=-.22;if(Math.abs(MC.v)<.3)MC.v=0;}
 if(TRAIN.s>MC.s-MC.G){TRAIN.ph+=TRAIN.s-(MC.s-MC.G);TRAIN.s=MC.s-MC.G;TRAIN.dir=1;} // 자동 기차를 밀고 감
 MC.clk+=Math.abs(MC.v)*dt;if(MC.clk>1.5){MC.clk-=1.5;MC.n=(MC.n||0)+1;chugSnd(MC.n,.05+.05*Math.min(1,Math.abs(MC.v)/8));}
 const k=mcAt();if(k<0)MC.hit=-1;else if(MC.v===0&&MC.hit!==k&&Math.abs(u)<.08){MC.hit=k;const e=Math.abs(MC.s-mcStop(k));dingSnd();popText(e<.6?`👏 ${STN[k].n}에 딱 맞게 세웠어요!`:`${STN[k].n} 도착! 내릴 수 있어요`);}}
function mcFollow(dt){const T=TRAIN;if(MC.on)return;
 if(!MC.free){MC.s=T.s+MC.G;return;}
 const d=STN[T.want].s+MC.G-MC.s;MC.s+=Math.sign(d)*Math.min(Math.abs(d),(Math.abs(d)>12?14:2.5)*dt);if(T.s>MC.s-MC.G)T.s=MC.s-MC.G;if(Math.abs(MC.s-T.s-MC.G)<.02&&Math.abs(d)<.02)MC.free=false;}
function mcPlace(dt){const T=TRAIN,g=MC.car,R=MC.on;
 if(!MC.merged&&T.merged){MC.merged=1;[g,...MC.spare].forEach(c=>{const v=c.visible;c.visible=true;mergeUnder(c,new Set([c.lever]));c.visible=v;});}
 const f=MC.on?MC.f:(MC.free?MC.f:1),[x,z,y0]=trainAt(MC.s),ry=y0+(f<0?Math.PI:0);MC.bump=Math.max(0,MC.bump-dt*3);
 const tb=trainAt(MC.s+.8),ta=trainAt(MC.s-.8),cv=Math.atan2(Math.sin(tb[2]-ta[2]),Math.cos(tb[2]-ta[2]))/1.6,lean=Math.max(-.12,Math.min(.12,cv*MC.v*MC.v*.012))*f; // 빨리 돌면 바깥으로 기욺
 g.position.set(x,Math.sin(MC.clk*4.2)*.012*Math.min(1,Math.abs(MC.v)/5),z);g.rotation.set(-MC.bump*.06,ry,(g.rz=(g.rz||0)+(lean-(g.rz||0))*Math.min(1,dt*5)),'YXZ');
 g.lever.rotation.x+=((R&&R.ph==='go'?(MC.th||0)*.5:0)-g.lever.rotation.x)*Math.min(1,dt*9);
 // 연결봉: 자동 기차에 붙어 있을 때만
 MC.rod.visible=!MC.free;if(MC.rod.visible){const a=trainAt(MC.s-1.1),b=trainAt(T.s+(T.dir>0?2.4:3.1));MC.rod.position.set((a[0]+b[0])/2,.36,(a[1]+b[1])/2);MC.rod.rotation.y=Math.atan2(a[0]-b[0],a[1]-b[1]);MC.rod.scale.z=Math.hypot(a[0]-b[0],a[1]-b[1]);}
 if(R){const sx=x-Math.sin(ry)*.42,sz=z-Math.cos(ry)*.42,hop=(tx,ty,tz,y0)=>{const L=Math.max(.7,Math.hypot(tx-R.from[0],tz-R.from[1])/7),k=Math.min(1,R.t/L);pos.set(R.from[0]+(tx-R.from[0])*k,y0+(ty-y0)*k+Math.sin(k*Math.PI)*.35,R.from[1]+(tz-R.from[1])*k);faceYaw=Math.atan2(tx-R.from[0],tz-R.from[1]);return k>=1;};
  if(R.ph==='on'){if(hop(sx,.56,sz,0)){R.ph='go';R.t=0;R.yaw=ry;$('mcPad').classList.add('show');showNotice(coarse?'🕹 앞으로를 꾹 누르면 출발해요':'🕹 W 앞으로 · S 뒤로 · 스페이스 브레이크',3200);}}
  else if(R.ph==='go'){pos.set(sx,.56,sz);let d=ry-R.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));camYaw+=d;R.yaw=ry;faceYaw=ry;if(R.t<1.4)camYaw=angLerp(camYaw,ry+Math.PI-.25,Math.min(1,dt*3));seatPose(me,true);me.arms.forEach(a=>a.rotation.x=-1.15-(MC.th||0)*.2);
   const k=mcAt();$('mcOff').classList.toggle('show',k>=0&&Math.abs(MC.v)<.8);}
  else{const S=STN[R.k];if(hop(S.p[0],0,S.p[1],.56)){pos.y=0;MC.on=null;MC.th=0;T.want=R.k;showNotice(`${S.n}\n${ZNAME[S.z]}에 도착했어요`,2400);}}}
 // 수동 차를 모는 다른 손님
 let n=0;NET.peers.forEach(p=>{if(n<2&&p.py>.51&&p.py<.6&&railDist(p.px,p.pz)<1.2){const c=MC.spare[n++],q=p.a.g.rotation.y;c.visible=true;c.position.set(p.px+Math.sin(q)*.42,0,p.pz+Math.cos(q)*.42);c.rotation.y=q;}});for(;n<2;n++)MC.spare[n].visible=false;}
function mcHud(){const mv=Math.abs(MC.v),D=(Math.sign(MC.v)||1)*MC.f;let k=-1,bd=1e9;for(let i=0;i<4;i++){const d=(mcStop(i)-MC.s)*D;if(d>-1&&d<bd){bd=d;k=i;}}
 const a=mcAt();return [`🕹 수동 기차 · 시속 ${Math.round(mv*3.6)}km`,a>=0&&mv<.8?`${STN[a].n}이에요 · 여기서 내릴 수 있어요`:k>=0?`다음은 ${STN[k].n} · ${Math.max(0,Math.round(bd))}m 남음`:'여기가 레일 끝이에요'];}
