// ===== 🧺 프런트: 지배인 심에게 수건을 받아야 입장 (2026-12-22, 다이앤) =====
// 수건이 없으면 유리 복도 문이 안 열리고 지배인이 부름. 한 번 받으면(이번 접속 동안) 계속 통과.
// 지배인 동작: 가까이 오면 고개로 따라봄 → 꾸벅 → 뒤 선반에서 수건을 꺼내 돌아서서 두 팔로 건넴 / 「한 장만 더」엔 고개 젓고 손사래, 다섯 번째에 두리번거리다 몰래 한 장.
// 새 몸(nx-avatar)의 뼈: a.g(몸 방향) · body(숙이기) · nx.hb(고개) · arms(팔). 예전 몸(?v4)은 고개만 안 움직임.
const FR={st:'idle',t:0,n:0,call:0,yaw:Math.PI/2,box:{x0:BX0-.1,x1:BX0+T+.1,z0:28.4,z1:33.2,lv:0},at:[-8.6,36.5]};boxes.push(FR.box);
MGR.a.g.position.y=.36;solid(-11.3,-10.05,0,.36,35.6,37.4,lam(0x7a5a3a)); // 카운터가 높아 머리만 보였음 → 발판 위에 세움
FR.door=sdoors.filter(d=>d.ax==='z');
function frTowel(n){const g=new THREE.Group(),m=lam(0xfbf6ea),e=lam(0xd9ebe2);for(let i=0;i<n;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(.46,.075,.32),i%2?e:m);a.position.y=i*.085;g.add(a);const s=new THREE.Mesh(new THREE.BoxGeometry(.465,.02,.325),lam(0xe88046));s.position.set(0,i*.085,0);s.scale.x=1.002;g.add(s);}g.userData.dyn=1;g.visible=false;return g;}
FR.hold=[frTowel(2),frTowel(1)];FR.hold.forEach(g=>{g.position.set(0,.70,.44);MGR.a.body.add(g);});FR.mine=[2,3].map(frTowel);FR.mine.forEach(g=>{g.position.set(0,.66,.42);me.body.add(g);});FR.fly=frTowel(2);scene.add(FR.fly);
{const b=document.createElement('button');b.className='btn hi ctx';b.id='towelBtn';b.textContent='🧺 수건 받기';$('mgrBtn').before(b);b.onclick=()=>{if(FR.st!=='idle'||CAMPUS.towels)return;FR.st='give';FR.t=0;FR.n=0;MGR.next=20;b.classList.remove('show');frSay('어서 오세요!');};}
function frSay(w,sub){const p=MGR.a.g.position;bubbleAt(p.x,2.72,p.z,w);if(sub)showSub('(지배인 심) '+sub,3200);voice([['a',.1],['o',.12],['e',.12],['yo',.3]],rnd(122,136),.14,0);}
const FR_NO=['안 돼요~ 한 분당 두 장이에요','진짜 안 돼요…','규정이라서요 ㅠㅠ','…'];
function frontBeg(){if(FR.st!=='idle'||CAMPUS.towels!==2)return;const k=CAMPUS.beg++;begSnd();FR.t=0;MGR.next=20;
 if(k<FR_NO.length){FR.st='no';frSay(['안 돼요~','안 돼요…','규정이라…','…'][k]);showNotice(FR_NO[k],2400);}else{FR.st='sneak';frSay('하…');showNotice('하… 알았어요. 딱 한 장만이에요. 비밀이에요?',2800);}}
const frEase=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k);};
function frontFrame(dt,moving){const a=MGR.a,B=a.nx&&a.nx.hb,p=a.g.position,near=level===0&&started,dx=pos.x-p.x,dz=pos.z-p.z,d=near?Math.hypot(dx,dz):99,F=FR;F.t+=dt;
 if(d>30&&F.st==='idle'&&F.call<=0){if(!near)return;}
 animWalk(a,false,dt);a.body.rotation.x*=1-Math.min(1,dt*8);
 let yaw=Math.PI/2,hy=0,hx=0,L=0,Rr=0,bow=0,bz=0,hold=-1;const to=Math.atan2(dx,dz),front=()=>{let e=to-Math.PI/2;e=Math.atan2(Math.sin(e),Math.cos(e));return e;};
 if(F.st==='idle'){if(d<9){const e=Math.max(-1.5,Math.min(1.5,front()));yaw+=e*.35;hy=e*.65;hx=.06;}
  if(F.call>0){F.call-=dt;const e=Math.max(-1.4,Math.min(1.4,front()));yaw=Math.PI/2+e*.6;hy=e*.4;Rr=-2.7;bz=Math.sin(F.t*11)*.38;}}          // 손 흔들며 부름
 else if(F.st==='give'||F.st==='sneak'){const sn=F.st==='sneak',t=F.t-(sn?1.7:.6);
  if(t<0){if(sn){hx=F.t<.6?.42:.1;hy=F.t<.6?0:Math.sin((F.t-.6)*5.6)*.95;}else{hx=.45*Math.sin(Math.min(1,F.t/.5)*Math.PI);bow=.22*Math.sin(Math.min(1,F.t/.5)*Math.PI);}}
  else{const turn=frEase(0,.55,t)-frEase(1.25,1.8,t);yaw=Math.PI/2+turn*Math.PI;                                        // 뒤 선반으로 돌았다가 돌아옴
   const rc=frEase(.5,.95,t);L=Rr=-1.35*rc;if(t>.55&&t<1.2)bow=.25*Math.sin((t-.55)/.65*Math.PI);if(t>.95)hold=sn?1:0;
   const out=frEase(1.8,2.2,t);bow=Math.max(bow,.2*out);hx=.15*out;
   if(t>2.2){if(d>3.4&&!F.go){F.t-=dt;if(!F.wait){F.wait=1;frSay('여기요~');}}                                                // 멀리 가 버리면 들고 기다림
    else{if(!F.go){F.go=1;F.wait=0;wipeSnd();F.fly.children.forEach((c,i)=>c.visible=!sn||i<2);}
     hold=-1;const k=Math.min(1,(t-2.2)/.45),x0=p.x+Math.sin(yaw)*.75,z0=p.z+Math.cos(yaw)*.75;F.fly.visible=k<1;F.fly.position.set(x0+(pos.x-x0)*k,1.36+Math.sin(k*Math.PI)*.25-.66*k,z0+(pos.z-z0)*k);F.fly.rotation.y=yaw;
     if(k>=1){F.fly.visible=false;F.go=0;if(sn){CAMPUS.towels=3;popText('🧺 수건 3장!');}else{CAMPUS.towels=2;showNotice('🧺 수건 두 장 받았어요',2400);frSay('좋은 시간 되세요','탈의실은 서쪽 유리 복도로 가세요. 문 열어 뒀어요');}F.st='bow';F.t=0;}}}}}
 else if(F.st==='bow'){const k=Math.sin(Math.min(1,F.t/1.1)*Math.PI);bow=.42*k;hx=.25*k;if(F.t>1.1)F.st='idle';}
 else if(F.st==='no'){const k=Math.min(1,F.t*5)*Math.min(1,(1.7-F.t)*5);hy=Math.sin(F.t*10)*.5*k;Rr=-1.9*k;L=-1.9*k;bz=Math.sin(F.t*13)*.42*k;if(F.t>1.7)F.st='idle';}
 let e=yaw-F.yaw;F.yaw+=e*Math.min(1,dt*9);a.g.rotation.y=F.yaw;const s=Math.min(1,dt*10);
 a.body.rotation.x+=(bow-a.body.rotation.x)*Math.min(1,dt*14);
 F.hy=(F.hy||0)+(hy-(F.hy||0))*s;F.hx=(F.hx||0)+(hx-(F.hx||0))*s;F.L=(F.L||0)+(L-(F.L||0))*s;F.R=(F.R||0)+(Rr-(F.R||0))*s;
 if(B){B.rotation.y=F.hy;B.rotation.x=F.hx;}a.arms[0].rotation.x=F.L;a.arms[1].rotation.x=F.R;if(bz){a.arms[1].rotation.z=.25+bz;if(F.st==='no')a.arms[0].rotation.z=-.25+bz;}
 F.hold.forEach((g,i)=>g.visible=hold===i);
 // 입장 문: 수건이 있어야 열림
 const no=!CAMPUS.towels&&me.outfit!=='towel';F.box.lv=no?0:99;F.door.forEach(q=>q.lock=no?1:0);
 if(no&&near&&!lockMove()&&pos.x<BX0+T+1.15&&pos.x>BX0&&pos.z>28.2&&pos.z<33.4){if(TT>(F.nag||0)){F.nag=TT+6;F.call=2.6;frSay('손님~ 수건!','손님~! 수건 받아 가셔야죠!');showNotice('🧺 프런트에서 수건 두 장을 받아야\n탈의실에 들어갈 수 있어요',3200);}}
 F.ui=(F.ui||0)-dt;if(F.ui<0){F.ui=.2;const f=near&&!lockMove()&&!kioskOpen&&F.st==='idle'&&Math.hypot(pos.x-F.at[0],pos.z-F.at[1])<2.9&&pos.x>-9.2;$('towelBtn').classList.toggle('show',f&&!CAMPUS.towels);$('moreBtn').classList.toggle('show',f&&CAMPUS.towels===2);}
 // 받은 수건은 탈의실까지 두 팔로 안고 감
 const z=near?campusZone(pos.x,pos.z):null,cy=CAMPUS.towels>0&&me.outfit==='clothes'&&near&&!SIT.on&&!lying&&!cur&&!lockMove()&&!CAMPUS.wipe&&((inBldg(pos.x,pos.z)&&!CAMPUS.stowed)||z===CAMPUS.link||(z&&z.k==='change'&&pos.z>28));
 if(z&&z.k==='change'&&pos.z<=28)CAMPUS.stowed=1;
 F.mine.forEach((g,i)=>g.visible=!!cy&&(CAMPUS.towels>2?1:0)===i);if(cy)me.arms.forEach(r=>r.rotation.x=-1.2);}
