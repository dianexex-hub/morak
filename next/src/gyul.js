// ================= 🍊 귤탕 v2.1: peel bin, farmer, peeling mini-game =================
// ---- extra sounds ----
function ripSnd(v=.12){if(!ok())return;const t=AC.currentTime;const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=1.5;f.frequency.setValueAtTime(rnd(1500,2500),t);f.frequency.linearRampToValueAtTime(rnd(3000,4500),t+.08);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.1);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*2,.12);}
function squishSnd(){if(!ok())return;S.noise(AC.currentTime,.22,.3,'lowpass',700,1.4);bloop(.1,true);}
function tickSnd(){if(!ok())return;S.noise(AC.currentTime,.04,.12,'highpass',3500,1);}
function eatSnd(){if(!ok())return;bloop(.13);S.noise(AC.currentTime+.02,.07,.22,'bandpass',2400,2);}
function clopSnd(hi,vol){if(!ok()||vol<=0)return;const t=AC.currentTime;S.tone(hi?760:560,t,.06,.09*vol,'triangle');S.noise(t,.03,.1*vol,'bandpass',1800,3);}
function neighSnd(vol,pan){if(!ok()||vol<=0)return;const t=AC.currentTime;const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(980,t+.25);o.frequency.linearRampToValueAtTime(720,t+.9);o.frequency.linearRampToValueAtTime(420,t+1.4);
 const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=17;lg.gain.value=70;l.connect(lg);lg.connect(o.frequency);
 const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1400;bp.Q.value=2;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.08);g.gain.setValueAtTime(vol,t+1.0);g.gain.exponentialRampToValueAtTime(.0001,t+1.5);
 o.connect(bp);bp.connect(g);let node=g;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));g.connect(p);node=p;}node.connect(master);o.start(t);l.start(t);o.stop(t+1.6);l.stop(t+1.6);}
function magicSnd(vol){if(!ok()||vol<=0)return;const t=AC.currentTime;[784,988,1175,1568,2093].forEach((f,i)=>S.tone(f,t+i*.06,.7,.08*vol));S.noise(t+.36,.09,.35*vol,'lowpass',500,1.2);}
function hearFrom(x,z,maxD=40){if(level!==0)return [0,0];const d=Math.hypot(x-pos.x,z-pos.z);if(d>maxD)return [0,0];const v=new THREE.Vector3(x-camera.position.x,0,z-camera.position.z).normalize();return [1-d/maxD,v.x*Math.cos(camYaw)-v.z*Math.sin(camYaw)];}

// ---- 귤 껍질 모으는 통 ----
const BIN={x:15.7,z:-23.4,cap:10,n:0}; // v4.1 귤탕을 키우면서 바깥으로 옮김
{const g=new THREE.Group();g.position.set(BIN.x,0,BIN.z);
 const tub=new THREE.Mesh(new THREE.CylinderGeometry(.42,.36,.8,18,1,true),new THREE.MeshLambertMaterial({color:0x4f86c6,side:THREE.DoubleSide}));tub.position.y=.4;g.add(tub);
 const bot=new THREE.Mesh(new THREE.CircleGeometry(.36,18),lam(0x3a6aa6));bot.rotation.x=-Math.PI/2;bot.position.y=.02;g.add(bot);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.42,.03,6,20),lam(0x3a6aa6));rim.rotation.x=Math.PI/2;rim.position.y=.8;g.add(rim);
 BIN.fill=new THREE.Mesh(new THREE.CylinderGeometry(.38,.35,1,16),lam(0xf08a2a));BIN.fill.scale.y=.001;g.add(BIN.fill);
 BIN.bits=[];for(let k=0;k<16;k++){const b=new THREE.Mesh(new THREE.SphereGeometry(.1,6,4,0,Math.PI),new THREE.MeshLambertMaterial({color:k%3?0xff9a2a:0xffe2b8,side:THREE.DoubleSide}));b.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));b.position.set(rnd(-.22,.22),0,rnd(-.22,.22));b.visible=false;g.add(b);BIN.bits.push(b);}
 const lm=signMat('귤 껍질 모으는 통','#ffffff','#2a5a9a',512,140,46);for(const ry of [Math.PI/2,-Math.PI/2]){const lb=new THREE.Mesh(new THREE.PlaneGeometry(.95,.26),lm);lb.position.set(ry>0?.01:-.01,1.08,0);lb.rotation.y=ry;g.add(lb);}
 const post=new THREE.Mesh(new THREE.BoxGeometry(.04,.3,.04),darkWood);post.position.y=.92;g.add(post);
 scene.add(g);circles.push({x:BIN.x,z:BIN.z,r:.5,lv:0});}
function setBin(n){BIN.n=Math.max(0,Math.min(BIN.cap,n));const f=BIN.n/BIN.cap,h=f*.72;BIN.fill.scale.y=Math.max(.001,h);BIN.fill.position.y=.02+h/2;BIN.bits.forEach((b,k)=>{b.visible=k<Math.round(f*16);b.position.y=.05+h;});}

// ---- 귤 농부 아저씨 + 말 ----
const FARM={active:false,t:0,sched:0,flags:{}};
const farmer=new THREE.Group();farmer.visible=false;scene.add(farmer);
const horseRoot=new THREE.Group();horseRoot.position.z=-.55;farmer.add(horseRoot); // pivot at hind hooves (for rearing)
const horse=new THREE.Group();horse.position.z=.55;horseRoot.add(horse);
const hM=lam(0x7a4a2a),hD=lam(0x2e1d10);const hLegs=[];
{const hb=new THREE.Mesh(new THREE.CylinderGeometry(.34,.32,1.3,14),hM);hb.rotation.x=Math.PI/2;hb.position.y=1.15;horse.add(hb);
 for(const z of [.65,-.65]){const s=new THREE.Mesh(new THREE.SphereGeometry(.35,14,10),hM);s.position.set(0,1.15,z);horse.add(s);}
 const nk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,.8,10),hM);nk.position.set(0,1.6,.88);nk.rotation.x=.6;horse.add(nk);
 const hd=new THREE.Mesh(new THREE.BoxGeometry(.24,.26,.62),hM);hd.position.set(0,1.92,1.2);hd.rotation.x=.55;horse.add(hd);
 for(const x of [-.07,.07]){const e=new THREE.Mesh(new THREE.ConeGeometry(.04,.13,6),hM);e.position.set(x,2.13,1.02);horse.add(e);const ey=new THREE.Mesh(new THREE.SphereGeometry(.03,6,5),new THREE.MeshBasicMaterial({color:0x111111}));ey.position.set(x*1.75,2.0,1.2);horse.add(ey);}
 const mane=new THREE.Mesh(new THREE.BoxGeometry(.05,.55,.12),hD);mane.position.set(0,1.78,.76);mane.rotation.x=.6;horse.add(mane);
 const tail=new THREE.Mesh(new THREE.CylinderGeometry(.05,.02,.75,6),hD);tail.position.set(0,1.0,-1.05);tail.rotation.x=-.5;horse.add(tail);
 for(const [x,z] of [[.18,.55],[-.18,.55],[.18,-.55],[-.18,-.55]]){const p=new THREE.Group();p.position.set(x,1.0,z);const l=new THREE.Mesh(new THREE.CylinderGeometry(.07,.06,1.0,8),hM);l.position.y=-.5;p.add(l);const hf=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.08,8),hD);hf.position.y=-.98;p.add(hf);horse.add(p);hLegs.push(p);}
 const sad=new THREE.Mesh(new THREE.BoxGeometry(.52,.06,.5),lam(0xa0302a));sad.position.y=1.5;horse.add(sad);}
const horseOld=horse.children.slice(); // 예전 도형 말(다리 그룹 포함). horse.js 가 Blender 모형을 불러오면 바꿔 끼움
let HTAIL=null; // 꼬리(horse.js)
const rider=buildAvatar(0xffd6a5,'farmer','straw');scene.remove(rider.g);horse.add(rider.g);rider.g.position.set(0,1.14,-.05);rider.g.scale.setScalar(.95);
rider.legs.forEach((l,i)=>{l.rotation.x=-.4;l.rotation.z=(i?1:-1)*.6;});rider.arms.forEach(a=>{a.rotation.x=-1.0;}); // 말 양옆으로 벌려 걸터앉음(무릎은 새 몸이 올라오면 ridePose 가 굽힘)
function ridePose(){if(rider.nx&&!rider.posed){rider.posed=1;rider.nx.shins.forEach(k=>k.rotation.x=.55);}}

const basket=new THREE.Group();basket.position.set(0,1.95,.48);horse.add(basket);
{const bk=new THREE.Mesh(new THREE.CylinderGeometry(.34,.26,.3,14,1,true),new THREE.MeshLambertMaterial({color:0xb0803a,side:THREE.DoubleSide}));basket.add(bk);
 const bb=new THREE.Mesh(new THREE.CircleGeometry(.26,14),lam(0x8a6028));bb.rotation.x=-Math.PI/2;bb.position.y=-.14;basket.add(bb);
 const hd2=new THREE.Mesh(new THREE.TorusGeometry(.3,.025,6,16,Math.PI),lam(0x8a6028));hd2.position.y=.12;basket.add(hd2);}
const basketFruit=new THREE.Group();basket.add(basketFruit);
for(let i=0;i<7;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),mandM);f.position.set(rnd(-.16,.16),.08+(i>4?.1:0),rnd(-.16,.16));basketFruit.add(f);}
{const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(320,90,(g)=>{g.fillStyle='rgba(40,110,50,.92)';g.beginPath();g.roundRect?g.roundRect(4,4,312,82,40):g.rect(4,4,312,82);g.fill();g.fillStyle='#fff';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('🌾 귤 농부 아저씨',160,47);}),transparent:true,depthWrite:false}));tag.scale.set(1.7,.48,1);tag.position.set(0,3.35,0);farmer.add(tag);}
const FK=[[0,40,-31.3],[1.6,33,-31.3],[2.9,33,-31.3],[4.6,23.6,-26.0],[7.0,23.6,-26.0],[8.0,18.3,-26.0],[9.4,18.3,-26.0],[11.0,18.3,-26.0], // v4.1: 귤 슬라이드 탑을 피해 북쪽 길로
 [12.6,25,-31.3],[14.6,40,-31.3]].map(a=>[a[0],a[1]+ZMOVE.D[0],a[2]+ZMOVE.D[1]]);
const F_END=14.6;
// ---- shared 귤탕 state (same for everyone in the 탕방) ----
const JZ={gen:0,cnt:new Array(10).fill(0),done:0,farmAt:0,id:Math.random().toString(36).slice(2,10)};
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function seedPool(gen){const R=rng(gen*7919+13);mandarins.forEach(m=>{m.a0=R()*Math.PI*2;m.r=Math.sqrt(R())*(juiceP.r-.5);m.sp=(R()-.5)*.16;m.ph=R()*6;});}
seedPool(0);
const popc=n=>{let c=0;while(n){c+=n&1;n>>=1;}return c;};
const isAvail=i=>!((JZ.done>>i)&1)&&JZ.cnt[i]%2===0;
function jzAdopt(g){JZ.gen=g;JZ.cnt.fill(0);JZ.done=0;JZ.farmAt=0;seedPool(g);}
function jzFarm(at){at=+at||0;if(!at||Math.abs(at-Date.now())>3600e3)return;if(!JZ.farmAt||at<JZ.farmAt)JZ.farmAt=at;}
function jzSend(o){if(NET.mode==='on'&&NET.jz)NET.jz.send(Object.assign({gen:JZ.gen,id:JZ.id},o)).catch(()=>{});}
function jzSnap(){jzSend({t:'snap',cnt:JZ.cnt,done:JZ.done,farmAt:JZ.farmAt});}
function amLeader(){let m=JZ.id;NET.peers.forEach((p,id)=>{const o=NET.jzIds.get(id);if(o&&o<m)m=o;});return m===JZ.id;}
function jzRecv(d,peer){if(!d||typeof d!=='object')return;const g=d.gen;if(!Number.isInteger(g)||g<0||g>1e6)return;if(typeof d.id==='string'&&d.id.length<16)NET.jzIds.set(peer,d.id);
 if(g<JZ.gen)return;if(g>JZ.gen)jzAdopt(g);
 if(d.t==='snap'){if(Array.isArray(d.cnt)&&d.cnt.length===10)d.cnt.forEach((v,i)=>{if(Number.isInteger(v)&&v>JZ.cnt[i]&&v<1e6)JZ.cnt[i]=v;});if(Number.isInteger(d.done))JZ.done|=d.done&1023;jzFarm(d.farmAt);}
 else if(d.t==='pick'){const i=d.i;if(!Number.isInteger(i)||i<0||i>9||!Number.isInteger(d.c)||d.c>1e6)return;if(d.c>JZ.cnt[i])JZ.cnt[i]=d.c;
  if(d.c%2===1&&PM&&PM.idx===i&&PM.gen===g&&!PM.touched&&(d.ts<PM.ts||(d.ts===PM.ts&&String(d.id)<JZ.id)))lostPick();}
 else if(d.t==='done'){const i=d.i;if(Number.isInteger(i)&&i>=0&&i<10)JZ.done|=1<<i;}
 else if(d.t==='farm')jzFarm(d.at);}
function farmPos(t){for(let i=0;i<FK.length-1;i++){const a=FK[i],b=FK[i+1];if(t<=b[0]){const f=Math.min(1,(t-a[0])/((b[0]-a[0])||1));const dx=b[1]-a[1],dz=b[2]-a[2];return [a[1]+dx*f,a[2]+dz*f,Math.hypot(dx,dz)>.01?Math.atan2(dx,dz):null];}}const l=FK[FK.length-1];return [l[1],l[2],null];}
const fx=[];
function sparkleAt(x,y,z){for(let k=0;k<16;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:k%2?0xfff07a:0xffb0f0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,y,z);scene.add(s);fx.push({s,v:new THREE.Vector3(rnd(-1.6,1.6),rnd(.5,2.4),rnd(-1.6,1.6)),t:0});}}
function launchMandarins(){const bp=new THREE.Vector3();basket.getWorldPosition(bp);const clk=Date.now()/1000+1;mandarins.forEach((m,i)=>{const a=m.a0+m.sp*clk;m.g.visible=false;m.fly={t:-i*.09,from:bp.clone(),to:new THREE.Vector3(juiceP.x+Math.cos(a)*m.r,.09,juiceP.z+Math.sin(a)*m.r)};});basketFruit.visible=false;}
function updMandarins(dt){const clk=Date.now()/1000;mandarins.forEach((m,i)=>{
 if(m.fly){m.active=false;m.fly.t+=dt;if(m.fly.t<0){m.g.visible=false;return;}const f=Math.min(1,m.fly.t/.8);m.g.visible=true;m.g.position.lerpVectors(m.fly.from,m.fly.to,f);m.g.position.y+=Math.sin(Math.PI*f)*2.2;m.g.rotation.x+=dt*8;
  if(f>=1){m.fly=null;m.g.rotation.x=0;const [v]=hearFrom(m.g.position.x,m.g.position.z,30);if(v>0&&Math.random()<.5)bloop(.08*v,true);}return;}
 m.active=isAvail(i);if(!m.active){m.g.visible=false;return;}
 m.g.visible=true;const a=m.a0+m.sp*clk;m.g.position.set(juiceP.x+Math.cos(a)*m.r,.09+Math.sin(TT*1.3+m.ph)*.02,juiceP.z+Math.sin(a)*m.r);m.g.rotation.y+=dt*.2;});}
// ---- 🐴 농부 순찰: 10분마다 3분(30%) 말 타고 바깥을 돈다. 공통 시계로 계산해서 모두에게 같은 자리에 보임. 귤 배달(FARM) 중에는 배달이 우선 ----
const ROAM={cycle:600,win:180,off:137,laps:5,vis:false,clop:0,ch:false,sayK:-1,x:0,z:0};
const R_IN=[[94,-21],[80,-21],[60,-21],[57,-17]],R_LOOP=[[57,-3],[57,25],[73,25],[73,-3],[57,-3.1]]; // 장터: 귤탕 앞 → 골목 한 바퀴(노점 사이)
const R_PTS=(()=>{const p=R_IN.slice();for(let k=0;k<ROAM.laps;k++)p.push(...R_LOOP);p.push(...R_IN.slice(0,-1).reverse());return p;})();
const R_PATH=(()=>{const segs=[];let L=0;for(let i=0;i<R_PTS.length-1;i++){const a=R_PTS[i],b=R_PTS[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);segs.push({a,b,l,s:L});L+=l;}return {segs,L,inEnd:segs[R_IN.length-2].s+segs[R_IN.length-2].l};})();
const R_SAY=['다들 잘 담그고 계시죠~?','순찰 중입니다~','귤 모자라면 불러요~','히이잉~','오늘 물 좋네!','미끄러우니 뛰지 마세요~'];
function roamAt(d){for(const s of R_PATH.segs)if(d<=s.s+s.l){const f=(d-s.s)/(s.l||1);return [s.a[0]+(s.b[0]-s.a[0])*f,s.a[1]+(s.b[1]-s.a[1])*f,Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1])];}const l=R_PTS[R_PTS.length-1];return [l[0],l[1],0];}
function roamPhase(){return ((Date.now()/1000+ROAM.off)%ROAM.cycle+ROAM.cycle)%ROAM.cycle;}
function roamFrame(dt){
 ridePose();
 if(FARM.active){if(ROAM.vis){ROAM.vis=false;sparkleAt(ROAM.x,1.5,ROAM.z);}return;}
 const ph=roamPhase();
 if(ph>=ROAM.win){if(ROAM.vis){ROAM.vis=false;farmer.visible=false;}return;}
 const d=ph/ROAM.win*R_PATH.L;const [x,z,yaw]=roamAt(d);ROAM.x=x;ROAM.z=z;
 if(!ROAM.vis){ROAM.vis=true;farmer.visible=true;basketFruit.visible=true;basket.rotation.x=0;horseRoot.rotation.x=0;farmer.rotation.y=yaw;if(d>R_PATH.inEnd&&d<R_PATH.L-R_PATH.inEnd)sparkleAt(x,1.5,z);}
 farmer.position.set(x,0,z);farmer.rotation.y=angLerp(farmer.rotation.y,yaw,Math.min(1,dt*4));
 hLegs.forEach((l,i)=>{l.rotation.x=Math.sin(ph*9+(i<2?0:Math.PI)+(i%2)*.6)*.5;});horse.position.y=Math.abs(Math.sin(ph*9))*.06;if(HTAIL)HTAIL.rotation.x=.12+Math.sin(ph*4.5)*.12;
 ROAM.clop-=dt;if(ROAM.clop<0){ROAM.clop=.2;ROAM.ch=!ROAM.ch;const [v]=hearFrom(x,z,30);if(v>0)clopSnd(ROAM.ch,v*.8);}
 const k=Math.floor(ph/24);if(k!==ROAM.sayK){const first=ROAM.sayK<0;ROAM.sayK=k;if(!first&&k>0&&ph<ROAM.win-14){const w=R_SAY[k%R_SAY.length];bubbleAt(x,3.1,z,w);if(w==='히이잉~'){const [v,pn]=hearFrom(x,z);if(v>0)neighSnd(.18*v,pn);}}}
}
function farmFrame(dt,now){
 const left=mandarins.some((m,i)=>isAvail(i)||m.fly);const wall=Date.now();
 if(!left&&!JZ.farmAt&&!FARM.active&&amLeader()){JZ.farmAt=wall+15000;jzSend({t:'farm',at:JZ.farmAt});}
 if(!FARM.active&&JZ.farmAt&&wall>=JZ.farmAt){FARM.active=true;FARM.playAt=JZ.farmAt;FARM.gen0=JZ.gen;FARM.flags={};FARM.binHold=null;farmer.visible=true;basketFruit.visible=true;basket.rotation.x=0;farmer.rotation.y=-Math.PI/2;}
 const binShow=FARM.binHold!=null?FARM.binHold:popc(JZ.done);if(binShow!==BIN.n)setBin(binShow);
 for(let i=fx.length-1;i>=0;i--){const o=fx[i];o.t+=dt;o.s.position.addScaledVector(o.v,dt);o.v.y-=2.5*dt;o.s.scale.setScalar(.25+o.t*.4);o.s.material.opacity=Math.max(0,1-o.t/1.1);if(o.t>1.1){scene.remove(o.s);o.s.material.dispose();fx.splice(i,1);}}
 if(!FARM.active)return;
 const t=FARM.t=(wall-FARM.playAt)/1000,F=FARM.flags;const [x,z,yaw]=farmPos(t);farmer.position.set(x,0,z);
 const pouring=t>4.6&&t<7.0,magic=t>9.4&&t<11.0,rearing=t>1.6&&t<2.9;
 if(yaw!==null&&!rearing)farmer.rotation.y=angLerp(farmer.rotation.y,yaw,Math.min(1,dt*6));
 else if(pouring)farmer.rotation.y=angLerp(farmer.rotation.y,Math.atan2(juiceP.x-x,juiceP.z-z),Math.min(1,dt*5));
 else if(magic)farmer.rotation.y=angLerp(farmer.rotation.y,Math.atan2(BIN.x-x,BIN.z-z),Math.min(1,dt*5));
 const moving=yaw!==null&&!rearing;
 hLegs.forEach((l,i)=>{l.rotation.x=moving?Math.sin(t*14+(i<2?0:Math.PI)+(i%2)*.6)*.7:l.rotation.x*.85;});
 horse.position.y=moving?Math.abs(Math.sin(t*14))*.08:0;if(HTAIL)HTAIL.rotation.x=moving?.15+Math.sin(t*7)*.14:.05+Math.sin(t*2.4)*.06;
 const rk=rearing?Math.sin(Math.PI*(t-1.6)/1.3):0;horseRoot.rotation.x=-rk*.7;
 if(rearing){hLegs[0].rotation.x=-rk*1.3+Math.sin(t*22)*.35*rk;hLegs[1].rotation.x=-rk*1.3-Math.sin(t*22)*.35*rk;}
 if(rearing&&!F.neigh){F.neigh=1;bubbleAt(x,3.0,z,'히이잉~');const [v,pn]=hearFrom(x,z);neighSnd(.22*v,pn);}
 if(moving){F.clop=(F.clop||0)-dt;if(F.clop<0){F.clop=.13;F.ch=!F.ch;const [v]=hearFrom(x,z,35);clopSnd(F.ch,v);}}
 if(pouring){const k=t<5.3?THREE.MathUtils.smoothstep(t,4.8,5.3):1-THREE.MathUtils.smoothstep(t,6.3,6.9);basket.rotation.x=k*1.6;
  if(!F.say1){F.say1=1;bubbleAt(x,3.1,z,'귤 왔어요~!');}
  if(t>5.05&&!F.pour){F.pour=1;if(JZ.gen===FARM.gen0){FARM.binHold=popc(JZ.done);jzAdopt(JZ.gen+1);jzSnap();}launchMandarins();const [v]=hearFrom(juiceP.x,juiceP.z,30);if(v>0)setTimeout(()=>splash(),900);}}
 if(t>9.6&&!F.say2){F.say2=1;bubbleAt(x,3.1,z,'껍질은 내가 가져갈게~');}
 if(t>10.3&&!F.poof){F.poof=1;bubbleAt(BIN.x,1.8,BIN.z,'뚝딱!');sparkleAt(BIN.x,1.0,BIN.z);FARM.binHold=null;const [v]=hearFrom(BIN.x,BIN.z);magicSnd(v);}
 if(t>=F_END){FARM.active=false;FARM.playAt=0;FARM.binHold=null;farmer.visible=false;sparkleAt(x,1.5,z);}
}

// ---- peeling mini-game (2.5D overlay) ----
const PB=$('peelBox'),PC=$('peelCv'),PX=PC.getContext('2d');
let peelOpen=false,PM=null,peelStarted=0,peelDone=0,kbdPeel=false;
const PS=360,PCX=180,PCY=176,PR=106;
const TAU=Math.PI*2;
function sizePeel(){const w=PC.clientWidth||340;const dpr=Math.min(devicePixelRatio||1,2);PC.width=Math.round(w*dpr);PC.height=Math.round(w*dpr);PC.style.height=w+'px';PX.setTransform(w*dpr/PS,0,0,w*dpr/PS,0,0);}
const angIn=(a,a0,a1)=>{const t=((a-a0)%TAU+TAU)%TAU;return t<=(a1-a0);};
function newMandarin(m){
 const np=7,ns=9+(Math.random()*4|0),off=Math.random()*TAU,so=Math.random()*TAU;
 const petals=[];for(let i=0;i<np;i++){const a0=off+i/np*TAU,a1=off+(i+1)/np*TAU,dots=[];for(let k=0;k<30;k++)dots.push([rnd(a0,a1),rnd(.15,1)*PR]);petals.push({a0,a1,am:(a0+a1)/2,p:0,st:'on',dots,fx:0,fy:0,fr:0,ft:0,vx:0,vy:0,vr:0});}
 const segs=[];for(let i=0;i<ns;i++){const a0=so+i/ns*TAU,a1=so+(i+1)/ns*TAU,am=(a0+a1)/2;segs.push({a0,a1,am,half:Math.cos(am)>=0?1:0,st:'att',x:0,y:0,rot:0});}
 const pith=[];const nP=7+(Math.random()*3|0);
 for(let i=0;i<nP;i++){const a=so+Math.floor(Math.random()*ns)/ns*TAU+rnd(-.04,.04),thick=Math.random()<.3,r0=rnd(6,30),r1=rnd(62,PR-6),bend=rnd(-.25,.25),pts=[];for(let k=0;k<=8;k++){const f=k/8,rr=r0+(r1-r0)*f,aa=a+bend*Math.sin(f*Math.PI)+(Math.random()-.5)*.03;pts.push([PCX+Math.cos(aa)*rr,PCY+Math.sin(aa)*rr]);}pith.push({pts,hp:thick?3:1,w:thick?4.6:2.4,st:'on',fade:1,pull:[0,0],dx:0,dy:0});}
 for(let i=0;i<3;i++){const a=rnd(0,TAU),r=rnd(40,90),span=rnd(.6,1),pts=[];for(let k=0;k<=6;k++){const aa=a+(k/6-.5)*span;pts.push([PCX+Math.cos(aa)*r,PCY+Math.sin(aa)*r]);}pith.push({pts,hp:1,w:2,st:'on',fade:1,pull:[0,0],dx:0,dy:0});}
 return {mand:m,phase:'peel',petals,segs,pith,split:0,sel:0,drag:null,eaten:0,firstOff:false,skipped:false,touched:false,juice:[],floats:[]};}
function hint(){if(!PM)return;const H={peel:PM.firstOff?'껍질 끝을 잡고 끌어서 까요':'가운데 꼭지를 꾹 눌러 바깥쪽으로 끌어 까기 시작해요',pith:'하얀 귤락을 집어서 떼어내요 (굵은 건 여러 번)',split:'가운데를 양옆으로 쭉 벌려 반으로 갈라요',segs:'한 조각씩 당겨 떼고, 위로 올리거나 톡 눌러 먹어요',done:''};
 $('peelHint').textContent=(H[PM.phase]||'')+(!coarse&&PM.phase!=='done'?'  ·  ←→ 고르기 · Space 까기 · Enter 먹기':'');$('peelSkip').style.visibility=PM.phase==='pith'?'visible':'hidden';}
function floatText(txt,x,y,big){PM.floats.push({txt,x,y,t:0,big:!!big});}
function juiceBurst(x,y,n=12){for(let k=0;k<n;k++)PM.juice.push({x,y,vx:rnd(-90,90),vy:rnd(-140,-20),t:0});}
function openPeel(){let best=-1,bd=1e9;mandarins.forEach((m,i)=>{if(!isAvail(i)||m.fly)return;const d=m.g.position.distanceToSquared(me.g.position);if(d<bd){bd=d;best=i;}});if(best<0)return;const m=mandarins[best];
 JZ.cnt[best]++;PM=newMandarin(m);PM.idx=best;PM.gen=JZ.gen;PM.ts=Date.now();jzSend({t:'pick',i:best,c:JZ.cnt[best],ts:PM.ts});
 peelStarted++;peelOpen=true;PB.classList.add('show');document.body.classList.add('peeling');sizePeel();hint();keys.KeyW=keys.KeyA=keys.KeyS=keys.KeyD=false;}
function markDone(){if(PM&&PM.gen===JZ.gen){JZ.done|=1<<PM.idx;jzSend({t:'done',i:PM.idx});}}
function lostPick(){PM=null;peelOpen=false;peelStarted--;PB.classList.remove('show');document.body.classList.remove('peeling');popText('앗, 누가 먼저 집어갔어요!');}
function closePeel(){if(!PM)return;if(!PM.touched){if(PM.gen===JZ.gen&&JZ.cnt[PM.idx]%2===1){JZ.cnt[PM.idx]++;jzSend({t:'pick',i:PM.idx,c:JZ.cnt[PM.idx],ts:Date.now()});}peelStarted--;}else if(PM.phase!=='done'){markDone();popText('먹다 만 귤은 껍질 통으로…');}
 PM=null;peelOpen=false;PB.classList.remove('show');document.body.classList.remove('peeling');}
$('kioskBtn').onclick=()=>openKiosk(false);
$('peelBtn').onclick=()=>openPeel();
$('peelClose').onclick=()=>closePeel();
$('peelSkip').onclick=()=>{if(!PM||PM.phase!=='pith')return;PM.skipped=true;PM.pith.forEach(s=>{if(s.st==='on'){s.st='off';s.fade=1;s.dx=rnd(-40,40);s.dy=rnd(20,60);}});toSplit();};
function petalsLeft(){return PM.petals.filter(p=>p.st==='on'||p.st==='peel').length;}
function finishPetal(i){const pt=PM.petals[i];pt.st='fall';pt.ft=0;pt.fx=0;pt.fy=0;pt.vx=Math.cos(pt.am)*rnd(70,130);pt.vy=-rnd(40,110);pt.vr=rnd(-4,4);PM.firstOff=true;PM.drag=null;ripSnd(.18);
 if(!petalsLeft())setTimeout(()=>{if(!PM)return;PM.phase='pith';hint();},450);else hint();}
function toSplit(){if(!PM)return;PM.phase='split';hint();}
function checkPith(){if(PM.pith.every(s=>s.st!=='on')){if(!PM.skipped)floatText('🏅 귤락 장인!',PCX,60,true);setTimeout(toSplit,350);}}
function detach(s){const off=(s.half?1:-1)*PM.split*42;s.x=PCX+off+Math.cos(s.am)*PR*.55;s.y=PCY+Math.sin(s.am)*PR*.55;s.rot=0;tickSnd();}
const REACT=['새콤!','달다!','꿀맛!','상큼~','즙이 팡!','음~!'];
function eatSeg(s){s.st='eaten';PM.eaten++;eatSnd();juiceBurst(s.x||PCX,s.y||PCY);floatText(Math.random()<.08?'앗 씨!':REACT[(Math.random()*REACT.length)|0],s.x||PCX,(s.y||PCY)-20);
 if(PM.eaten===1&&peelStarted>=3)showNotice('배는 부른데 맛있다! 🤤',2600,'juice');
 if(PM.segs.every(q=>q.st==='eaten')){PM.phase='done';hint();peelDone++;markDone();floatText('🍊 귤 한 개 클리어!',PCX,PCY,true);setTimeout(()=>{if(PM&&PM.phase==='done')closePeel();},1300);}}
function pxy(e){const r=PC.getBoundingClientRect();return [(e.clientX-r.left)/r.width*PS,(e.clientY-r.top)/r.height*PS];}
function segHit(x,y){const M=PM;for(let i=M.segs.length-1;i>=0;i--){const s=M.segs[i];if(s.st==='loose'&&Math.hypot(x-s.x,y-s.y)<30)return i;}
 for(let i=0;i<M.segs.length;i++){const s=M.segs[i];if(s.st!=='att')continue;const off=(s.half?1:-1)*M.split*42,dx=x-(PCX+off),dy=y-PCY;if(Math.hypot(dx,dy)<PR&&angIn(Math.atan2(dy,dx),s.a0,s.a1))return i;}return -1;}
PC.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!PM)return;try{PC.setPointerCapture(e.pointerId);}catch(_){}kbdPeel=false;const [x,y]=pxy(e),M=PM,dx=x-PCX,dy=y-PCY,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
 if(M.phase==='peel'){if(r>PR+34)return;const i=M.petals.findIndex(p=>(p.st==='on'||p.st==='peel')&&angIn(a,p.a0,p.a1));if(i<0)return;const pt=M.petals[i];
  if(!M.firstOff&&pt.p===0&&r>PR*.4){floatText('꼭지(가운데)부터!',PCX,PCY-PR-12);return;}
  pt.st='peel';M.touched=true;M.drag={type:'petal',i,lr:Math.max(r,PR*pt.p),px:x,py:y,snd:0};}
 else if(M.phase==='pith'){let best=-1,bd=18;M.pith.forEach((s,i)=>{if(s.st!=='on')return;s.pts.forEach(p=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=i;}});});if(best>=0)M.drag={type:'pith',i:best,sx:x,sy:y,done:false};}
 else if(M.phase==='split'){M.drag={type:'split',sx:x};}
 else if(M.phase==='segs'){const i=segHit(x,y);if(i<0)return;const s=M.segs[i];let cx=s.x,cy=s.y;if(s.st==='att'){const off=(s.half?1:-1)*M.split*42;cx=PCX+off+Math.cos(s.am)*PR*.55;cy=PCY+Math.sin(s.am)*PR*.55;}M.drag={type:'seg',i,sx:x,sy:y,ox:cx-x,oy:cy-y,moved:false};}});
PC.addEventListener('pointermove',e=>{if(!PM||!PM.drag)return;e.preventDefault();const [x,y]=pxy(e),M=PM,d=M.drag;
 if(d.type==='petal'){const pt=M.petals[d.i];const r=Math.hypot(x-PCX,y-PCY);let inc=0;if(!M.firstOff){if(r>d.lr){inc=(r-d.lr)/PR*1.25;d.lr=r;}}else{inc=Math.hypot(x-d.px,y-d.py)/(PR*1.3);d.px=x;d.py=y;}
  if(inc>0){pt.p=Math.min(1,pt.p+inc);d.snd-=inc;if(d.snd<0){d.snd=.06;ripSnd(.09);if(Math.random()<.4)juiceBurst(PCX+Math.cos(pt.am)*PR*pt.p,PCY+Math.sin(pt.am)*PR*pt.p,3);}if(pt.p>=1)finishPetal(d.i);}}
 else if(d.type==='pith'){const s=M.pith[d.i];if(d.done)return;s.pull=[(x-d.sx)*.6,(y-d.sy)*.6];if(Math.hypot(x-d.sx,y-d.sy)>46){s.hp--;tickSnd();d.done=true;if(s.hp<=0){s.st='off';s.fade=1;s.dx=(x-d.sx);s.dy=(y-d.sy);M.drag=null;checkPith();}else{s.w*=.7;s.pull=[0,0];}}}
 else if(d.type==='split'){M.split=Math.max(M.split,Math.min(1,Math.abs(x-d.sx)/90));if(M.split>=1){M.phase='segs';M.drag=null;squishSnd();juiceBurst(PCX,PCY,18);hint();}}
 else if(d.type==='seg'){const s=M.segs[d.i];if(!d.moved&&Math.hypot(x-d.sx,y-d.sy)>12){d.moved=true;if(s.st==='att')detach(s);s.st='held';}if(d.moved){s.x=x+d.ox;s.y=y+d.oy;}}});
function peelUp(e){if(!PM||!PM.drag)return;const M=PM,d=M.drag;M.drag=null;
 if(d.type==='pith'){const s=M.pith[d.i];if(s)s.pull=[0,0];}
 if(d.type==='seg'){const s=M.segs[d.i];if(d.moved){if(s.y<74)eatSeg(s);else s.st='loose';}else if(s.st==='loose')eatSeg(s);else floatText('당겨서 떼어요',PCX,PCY-PR-12);}}
PC.addEventListener('pointerup',peelUp);PC.addEventListener('pointercancel',peelUp);
function selList(){const M=PM;if(M.phase==='peel')return M.petals.map((p,i)=>(p.st==='on'||p.st==='peel')?i:-1).filter(i=>i>=0);if(M.phase==='pith')return M.pith.map((s,i)=>s.st==='on'?i:-1).filter(i=>i>=0);if(M.phase==='segs')return M.segs.map((s,i)=>(s.st==='att'||s.st==='loose')?i:-1).filter(i=>i>=0);return [];}
function peelKey(e){if(!PM)return;const M=PM,k=e.code;if(['Space','ArrowLeft','ArrowRight','Enter','Escape','ArrowUp','ArrowDown'].includes(k))e.preventDefault();kbdPeel=true;
 if(k==='Escape'){closePeel();return;}
 const L=selList();if(k==='ArrowRight'||k==='ArrowLeft'){if(!L.length)return;const at=L.indexOf(M.sel);M.sel=L[((at<0?0:at+(k==='ArrowRight'?1:-1))+L.length)%L.length];return;}
 if(!L.includes(M.sel)&&L.length)M.sel=L[0];
 if(k==='Space'){M.touched=true;
  if(M.phase==='peel'){const pt=M.petals[M.sel];if(!pt)return;pt.st='peel';pt.p=Math.min(1,pt.p+.14);ripSnd(.1);if(pt.p>=1)finishPetal(M.sel);}
  else if(M.phase==='pith'){const s=M.pith[M.sel];if(!s)return;s.hp--;tickSnd();if(s.hp<=0){s.st='off';s.fade=1;s.dx=rnd(-40,40);s.dy=rnd(20,60);checkPith();}else s.w*=.7;}
  else if(M.phase==='split'){M.split=Math.min(1,M.split+.25);if(M.split>=1){M.phase='segs';squishSnd();juiceBurst(PCX,PCY,18);hint();}}
  else if(M.phase==='segs'){const s=M.segs[M.sel];if(!s)return;if(s.st==='att'){detach(s);s.st='loose';const n=M.segs.filter(q=>q.st==='loose').length;s.x=40+((n-1)%7)*46;s.y=PS-34;s.rot=rnd(-.5,.5);}else eatSeg(s);}}
 if(k==='Enter'&&M.phase==='segs'){const s=M.segs[M.sel];if(!s)return;if(s.st==='att')detach(s);eatSeg(s);}}
function wedgePath(cx,cy,a0,a1,r){PX.beginPath();PX.moveTo(cx+Math.cos((a0+a1)/2)*r*.06,cy+Math.sin((a0+a1)/2)*r*.06);PX.arc(cx,cy,r,a0+.025,a1-.025);PX.closePath();}
function drawWedge(cx,cy,a0,a1,r,hl){wedgePath(cx,cy,a0,a1,r);const g=PX.createRadialGradient(cx,cy,r*.05,cx,cy,r);g.addColorStop(0,'#ffe08a');g.addColorStop(.6,'#ffb43a');g.addColorStop(1,'#ff9418');PX.fillStyle=g;PX.fill();
 PX.strokeStyle=hl?'#fff06a':'rgba(255,244,222,.9)';PX.lineWidth=hl?4:2;PX.stroke();
 PX.strokeStyle='rgba(255,236,170,.55)';PX.lineWidth=1;for(let k=1;k<4;k++){const aa=a0+(a1-a0)*k/4;PX.beginPath();PX.moveTo(cx+Math.cos(aa)*r*.28,cy+Math.sin(aa)*r*.28);PX.lineTo(cx+Math.cos(aa)*r*.9,cy+Math.sin(aa)*r*.9);PX.stroke();}}
function drawPetal(pt,hl){const rin=PR*pt.p;
 PX.beginPath();PX.arc(PCX,PCY,PR+2,pt.a0,pt.a1);PX.arc(PCX,PCY,Math.max(rin,.01),pt.a1,pt.a0,true);PX.closePath();
 const g=PX.createRadialGradient(PCX-32,PCY-38,8,PCX,PCY,PR+4);g.addColorStop(0,'#ffbf5a');g.addColorStop(1,'#ec7410');PX.fillStyle=g;PX.fill();PX.strokeStyle=hl?'#fff06a':'rgba(170,70,8,.35)';PX.lineWidth=hl?3:1;PX.stroke();
 PX.fillStyle='rgba(190,85,10,.38)';pt.dots.forEach(([a,r])=>{if(r>rin+2){PX.beginPath();PX.arc(PCX+Math.cos(a)*r,PCY+Math.sin(a)*r,1.4,0,TAU);PX.fill();}});
 if(pt.p>0){const fo=PR+rin*.55;PX.beginPath();PX.arc(PCX,PCY,fo,pt.a0+.03,pt.a1-.03);PX.arc(PCX,PCY,PR+2,pt.a1-.03,pt.a0+.03,true);PX.closePath();PX.fillStyle='#fff1dc';PX.fill();PX.strokeStyle='rgba(236,130,30,.9)';PX.lineWidth=2;PX.stroke();
  PX.strokeStyle='rgba(255,255,255,.7)';PX.lineWidth=1.5;PX.beginPath();PX.arc(PCX,PCY,Math.max(rin,.01),pt.a0,pt.a1);PX.stroke();}}
function drawPith(s,hl){if(s.st==='off'&&s.fade<=0)return;const n=s.pts.length-1;PX.beginPath();s.pts.forEach((p,k)=>{const f=k/n;const x=p[0]+s.pull[0]*f+(s.st==='off'?s.dx*(1-s.fade):0),y=p[1]+s.pull[1]*f+(s.st==='off'?s.dy*(1-s.fade):0);k?PX.lineTo(x,y):PX.moveTo(x,y);});
 PX.globalAlpha=s.st==='off'?Math.max(0,s.fade):1;PX.strokeStyle=hl?'#fff06a':'rgba(255,252,240,.95)';PX.lineWidth=s.w;PX.lineCap='round';PX.lineJoin='round';PX.stroke();PX.globalAlpha=1;}
function drawPeel(){if(!PM)return;const M=PM;PX.clearRect(0,0,PS,PS);
 {const pg=PX.createRadialGradient(PCX,PCY+8,PR*.6,PCX,PCY+8,PR+44);pg.addColorStop(0,'#fbfaf6');pg.addColorStop(.85,'#ecebe4');pg.addColorStop(1,'#cfcdc4');PX.fillStyle=pg;PX.beginPath();PX.ellipse(PCX,PCY+10,PR+44,PR+36,0,0,TAU);PX.fill();PX.strokeStyle='rgba(120,150,190,.55)';PX.lineWidth=3;PX.beginPath();PX.ellipse(PCX,PCY+10,PR+34,PR+26,0,0,TAU);PX.stroke();}
 PX.fillStyle='rgba(0,0,0,.18)';PX.beginPath();PX.ellipse(PCX,PCY+PR+8,PR*.9,10,0,0,TAU);PX.fill();
 const sel=kbdPeel?M.sel:-1;
 M.segs.forEach((s,i)=>{if(s.st!=='att')return;const off=(s.half?1:-1)*M.split*42;drawWedge(PCX+off,PCY,s.a0,s.a1,PR*.97,M.phase==='segs'&&sel===i);});
 if(M.phase==='peel'||M.phase==='pith'||M.phase==='split')M.pith.forEach((s,i)=>drawPith(s,M.phase==='pith'&&sel===i&&s.st==='on'));
 if(M.phase==='peel'){M.petals.forEach((pt,i)=>{if(pt.st==='on'||pt.st==='peel')drawPetal(pt,sel===i);});
  if(!M.firstOff&&M.petals.every(p=>p.p===0)){PX.fillStyle='#6f8f34';PX.beginPath();PX.arc(PCX,PCY,6,0,TAU);PX.fill();PX.fillStyle='#4a6a20';PX.beginPath();PX.arc(PCX,PCY,2.5,0,TAU);PX.fill();}}
 M.petals.forEach(pt=>{if(pt.st!=='fall')return;PX.save();PX.globalAlpha=Math.max(0,1-pt.ft/1.1);PX.translate(PCX+Math.cos(pt.am)*PR*.62+pt.fx,PCY+Math.sin(pt.am)*PR*.62+pt.fy);PX.rotate(pt.am+pt.fr);
  PX.fillStyle='#ef7d16';PX.beginPath();PX.ellipse(0,0,40,22,0,0,TAU);PX.fill();PX.fillStyle='#fff1dc';PX.beginPath();PX.ellipse(4,-3,30,14,0,0,TAU);PX.fill();PX.restore();});
 M.segs.forEach((s,i)=>{if(s.st!=='loose'&&s.st!=='held')return;PX.save();PX.translate(s.x,s.y);PX.rotate(s.rot);drawWedge(-Math.cos(s.am)*PR*.55,-Math.sin(s.am)*PR*.55,s.a0,s.a1,PR*.97,sel===i&&s.st==='loose');PX.restore();});
 if(M.drag&&M.drag.type==='seg'&&M.segs[M.drag.i].st==='held'){PX.fillStyle='rgba(255,255,255,.14)';PX.fillRect(0,0,PS,70);PX.fillStyle='#fff';PX.font='bold 16px sans-serif';PX.textAlign='center';PX.fillText('👄 여기로 가져오면 냠',PS/2,42);}
 M.juice.forEach(j=>{PX.globalAlpha=Math.max(0,1-j.t/.7);PX.fillStyle='#ffb02a';PX.beginPath();PX.arc(j.x,j.y,2.6,0,TAU);PX.fill();});PX.globalAlpha=1;
 M.floats.forEach(f=>{PX.globalAlpha=Math.max(0,1-f.t/1.4);PX.font=`bold ${f.big?26:18}px "HsGlidingSerif", serif`;PX.textAlign='center';PX.lineWidth=4;PX.strokeStyle='rgba(60,25,0,.7)';PX.strokeText(f.txt,f.x,f.y-f.t*30);PX.fillStyle=f.big?'#ffd95a':'#fff';PX.fillText(f.txt,f.x,f.y-f.t*30);});PX.globalAlpha=1;}
function peelTick(dt){if(!PM)return;const M=PM;
 M.petals.forEach(pt=>{if(pt.st!=='fall')return;pt.ft+=dt;pt.fx+=pt.vx*dt;pt.vy+=420*dt;pt.fy+=pt.vy*dt;pt.fr+=pt.vr*dt;if(pt.ft>1.1)pt.st='off';});
 M.pith.forEach(s=>{if(s.st==='off'&&s.fade>0)s.fade-=dt*2;});
 for(let i=M.juice.length-1;i>=0;i--){const j=M.juice[i];j.t+=dt;j.x+=j.vx*dt;j.vy+=380*dt;j.y+=j.vy*dt;if(j.t>.7)M.juice.splice(i,1);}
 for(let i=M.floats.length-1;i>=0;i--){const f=M.floats[i];f.t+=dt;if(f.t>1.4)M.floats.splice(i,1);}
 drawPeel();}
addEventListener('resize',()=>{if(peelOpen)sizePeel();});
