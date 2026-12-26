if(!window.THREE){document.getElementById('err').style.display='flex';return;}
const VERSION='6.1.1',BUILD_TIME='2026.12.23 16:06';
const $=id=>document.getElementById(id);
const coarse=matchMedia('(pointer:coarse)').matches;
$('hint').innerHTML=(coarse?'왼쪽 화면을 밀어 걷고, 오른쪽을 밀어 둘러보세요':'WASD로 걷고, 마우스를 끌어 둘러보세요')+'<br>로비에서 시작해요 · 탕은 서쪽 한옥 탈의실을 거쳐 가요';
document.querySelectorAll('.vtxt').forEach(e=>e.textContent=`노곤 v${VERSION}`);
$('ver').textContent=`노곤 v${VERSION}`;

// ================= renderer / scene =================
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,800);
scene.fog=new THREE.Fog(0x1b2244,30,220);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
const shared={t:{value:0},lite:{value:1}};
const circles=[];   // {x,z,r,lv}
const boxes=[];     // {x0,x1,z0,z1,lv}  lv: number or array
const blockers=[];  // camera blockers
const rnd=(a,b)=>a+Math.random()*(b-a);
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
function lam(c,o){return new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));}
function solid(x0,x1,y0,y1,z0,z1,mat,block,lv){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);scene.add(m);if(block)blockers.push(m);if(lv!==undefined)boxes.push({x0,x1,z0,z1,lv});return m;}
// ===== 안내판 글씨 (종류별 폰트) =====
// 역할: room 방이름(고운바탕) · info 안내문(고운돋움) · shop 식당·장터(주아) · bath 탕 팻말(송명) · dir 방향·층(도현) · fun 개그 칠판(하이멜로디) · label 작은 라벨(고운돋움)
const SIGNF={room:'GowunBatang',info:'GowunDodum',shop:'SgJua',bath:'SgSongmyung',dir:'SgDohyeon',fun:'SgHimelody',label:'GowunDodum',menu:'SgYeonsung'};
function signRole(t){
 if(/울랄라|스낵|장터|우걱|매점|퇴식|셀프 코너|남기지|진동벨/.test(t))return /남기지|셀프/.test(t)?'menu':'shop';
 if(/안내|규칙|주의|샤워 먼저/.test(t))return 'info';
 if(/℃|°|탕 |사우나|소금방|불가마/.test(t))return 'bath';
 if(/^[←→↑↓]|[←→↑↓]$|가는 길|층 |층·|정문 닫힘|역$|개찰|게이트/.test(t))return 'dir';
 if(/^[🧺🛏💺🕹🔕\s]*(탈의실|신발장|휴게실|온돌|찻방|수면실|조용히|오락기|안마의자)/.test(t)||/신발장|휴게실/.test(t))return 'room';
 return 'label';}
function canvasTexF(w,h,draw,fams){const t=canvasTex(w,h,draw);if(document.fonts)Promise.all(fams.map(f=>document.fonts.load(`40px "${f}"`,'가나다노곤0'))).then(()=>{draw(t.image.getContext('2d'),w,h);t.needsUpdate=true;}).catch(()=>{});return t;}
function signTex(txt,bg,fg,w=512,h=128,fs=70,role){role=role||signRole(txt);const fam=SIGNF[role]||'GowunDodum';
 const draw=g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);if(role==='room'||role==='info'||role==='shop'){g.strokeStyle=role==='info'?'#c0392b':'rgba(255,230,170,.55)';g.lineWidth=Math.max(3,h*.04);g.strokeRect(g.lineWidth*1.5,g.lineWidth*1.5,w-g.lineWidth*3,h-g.lineWidth*3);}
  g.fillStyle=fg;g.font=`${role==='dir'||role==='shop'?'bold ':''}${fs}px "${fam}","Noto Sans KR",sans-serif`;g.textAlign='center';g.textBaseline='middle';
  let f=fs;while(f>12&&g.measureText(txt).width>w*.94){f-=2;g.font=g.font.replace(/\d+px/,f+'px');}
  g.fillText(txt,w/2,h/2+4);};
 const t=canvasTex(w,h,draw);
 if(document.fonts)document.fonts.load(`${fs}px "${fam}"`,txt).then(()=>{draw(t.image.getContext('2d'));t.needsUpdate=true;}).catch(()=>{});
 return t;}
function plane(w,h,mat,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry||0;scene.add(m);return m;}
function signMat(txt,bg,fg,w,h,fs){return lam(0xffffff,{map:signTex(txt,bg,fg,w,h,fs)});}

// ================= sky =================
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color(1,.75,.5)},moonDir:{value:new THREE.Vector3(-.3,.6,-.7).normalize()},night:{value:0},t:shared.t,cl:{value:new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat)},clOn:{value:0}};
// 구름: Blender로 구운 윗반구 그림(assets/sky_clouds.jpg, next/tools/sky.py). R=짙기 G=윗면 빛 B=결. 밉맵 없이(이음매 줄 방지) 한 번만 읽음
skyU.cl.value.needsUpdate=true;
new THREE.TextureLoader().load('assets/sky_clouds.jpg?v='+VERSION,t=>{t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;skyU.cl.value=t;skyU.clOn.value=1;});
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,
vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform vec3 top,hor,sunCol,sunDir,moonDir;uniform float night,t,clOn;uniform sampler2D cl;varying vec3 vD;
float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453);}
void main(){vec3 d=normalize(vD);float h=d.y;
vec3 c=mix(hor,top,pow(clamp(h,0.,1.),.5));
if(h<0.)c=mix(hor,hor*.45,clamp(-h*5.,0.,1.));
float s=max(dot(d,normalize(sunDir)),0.);
c+=sunCol*(smoothstep(.9985,.9995,s)*2.+pow(s,10.)*.35)*(1.-night);
// 구름: 낮엔 흰색·하늘빛, 노을엔 해 쪽이 금빛·아랫면 분홍(지평선색을 따라감), 밤엔 달빛 아래 어두운 청회색. 해 반대쪽 아랫면은 그늘.
float ca=0.;
if(clOn>.5&&h>0.){vec3 ct=texture2D(cl,vec2(fract(atan(d.z,d.x)*.159155+.5+t*.0006),asin(clamp(h,0.,1.))*.63662)).rgb;
 ca=clamp(ct.r*(.8+.35*ct.b),0.,1.)*.8;
 vec3 lit=mix(vec3(1.),hor*1.2+.18,.5)*mix(1.,.2,night);
 vec3 shd=mix(hor*.8,top,.45)*mix(.85,.45,night);
 vec3 cc=mix(shd,lit,ct.g);
 cc+=sunCol*pow(s,4.)*.45*(1.-night)*(.4+.6*ct.g);
 cc+=vec3(.5,.55,.75)*pow(max(dot(d,moonDir),0.),8.)*.18*night;
 ca*=1.-.45*smoothstep(.0,.22,.22-h);
 c=mix(c,mix(cc,hor,.35*(1.-smoothstep(.0,.3,h))),ca);}
float m=max(dot(d,moonDir),0.);
float disc=smoothstep(.99895,.9991,m);vec3 mq=floor(d*900.);float mar=.82+.18*hash(floor(d*160.));
c=mix(c,vec3(1.,.98,.9)*mar*1.15,disc*night*(1.-ca*.85));c+=vec3(.75,.8,1.)*(pow(m,24.)*.22+pow(m,300.)*.35)*night*(1.-ca*.7);
float hz=night*smoothstep(.02,.25,h)*(1.-disc)*(1.-ca);
float mw=exp(-pow(dot(d,normalize(vec3(.55,.35,-.75)))*3.2,2.))*(.55+.45*hash(floor(d*60.)));c+=vec3(.22,.24,.32)*mw*hz*.55;
vec3 q1=floor(d*300.);float h1=hash(q1);float st=step(.9935,h1)*(.35+.65*fract(h1*917.))*(.7+.3*sin(t*(2.+fract(h1*53.)*3.)+h1*40.));
vec3 q2=floor(d*620.);float h2=hash(q2+7.);st+=step(.990-mw*.012,h2)*.32;
c+=vec3(.95,.97,1.)*st*hz;
gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);

// ================= lights =================
const hemi=new THREE.HemisphereLight(0xbfd4ff,0x3a3028,.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe0c0,.8);scene.add(sun);scene.add(sun.target);
const lanterns=[];
const lampMat=new THREE.MeshBasicMaterial({color:0xffc070});
const glowM=new THREE.MeshBasicMaterial({color:0xffd9a0});

// ================= ground (soft flagstones) =================
const groundTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#45423e';g.fillRect(0,0,w,h);
 const cell=64;for(let gy=-1;gy<=8;gy++)for(let gx=-1;gx<=8;gx++){const jx=rnd(-10,10),jy=rnd(-10,10),sw=rnd(44,62),sh=rnd(40,58),v=92+Math.random()*16|0;
  const x=gx*cell+(gy%2?cell/2:0)+jx,y=gy*cell+jy;g.fillStyle=`rgb(${v},${v-3},${v-7})`;g.beginPath();const r=12;
  if(g.roundRect)g.roundRect(x,y,sw,sh,r);else g.rect(x,y,sw,sh);g.fill();
  for(let k=0;k<10;k++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},0,${Math.random()*.035})`;g.beginPath();g.arc(x+Math.random()*sw,y+Math.random()*sh,rnd(2,7),0,7);g.fill();}}},[12,12*73/90]);
// 돌바닥: 2026-12-09 한옥 날개채·유리 복도 밑까지 넓힘(100×86m, x -50~50, z -52~34). 본채(x -24~24, z 28~) 자리는 칸을 빼서 지하 계단 구멍을 안 덮음
const GROUND_W=100,GROUND_D=86;
const ground=new THREE.Mesh((()=>{const g=new THREE.PlaneGeometry(GROUND_W,GROUND_D,50,43).toNonIndexed(),P=g.attributes.position,U=g.attributes.uv,keep=[];
 for(let t=0;t<P.count;t+=3){const cx=(P.getX(t)+P.getX(t+1)+P.getX(t+2))/3,cz=-9-(P.getY(t)+P.getY(t+1)+P.getY(t+2))/3;const qx=Math.floor(cx/2)*2+1,qz=Math.floor(cz/2)*2+1;if(!(Math.abs(qx)<24&&qz>28)&&((qx<38&&qz>-6)||(qx<-24&&qz>-37)))keep.push(t);}
 const pos=new Float32Array(keep.length*9),uv=new Float32Array(keep.length*6),nrm=new Float32Array(keep.length*9);
 keep.forEach((t,k)=>{for(let j=0;j<3;j++){pos.set([P.getX(t+j),P.getY(t+j),P.getZ(t+j)],(k*3+j)*3);uv.set([U.getX(t+j),U.getY(t+j)],(k*3+j)*2);nrm.set([0,0,1],(k*3+j)*3);}});
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(pos,3));o.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.setAttribute('normal',new THREE.BufferAttribute(nrm,3));return o;})(),lam(0xffffff,{map:groundTex}));
ground.rotation.x=-Math.PI/2;ground.position.set(0,0,-9);scene.add(ground);
const grassMat=lam(0x1d2a1f);
const BBX0=-24,BBX1=24,BBZ0=28,BBZ1=52; // basement extents
[[-700,700,-700,27.7],[-700,700,44,700],[-700,-12,27.7,44],[12,700,27.7,44]].forEach(r=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(r[1]-r[0],r[3]-r[2]),grassMat);m.rotation.x=-Math.PI/2;m.position.set((r[0]+r[1])/2,-.03,(r[2]+r[3])/2);scene.add(m);});
