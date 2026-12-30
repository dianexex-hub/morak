// ================= time / sky =================
const KF=[[0,'#0a0f2c','#1b2244'],[5.6,'#0a0f2c','#1b2244'],[6.6,'#2b3a6e','#e99a6c'],[7.6,'#5b8fd2','#cfe1f0'],[12,'#4785d8','#bcd7ef'],[16.2,'#5585c6','#e6caa2'],[17.2,'#3a3f7c','#ff8a4c'],[17.9,'#1d2452','#8c4e6c'],[18.8,'#0a0f2c','#1b2244'],[24,'#0a0f2c','#1b2244']].map(k=>[k[0],new THREE.Color(k[1]),new THREE.Color(k[2])]);
const modes=[['live','실시간'],['sunset','노을',17.25],['night','밤',22],['day','낮',13]];let modeI=0;
function kstHour(){const d=new Date(Date.now()+9*3600e3);return d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600;}
function hourNow(){return modeI===0?kstHour():modes[modeI][2];}
const sunA=new THREE.Vector3(1,0,.5).normalize(),sunB=new THREE.Vector3(-.5,0,-1).normalize();
let dayF=1,nightF=0;
function updateSky(h){
 let i=0;while(i<KF.length-2&&h>=KF[i+1][0])i++;const a=KF[i],b=KF[i+1],f=(h-a[0])/(b[0]-a[0]);
 skyU.top.value.copy(a[1]).lerp(b[1],f);skyU.hor.value.copy(a[2]).lerp(b[2],f);
 const frac=(h-7.2)/10.1;const el=Math.sin(Math.PI*Math.max(-.12,Math.min(1.12,frac)))*.62;
 const hz=sunA.clone().lerp(sunB,Math.max(0,Math.min(1,frac))).normalize();
 const dir=hz.multiplyScalar(Math.cos(el)).add(new THREE.Vector3(0,Math.sin(el),0)).normalize();
 skyU.sunDir.value.copy(dir);
 dayF=THREE.MathUtils.smoothstep(el,-.08,.25);nightF=1-THREE.MathUtils.smoothstep(el,-.16,.03);skyU.night.value=nightF;
 skyU.sunCol.value.setRGB(1,.55+.4*THREE.MathUtils.smoothstep(el,0,.4),.3+.6*THREE.MathUtils.smoothstep(el,0,.5));
 scene.fog.color.copy(skyU.hor.value).lerp(skyU.top.value,.25);
 if(nightF>.5){sun.position.copy(skyU.moonDir.value).multiplyScalar(50);sun.color.setRGB(.6,.7,1);sun.intensity=.22*nightF;}
 else{sun.position.copy(dir).multiplyScalar(50);sun.color.copy(skyU.sunCol.value);sun.intensity=.84*dayF;}
 hemi.color.copy(skyU.top.value).lerp(new THREE.Color(1,1,1),.4);hemi.intensity=.28+.4*dayF;
 const ln=.25+1.6*nightF+.4*(1-dayF);lanterns.forEach(l=>l.intensity=ln);
 lampMat.color.setRGB(1,.75,.42).multiplyScalar(.6+.5*(1-dayF));
 shared.lite.value=.3+.7*dayF;
 skyc.value.copy(skyU.hor.value).lerp(skyU.top.value,.5);
}

// ================= player & controls =================
const pos=new THREE.Vector3(-5.2,0,36.4);let level=0,faceYaw=-Math.PI/2,camYaw=Math.PI/2,camPitch=.3,camDist=4.4,camDistNow=4.4,lying=null,sink=0;
const keys={};
addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;if(typeof peelOpen!=='undefined'&&peelOpen){peelKey(e);return;}keys[e.code]=true;});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;}); // 창을 벗어나면 누르던 키를 놓은 것으로
const joy={id:null,ox:0,oy:0,x:0,y:0},look={id:null,lx:0,ly:0};
const joyEl=$('joy'),knob=$('knob');
canvas.addEventListener('pointerdown',e=>{
 $('menu').classList.remove('show');if(document.activeElement===$('chatIn'))$('chatIn').blur();
 if(e.pointerType==='touch'&&e.clientX<innerWidth*.45&&joy.id===null){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;joyEl.style.display='block';joyEl.style.left=e.clientX+'px';joyEl.style.top=e.clientY+'px';knob.style.transform='';}
 else if(look.id===null){look.id=e.pointerId;look.lx=e.clientX;look.ly=e.clientY;}
 else if(e.pointerType==='touch'&&pinch.id===null){pinch.id=e.pointerId;pinch.x=e.clientX;pinch.y=e.clientY;pinch.d=Math.hypot(e.clientX-look.lx,e.clientY-look.ly);}
 try{canvas.setPointerCapture(e.pointerId);}catch(_){}
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerId===joy.id){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const l=Math.hypot(dx,dy);if(l>50){dx*=50/l;dy*=50/l;}joy.x=dx/50;joy.y=dy/50;knob.style.transform=`translate(${dx}px,${dy}px)`;}
 else if(pinch.id!==null&&(e.pointerId===look.id||e.pointerId===pinch.id)){if(e.pointerId===pinch.id){pinch.x=e.clientX;pinch.y=e.clientY;}else{look.lx=e.clientX;look.ly=e.clientY;}const d=Math.hypot(pinch.x-look.lx,pinch.y-look.ly);zoomBy((pinch.d-d)*.02);pinch.d=d;}
 else if(e.pointerId===look.id){const s=e.pointerType==='touch'?.007:.004;camYaw-=(e.clientX-look.lx)*s;camPitch+=(e.clientY-look.ly)*s;camPitch=Math.max(pitchMin(),Math.min(1.3,camPitch));look.lx=e.clientX;look.ly=e.clientY;}
});
const endP=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;joyEl.style.display='none';}if(e.pointerId===pinch.id)pinch.id=null;if(e.pointerId===look.id){look.id=null;pinch.id=null;}};
canvas.addEventListener('pointerup',endP);canvas.addEventListener('pointercancel',endP);
const onTrain=()=>!!(TRAIN.ride||MC.on);
function zoomBy(d){if(onTrain())TRAIN.zoom=Math.max(.8,Math.min(16,TRAIN.zoom+d*(TRAIN.zoom>4?1.8:1)));else camDist=Math.max(2,Math.min(9,camDist+d));}
canvas.addEventListener('wheel',e=>{zoomBy(e.deltaY*(e.deltaMode===1?.13:.004));e.preventDefault();},{passive:false});
const pinch={id:null,x:0,y:0,d:0}; // 휴대폰: 오른쪽에서 두 손가락 벌리기·오므리기
// stairs: down to B1 (along z) and up to the 626호 landing (along x)
const STAIRS=[
 {in:(x,z)=>x>SX0&&x<SX1&&z>SZ0&&z<SZ1,y:(x,z)=>-4*(z-SZ0)/(SZ1-SZ0),mid:-2,lo:-1,hi:0,canEnter:(p,lv)=>(lv===0&&p.z<=SZ0+.05)||(lv===-1&&p.z>=SZ1-.05),clamp:(x,z)=>[Math.max(SX0+.3,Math.min(SX1-.3,x)),z]},
 {in:(x,z)=>x>GS.x0&&x<GS.x1&&z>GS.z0&&z<GS.z1,y:(x,z)=>UH*(z-GS.z0)/(GS.z1-GS.z0),mid:UH/2,lo:0,hi:1,canEnter:(p,lv)=>(lv===0&&p.z<=GS.z0+.05)||(lv===1&&p.z>=GS.z1-.05),clamp:(x,z)=>[Math.max(GS.x0+.3,Math.min(GS.x1-.3,x)),z]}, // 가운데 대계단(2026-12-09)
];
const stairAt=(x,z)=>STAIRS.find(s=>s.in(x,z))||null;
const inBldg=(x,z)=>x>BX0+T&&x<BX1-T&&z>BZ0+T&&z<BZ1-T;
const lvHit=(b)=>Array.isArray(b.lv)?b.lv.includes(level):b.lv===level;
function collide(nx,nz){
 const R=.3;
 [nx,nz]=pushPeople(nx,nz);[nx,nz]=trainBlock(nx,nz);   // 사람끼리 충돌(crowd.js) — 벽보다 먼저 밀고, 벽 충돌이 마지막에 바로잡음
 for(const b of boxes){if(!lvHit(b))continue;
  if(nx>b.x0-R&&nx<b.x1+R&&nz>b.z0-R&&nz<b.z1+R){const pl=nx-(b.x0-R),pr=(b.x1+R)-nx,pt=nz-(b.z0-R),pb=(b.z1+R)-nz;const m=Math.min(pl,pr,pt,pb);if(m===pl)nx=b.x0-R;else if(m===pr)nx=b.x1+R;else if(m===pt)nz=b.z0-R;else nz=b.z1+R;}}
 for(const c of circles){if(c.lv!==level)continue;const dx=nx-c.x,dz=nz-c.z,d=Math.hypot(dx,dz);if(d<c.r+R&&d>0){const k=(c.r+R)/d;nx=c.x+dx*k;nz=c.z+dz*k;}}
 return [nx,nz];
}

