// ================= 옥상 꾸미기 (v4.0: 66×56m, 엘리베이터는 가운데 (0,44)에서 북쪽으로 나옴) =================
function rbox(x0,x1,y0,y1,z0,z1,m,col,blk){const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);ROOF.g.add(o);if(col)boxes.push({x0,x1,z0,z1,lv:2});if(blk)blockers.push(o);return o;}
function rmesh(geo,m,x,y,z,p){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(p||ROOF.g).add(o);return o;}
function rflat(w,d,m,x,z,y){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y||.01,z);ROOF.g.add(o);return o;}
const rcirc=(x,z,r)=>circles.push({x,z,r,lv:2});
function frSign(x,z,face,lines,bg,fg){const W=640,H=400;
 const tex=canvasTex(W,H,(g)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=12;g.strokeRect(14,14,W-28,H-28);g.lineWidth=3;g.strokeRect(30,30,W-60,H-60);g.fillStyle=fg;g.font='italic bold 52px serif';g.textAlign='center';g.fillText(lines[0],W/2,104);
  g.fillStyle=bg==='#14213d'?'#e9d9a8':'#2e2a24';g.font='30px serif';lines.slice(1).forEach((l,i)=>g.fillText(l,W/2,180+i*56));});
 const s=new THREE.Group();const post=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,1.25,8),lam(0x1e2224));post.position.y=.62;s.add(post);
 const b=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.94),lam(0xffffff,{map:tex,side:THREE.DoubleSide}));b.position.y=1.55;s.add(b);
 const fr=new THREE.Mesh(new THREE.BoxGeometry(1.58,1.02,.03),lam(0x1e2224));fr.position.set(0,1.55,-.02);s.add(fr);
 s.position.set(x,0,z);s.rotation.y=Math.atan2(face[0]-x,face[1]-z);ROOF.g.add(s);rcirc(x,z,.3);}
const limeTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e7dfcf';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=128)for(let x=0;x<w;x+=128){const v=225+Math.random()*14|0;g.fillStyle=`rgb(${v},${v-6},${v-18})`;g.fillRect(x+2,y+2,124,124);}for(let i=0;i<900;i++){g.fillStyle=`rgba(120,100,70,${Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}},[16,14]);
rflat(RX1-RX0,RZ1-RZ0,lam(0xffffff,{map:limeTex}),0,(RZ0+RZ1)/2,0);
const gravelTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#d9ccb0';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=170+Math.random()*70|0;g.fillStyle=`rgb(${v},${v-10|0},${v-30|0})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}},[6,6]);
const gravelM=lam(0xffffff,{map:gravelTex}),lawnM=lam(0x5f8a3e),hedgeM=lam(0x2f5a2a,{flatShading:true}),marbleM=lam(0xf4f1ea),slateM=lam(0x3b4250),ironM=lam(0x1e2224);
// 남쪽 정원: 자수 화단 4개 + 가운데 둥근 분수 광장(둘레로 지나갈 수 있음)
rflat(60,2.4,gravelM,0,36.2,.015);rflat(16,10.5,gravelM,0,36.2,.016);rflat(12,6.5,gravelM,0,47.2,.016);
const BEDS=[[-28,-8.5,31.6,35],[8.5,28,31.6,35],[-28,-8.5,37.4,40.8],[8.5,28,37.4,40.8]];
const topi=new THREE.InstancedMesh(new THREE.ConeGeometry(.42,1.5,8),hedgeM,16);topi.userData.dyn=1;let ti=0;
BEDS.forEach(([x0,x1,z0,z1])=>{rflat(x1-x0,z1-z0,lawnM,(x0+x1)/2,(z0+z1)/2,.02);
 rbox(x0,x1,0,.35,z0,z0+.3,hedgeM,1);rbox(x0,x1,0,.35,z1-.3,z1,hedgeM,1);rbox(x0,x0+.3,0,.35,z0,z1,hedgeM,1);rbox(x1-.3,x1,0,.35,z0,z1,hedgeM,1);
 const cx=(x0+x1)/2,cz=(z0+z1)/2;for(const s of [-1,0,1]){const d=rbox(-1.3,1.3,0,.3,-.12,.12,hedgeM);d.position.set(cx+s*6,.15,cz);d.rotation.y=Math.PI/4;const e=d.clone();e.rotation.y=-Math.PI/4;ROOF.g.add(e);
  const ring=rmesh(new THREE.TorusGeometry(.65,.13,6,20),hedgeM,cx+s*6,.14,cz);ring.rotation.x=Math.PI/2;}
 for(const [x,z] of [[x0+.5,z0+.5],[x1-.5,z0+.5],[x0+.5,z1-.5],[x1-.5,z1-.5]]){dm.position.set(x,RY+.75,z);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();topi.setMatrixAt(ti++,dm.matrix);}});
scene.add(topi);ROOF.inst=[topi];
const sprays=[];
function addSpray(x,y,z,n,h,r,par){const P=new Float32Array(n*3),D=[];for(let i=0;i<n;i++){D.push({ph:Math.random(),a:Math.random()*6.283,v:rnd(.7,1)});}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:.12,map:dotTex,transparent:true,depthWrite:false,color:0xeaf6ff,opacity:.85}));(par||ROOF.g).add(pts);sprays.push({pts,P,D,x,y,z,h,r});return pts;}
{const x=0,z=36.2;rmesh(new THREE.CylinderGeometry(2.1,2.2,.45,32),marbleM,x,.22,z);const w=rmesh(new THREE.CircleGeometry(1.9,32),waterMat(0x2a6f8a,0x8fd0e0,0),x,.46,z);w.rotation.x=-Math.PI/2;
 rmesh(new THREE.CylinderGeometry(.18,.28,1.1,12),marbleM,x,.95,z);rmesh(new THREE.CylinderGeometry(.6,.2,.2,20),marbleM,x,1.5,z);addSpray(x,1.6,z,50,1.4,.55);rcirc(x,z,2.25);}
for(const s of [-1,1]){const g=new THREE.Group();g.position.set(s*4.5,0,49.2);ROOF.g.add(g);rmesh(new THREE.BoxGeometry(.9,1.1,.9),marbleM,0,.55,0,g);
 rmesh(new THREE.CylinderGeometry(.22,.4,1.3,12),marbleM,0,1.75,0,g);rmesh(new THREE.SphereGeometry(.2,12,10),marbleM,0,2.55,0,g);const arm=rmesh(new THREE.CylinderGeometry(.06,.06,.8,8),marbleM,s*-.3,2.1,.1,g);arm.rotation.z=s*.9;
 rmesh(new THREE.SphereGeometry(.16,10,8),marbleM,s*-.62,2.45,.12,g);rcirc(s*4.5,49.2,.65);}
for(const [x,z] of [[-7.5,31.2],[7.5,31.2],[-7.5,41.3],[7.5,41.3],[-19,50],[19,50],[-19,68.5],[19,68.5],[-13,72],[13,72],[-13,83],[13,83]]){rmesh(new THREE.CylinderGeometry(.06,.09,3,8),ironM,x,1.5,z);rmesh(new THREE.SphereGeometry(.22,12,10),lampMat,x,3.15,z);rmesh(new THREE.ConeGeometry(.26,.2,8),ironM,x,3.42,z);rcirc(x,z,.2);}
const benchM=lam(0x2f5a3c);function bench(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;ROOF.g.add(g);rmesh(new THREE.BoxGeometry(1.6,.06,.5),benchM,0,.45,0,g);rmesh(new THREE.BoxGeometry(1.6,.5,.05),benchM,0,.75,-.24,g);for(const k of [-1,1])rmesh(new THREE.BoxGeometry(.06,.45,.45),ironM,k*.7,.22,0,g);rcirc(x,z,.75);}
bench(-30,36.2,Math.PI/2);bench(30,36.2,-Math.PI/2);bench(-12,77,Math.PI/2);bench(12,77,-Math.PI/2);bench(-5,83.6,0);bench(5,83.6,0);
frSign(9.6,36.2,[0,36.2],['Jardin à la française','Merci de ne pas marcher','sur les parterres'],'#f7f3ea','#2f5a2a');

// ---- 🛁 Les Thermes de Nogon (28×14): 수영 레인 · 수압 안마 · 폭포 · 분수 ----
const THERM={name:'Les Thermes de Nogon',temp:'38℃',type:'rect',x:0,z:59,w:28,d:14,desc:'Eau de source chaude',deep:0x1d6a8a,shallow:0x9fe0ee,lv:2,fr:true};
pools.push(THERM);const TX0=THERM.x-THERM.w/2,TX1=THERM.x+THERM.w/2,TZ0=THERM.z-THERM.d/2,TZ1=THERM.z+THERM.d/2;
rflat(36,19,lam(0xf0ebe0),0,59.3,.012);
{const w=rmesh(new THREE.PlaneGeometry(THERM.w,THERM.d),waterMat(THERM.deep,THERM.shallow,1),THERM.x,.05,THERM.z);w.rotation.x=-Math.PI/2;}
rbox(TX0-.45,TX1+.45,0,.18,TZ0-.45,TZ0,marbleM);rbox(TX0-.45,TX1+.45,0,.18,TZ1,TZ1+.45,marbleM);rbox(TX0-.45,TX0,0,.18,TZ0,TZ1,marbleM);rbox(TX1,TX1+.45,0,.18,TZ0,TZ1,marbleM);
const LANES={z0:TZ0,z1:TZ0+4.8};
{const red=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),lam(0xd8302a),300),wht=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),lam(0xf6f6f2),300);red.userData.dyn=wht.userData.dyn=1;let a=0,b=0;
 for(const z of [TZ0+1.2,TZ0+2.4,TZ0+3.6,TZ0+4.8])for(let i=0;i<112;i++){const x=TX0+.1+i*.25;dm.position.set(x,RY+.08,z);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();if(((i/4)|0)%2)red.setMatrixAt(a++,dm.matrix);else wht.setMatrixAt(b++,dm.matrix);}
 red.count=a;wht.count=b;scene.add(red,wht);ROOF.inst.push(red,wht);
 [0,1,2,3].forEach(i=>{const z=TZ0+.6+i*1.2;const t=lam(0xffffff,{map:canvasTex(64,64,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,64,64);c.fillStyle='#1f4a8a';c.font='bold 46px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),32,34);})});
  rbox(TX0-.95,TX0-.45,0,.6,z-.25,z+.25,marbleM);const f=rmesh(new THREE.PlaneGeometry(.4,.4),t,TX0-.44,.38,z);f.rotation.y=Math.PI/2;});}
frSign(TX0-2.4,TZ0+2.4,[TX0-12,TZ0+2.4],['Couloirs de nage','Nagez dans votre couloir','Pas de plongeon, merci'],'#f7f3ea','#1f4a8a');
const HYDRO={x0:TX1-4.6,x1:TX1-.3,z0:TZ1-6.2,z1:TZ1-.4};
const HB=220,hbP=new Float32Array(HB*3);{for(let i=0;i<HB;i++){hbP[i*3]=rnd(HYDRO.x0,HYDRO.x1);hbP[i*3+1]=.07;hbP[i*3+2]=rnd(HYDRO.z0,HYDRO.z1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(hbP,3));HYDRO.geo=g;ROOF.g.add(new THREE.Points(g,new THREE.PointsMaterial({size:.09,map:dotTex,transparent:true,depthWrite:false,color:0xffffff,opacity:.9})));
 for(let k=0;k<7;k++){const n=rmesh(new THREE.CylinderGeometry(.08,.08,.06,10),lam(0xe8ecef,{emissive:0x333333}),TX1-.02,.16,HYDRO.z0+.4+k*.8);n.rotation.z=Math.PI/2;}}
frSign(TX1+2.4,TZ1-3.2,[TX1+12,TZ1-3.2],['Hydromassage','Jets pour le dos et les épaules','Détente garantie'],'#f7f3ea','#1f4a8a');
// 폭포 (북쪽 고전풍 벽)
const FALL={x0:-3,x1:3,z:TZ1};
{const wz=TZ1+.45;rbox(-5.6,5.6,0,4.5,wz,wz+1,lam(0xd8cfbd),1,1);rbox(-5.9,5.9,4.5,4.8,wz-.1,wz+1.1,marbleM);
 for(const x of [-5.2,-2,2,5.2])rbox(x-.25,x+.25,0,4.5,wz-.15,wz+.05,marbleM);
 rmesh(new THREE.TorusGeometry(1.4,.12,6,24,Math.PI),marbleM,0,3.1,wz-.1);
 for(const x of [-4.4,4.4]){rmesh(new THREE.CylinderGeometry(.22,.3,.5,12),marbleM,x,5.05,wz+.5);rmesh(new THREE.SphereGeometry(.3,12,10),marbleM,x,5.45,wz+.5);}
 rmesh(new THREE.PlaneGeometry(6.2,3.9),wfMat,0,2.0,wz-.18);
 const mist=[];for(let i=0;i<12;i++)mist.push({s:mkSprite(),life:Math.random(),x:rnd(-2.8,2.8)});ROOF.mist=mist;ROOF.mistZ=wz-.6;}
// 분수 (탕 안 서쪽)
{const x=TX0+6,z=THERM.z+2.5;rmesh(new THREE.CylinderGeometry(.42,.55,1.0,16),marbleM,x,.5,z);rmesh(new THREE.CylinderGeometry(1.1,.35,.28,24),marbleM,x,1.1,z);
 rmesh(new THREE.CylinderGeometry(.16,.22,.6,12),marbleM,x,1.5,z);rmesh(new THREE.CylinderGeometry(.5,.16,.16,16),marbleM,x,1.86,z);rmesh(new THREE.SphereGeometry(.12,10,8),marbleM,x,2.02,z);
 const sheet=new THREE.Mesh(new THREE.CylinderGeometry(1.08,1.12,1.0,24,1,true),wfMat);sheet.position.set(x,.62,z);ROOF.g.add(sheet);
 addSpray(x,2.05,z,60,1.2,.9);rcirc(x,z,.75);}
frSign(7,TZ0-1.6,[7,44],['Les Thermes de Nogon','Eau de source chaude · 38℃','Couloirs · Hydromassage · Cascade','Fontaine · Bonne baignade !'],'#f7f3ea','#8a6a2a');
for(const [x,z] of [[-16.5,54],[16.5,54],[-16.5,62],[16.5,62],[-9,68.6],[9,68.6]]){rbox(x-.45,x+.45,0,.9,z-.45,z+.45,lam(0xf4f4f0));for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])rbox(x+a*.45-.05,x+a*.45+.05,0,1.0,z+b*.45-.05,z+b*.45+.05,lam(0x2f5a3c));
 rmesh(new THREE.CylinderGeometry(.07,.1,1.1,8),lam(0x5a4030),x,1.45,z);rmesh(new THREE.SphereGeometry(.75,12,10),lam(0x356a2c),x,2.35,z);
 for(let k=0;k<7;k++){const a=Math.random()*6.28,b=rnd(.3,1.3);rmesh(new THREE.SphereGeometry(.09,6,5),lam(0xff9a1a,{emissive:0x301400}),x+Math.cos(a)*Math.sin(b)*.74,2.35+Math.cos(b)*.7,z+Math.sin(a)*Math.sin(b)*.74);}rcirc(x,z,.65);}
// 북쪽: 잔디 + 거울 연못(Miroir d’eau) + 원뿔 토피어리 줄
rflat(62,14,lawnM,0,78.5,.02);
{const w=rmesh(new THREE.PlaneGeometry(18,5.5),waterMat(0x2a3a4a,0x7a9ab0,1),0,.06,77.5);w.rotation.x=-Math.PI/2;rbox(-9.3,9.3,0,.25,74.45,74.75,marbleM,1);rbox(-9.3,9.3,0,.25,80.25,80.55,marbleM,1);rbox(-9.3,-9,0,.25,74.75,80.25,marbleM,1);rbox(9,9.3,0,.25,74.75,80.25,marbleM,1);
 boxes.push({x0:-9.3,x1:9.3,z0:74.45,z1:80.55,lv:2});}
frSign(0,72.6,[0,66],['Miroir d’eau','Bassin décoratif','Baignade interdite'],'#f7f3ea','#2f5a2a');
{const cones=new THREE.InstancedMesh(new THREE.ConeGeometry(.5,1.9,8),hedgeM,21);cones.userData.dyn=1;for(let i=0;i<21;i++){dm.position.set(-30+i*3,RY+.95,84.8);dm.rotation.set(0,0,0);dm.updateMatrix();cones.setMatrixAt(i,dm.matrix);rcirc(-30+i*3,84.8,.5);}scene.add(cones);ROOF.inst.push(cones);}
// 난간 + 둘레 충돌
{const pts=[];for(let x=RX0;x<=RX1;x+=.45){pts.push([x,RZ0+.15]);pts.push([x,RZ1-.15]);}for(let z=RZ0+.45;z<RZ1;z+=.45){pts.push([RX0+.15,z]);pts.push([RX1-.15,z]);}
 const bal=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.13,.9,8),marbleM,pts.length);bal.userData.dyn=1;pts.forEach((p,i)=>{dm.position.set(p[0],RY+.45,p[1]);dm.rotation.set(0,0,0);dm.updateMatrix();bal.setMatrixAt(i,dm.matrix);});scene.add(bal);ROOF.inst.push(bal);
 rbox(RX0,RX1,.9,1.05,RZ0,RZ0+.3,marbleM,1);rbox(RX0,RX1,.9,1.05,RZ1-.3,RZ1,marbleM,1);rbox(RX0,RX0+.3,.9,1.05,RZ0,RZ1,marbleM,1);rbox(RX1-.3,RX1,.9,1.05,RZ0,RZ1,marbleM,1);}
// 엘리베이터 펜트하우스 망사르드 지붕
{const r=rmesh(new THREE.CylinderGeometry(.9,1.85,1.1,4,1),slateM,0,3.75,42.85);r.rotation.y=Math.PI/4;r.scale.set(1,1,.82);rbox(-.95,.95,4.3,4.42,42.15,43.55,lam(0x2a2f38));}

// ---- 🍅 La Serre ----
const SERRE={x0:-31.5,x1:-21.5,z0:46,z1:60,h:2.8,door:[52.2,53.8]};
const PLANTS=[];
{const {x0,x1,z0,z1,h}=SERRE,[d0,d1]=SERRE.door,cx=(x0+x1)/2,wf=lam(0xf6f6f2),glass=new THREE.MeshLambertMaterial({color:0xd8f2f0,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false});
 rflat(x1-x0,z1-z0,lam(0xb5653a),cx,(z0+z1)/2,.02);
 const gp=(w,hh,x,y,z,ry)=>{const o=rmesh(new THREE.PlaneGeometry(w,hh),glass,x,y,z);o.rotation.y=ry||0;return o;};
 gp(z1-z0,h,x0,h/2,(z0+z1)/2,Math.PI/2);gp(x1-x0,h,cx,h/2,z0);gp(x1-x0,h,cx,h/2,z1);gp(d0-z0,h,x1,h/2,(z0+d0)/2,Math.PI/2);gp(z1-d1,h,x1,h/2,(d1+z1)/2,Math.PI/2);gp(d1-d0,h-2.2,x1,2.2+(h-2.2)/2,(d0+d1)/2,Math.PI/2);
 const R=(x1-x0)/2,roof=new THREE.Mesh(new THREE.CylinderGeometry(R,R,z1-z0,20,1,true,Math.PI/2,Math.PI),glass);roof.rotation.x=Math.PI/2;roof.scale.set(1,1,.5);roof.position.set(cx,h,(z0+z1)/2);ROOF.g.add(roof);
 for(const z of [z0,z1]){const sh=new THREE.Mesh(new THREE.CircleGeometry(R,20,0,Math.PI),glass);sh.scale.set(1,.5,1);sh.position.set(cx,h,z);ROOF.g.add(sh);}
 for(let z=z0;z<=z1+.01;z+=1.4){for(const x of [x0,x1]){if(x===x1&&z>d0-.1&&z<d1+.1)continue;rbox(x-.05,x+.05,0,h,z-.05,z+.05,wf);}const a=rmesh(new THREE.TorusGeometry(R,.05,4,20,Math.PI),wf,cx,h,z);a.scale.set(1,.5,1);}
 rbox(cx-.05,cx+.05,h+R*.5-.04,h+R*.5+.06,z0,z1,wf);for(const x of [x0,x1])rbox(x-.06,x+.06,h-.06,h+.04,z0,z1,wf);rbox(x1-.06,x1+.06,2.2,2.3,d0,d1,wf);
 boxes.push({x0:x0-.1,x1:x0+.1,z0,z1,lv:2},{x0,x1,z0:z0-.1,z1:z0+.1,lv:2},{x0,x1,z0:z1-.1,z1:z1+.1,lv:2},{x0:x1-.1,x1:x1+.1,z0,z1:d0,lv:2},{x0:x1-.1,x1:x1+.1,z0:d1,z1,lv:2});
 const leafG=new THREE.SphereGeometry(.28,8,6),tomG=new THREE.SphereGeometry(.075,8,6);
 const leaves=new THREE.InstancedMesh(leafG,lam(0x3f7a2e,{flatShading:true}),110),toms=new THREE.InstancedMesh(tomG,lam(0xe02a1a,{emissive:0x300404}),200),green=new THREE.InstancedMesh(tomG,lam(0x8fbf3a),90),stakes=new THREE.InstancedMesh(new THREE.CylinderGeometry(.015,.015,1.7,5),lam(0x9a7a4a),36);
 [leaves,toms,green,stakes].forEach(m=>{m.userData.dyn=1;});let li=0,tiI=0,gi=0,si=0;
 for(const rx of [-29.8,-26.5,-23.2]){rbox(rx-.45,rx+.45,0,.45,47,59,lam(0x7a4a2a),1);
  for(let k=0;k<10;k++){const z=47.6+k*1.2;PLANTS.push({x:rx,z});dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.position.set(rx,RY+1.3,z);dm.updateMatrix();if(si<36)stakes.setMatrixAt(si++,dm.matrix);
   for(let j=0;j<3;j++){if(li>=110)break;dm.position.set(rx+rnd(-.15,.15),RY+.85+j*.4,z+rnd(-.15,.15));dm.scale.setScalar(rnd(.8,1.15));dm.updateMatrix();leaves.setMatrixAt(li++,dm.matrix);}
   dm.scale.set(1,1,1);for(let j=0;j<6;j++){const a=Math.random()*6.28;dm.position.set(rx+Math.cos(a)*.3,RY+rnd(.75,1.75),z+Math.sin(a)*.3);dm.updateMatrix();if(Math.random()<.7&&tiI<200)toms.setMatrixAt(tiI++,dm.matrix);else if(gi<90)green.setMatrixAt(gi++,dm.matrix);}}}
 leaves.count=li;toms.count=tiI;green.count=gi;stakes.count=si;scene.add(leaves,toms,green,stakes);ROOF.inst.push(leaves,toms,green,stakes);
 frSign(x1+1.2,d1+1.6,[x1+8,d1+1.6],['La Serre','Tomates du toit','Merci de ne pas cueillir'],'#f7f3ea','#a8321e');}

// ---- 🌌 Belvédère des étoiles ----
const DECK={x0:21.5,x1:31.5,z0:46,z1:56};const LOUNGERS=[];
{const wd=lam(0x9a6a40);rbox(DECK.x0,DECK.x1,0,.12,DECK.z0,DECK.z1,wd);
 for(let x=DECK.x0+.15;x<DECK.x1;x+=.35)rbox(x-.01,x+.01,.12,.125,DECK.z0,DECK.z1,lam(0x6a4426));
 for(const x of [24,26.2,28.4]){const z=50.5,g=new THREE.Group();g.position.set(x,.12,z);ROOF.g.add(g);
  rmesh(new THREE.BoxGeometry(.72,.1,2.0),lam(0xf4f4f0),0,.3,0,g);rmesh(new THREE.BoxGeometry(.66,.08,1.95),lam(0x2a5a8a),0,.39,0,g);
  rmesh(new THREE.BoxGeometry(.5,.12,.3),lam(0xf4f4f0),0,.49,-.78,g);
  for(const k of [-1,1])for(const zz of [-.85,.85])rmesh(new THREE.BoxGeometry(.05,.25,.05),ironM,k*.3,.12,zz,g);
  LOUNGERS.push({x,z});rcirc(x,z,.5);}
 const tg=new THREE.Group();tg.position.set(30.4,.12,54.8);ROOF.g.add(tg);for(let k=0;k<3;k++){const l=rmesh(new THREE.CylinderGeometry(.02,.02,1.3,5),ironM,Math.cos(k*2.09)*.25,.6,Math.sin(k*2.09)*.25,tg);l.rotation.set(Math.sin(k*2.09)*.2,0,-Math.cos(k*2.09)*.2);}
 const tube=rmesh(new THREE.CylinderGeometry(.07,.1,1.1,12),lam(0xb08a3a),0,1.35,0,tg);tube.rotation.set(-.9,0,0);rcirc(30.4,54.8,.4);
 frSign(DECK.x0-1,DECK.z0-1,[14,44],['Belvédère des étoiles','Allongez-vous sur un transat','et faites un vœu'],'#14213d','#e9d9a8');}
const LOUNGE_MATS=LOUNGERS.map(L=>({x:L.x,z:L.z+.4,roof:true,dy:.47}));
const STAR={line:null,t:-1,next:12,a:null,b:null,wishUntil:0};
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));STAR.line=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false}));STAR.line.frustumCulled=false;ROOF.g.add(STAR.line);ROOF.skip.add(STAR.line);}

// ---- 🐱🐶 고양이 Minou · 개 Baguette (옥상에만) ----
function buildPet(kind){const g=new THREE.Group();ROOF.g.add(g);ROOF.skip.add(g);const cat=kind==='cat';
 const fur=lam(cat?0xe8913a:0xf6f3ee),dark=lam(cat?0xb8641e:0x2a2420);const body=new THREE.Group();g.add(body);
 const tor=rmesh(new THREE.SphereGeometry(.22,12,10),fur,0,.32,0,body);tor.scale.set(cat?.75:.85,.75,1.45);
 const head=new THREE.Group();head.position.set(0,cat?.5:.52,cat?.3:.34);body.add(head);rmesh(new THREE.SphereGeometry(cat?.15:.17,12,10),fur,0,0,0,head);
 if(cat){for(const k of [-1,1]){const e=rmesh(new THREE.ConeGeometry(.06,.12,4),fur,k*.08,.14,-.01,head);e.rotation.z=-k*.2;}for(let k=0;k<3;k++)rmesh(new THREE.BoxGeometry(.02,.04,.16),dark,(k-1)*.05,.1,-.06,head).rotation.x=.3;}
 else{for(const k of [-1,1]){const e=rmesh(new THREE.SphereGeometry(.07,8,6),fur,k*.13,.05,-.02,head);e.scale.set(.6,1.3,.8);}rmesh(new THREE.SphereGeometry(.08,10,8),fur,0,-.04,.14,head);rmesh(new THREE.SphereGeometry(.03,8,6),dark,0,-.01,.22,head);
  const col=rmesh(new THREE.TorusGeometry(.13,.025,6,16),lam(0x2a5ad8),0,-.12,.0,head);col.rotation.x=Math.PI/2;}
 for(const k of [-1,1])rmesh(new THREE.SphereGeometry(.025,6,5),lam(0x111111),k*.06,.03,cat?.13:.15,head);
 const legs=[];for(const [x,z] of [[-.09,.18],[.09,.18],[-.09,-.18],[.09,-.18]]){const p=new THREE.Group();p.position.set(x,.24,z);body.add(p);rmesh(new THREE.CylinderGeometry(.035,.03,.24,6),fur,0,-.12,0,p);legs.push(p);}
 const tail=new THREE.Group();tail.position.set(0,.36,-.3);body.add(tail);const tm=rmesh(new THREE.CylinderGeometry(.025,.035,cat?.42:.22,6),cat?dark:fur,0,(cat?.42:.22)/2,0,tail);tail.rotation.x=cat?-.4:-.9;
 return {g,body,head,legs,tail,cat,ph:Math.random()*6,pet:0,last:0};}
const PETS={cat:buildPet('cat'),dog:buildPet('dog')};
PETS.dog.P=mkPath([[-17.6,50.4],[17.6,50.4],[17.6,69.6],[-17.6,69.6]]);PETS.cat.P=mkPath([[10.2,36.2],[28.6,36.2],[28.6,41.6],[10.2,41.6]]);

// ---- 🎻 옥상 음악: 우아한 프랑스풍 왈츠 (직접 지은 곡, 아코디언 느낌 합성) ----
const MUS={g:null,on:false,beat:0,next:0,bpm:138};
const MEL=[[69,1],[74,1],[77,1],[76,1.5],[74,.5],[73,1],[69,2],[67,1],[65,1],[64,1],[62,1],[67,1],[70,1],[74,1],[72,1.5],[70,.5],[69,1],[68,1],[71,1],[74,1],[73,2],[69,1],
 [69,1],[74,1],[77,1],[78,1.5],[76,.5],[72,1],[70,2],[74,1],[79,1],[77,1],[74,1],[77,1],[76,1],[74,1],[73,1],[76,1],[79,1],[77,1.5],[76,.5],[73,1],[74,3]];
const CHD=['Dm','Dm','A7','Dm','Gm','Dm','E7','A7','Dm','D7','Gm','Gm','Dm','A7','Dm','Dm'];
const CHN={Dm:[38,57,62,65],A7:[33,55,61,64],Gm:[43,58,62,67],E7:[40,56,59,62],D7:[38,57,60,66]};
const MEV=(()=>{let b=0;return MEL.map(([m,d])=>{const e={b,m,d};b+=d;return e;});})();const MLEN=48;
const mf=m=>440*Math.pow(2,(m-69)/12);
function accNote(m,t,dur,vol){const f=mf(m),out=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=.7;out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(vol,t+.04);out.gain.setValueAtTime(vol*.85,t+Math.max(.05,dur-.08));out.gain.linearRampToValueAtTime(0,t+dur+.06);
 [[1,'sawtooth',.5],[1.0045,'sawtooth',.5],[.5,'square',.18]].forEach(([r,ty,a])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=f*r;g.gain.value=a;o.connect(g);g.connect(lp);o.start(t);o.stop(t+dur+.1);});
 const v=AC.createOscillator(),vg=AC.createGain();v.frequency.value=5.2;vg.gain.value=f*.004;v.connect(vg);lp.connect(out);out.connect(MUS.g);v.start(t);v.stop(t+dur+.1);}
function softNote(m,t,dur,vol,type){const o=AC.createOscillator(),g=AC.createGain();o.type=type||'triangle';o.frequency.value=mf(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(MUS.g);o.start(t);o.stop(t+dur+.05);}
function musicOn(on){if(!AC)return;if(!MUS.g){MUS.g=AC.createGain();MUS.g.gain.value=0;MUS.g.connect(master);}MUS.on=on;MUS.g.gain.setTargetAtTime(on?.55:0,AC.currentTime,.6);if(on){MUS.next=AC.currentTime+.3;MUS.beat=0;}}
function musicTick(){if(!MUS.on||!AC||!soundOn)return;const spb=60/MUS.bpm;const ahead=AC.currentTime+.5;
 while(MUS.next<ahead){const b=MUS.beat%MLEN,t=MUS.next,bar=(b/3)|0,inBar=b%3,ch=CHN[CHD[bar]];
  if(inBar===0)softNote(ch[0],t,spb*1.4,.16,'triangle');else{for(let k=1;k<4;k++)softNote(ch[k]-12,t,spb*.7,.035,'sine');}
  MEV.forEach(e=>{if(e.b>=b&&e.b<b+1){const tt=t+(e.b-b)*spb;accNote(e.m,tt,e.d*spb*.95,.045);}});
  if(inBar===0&&bar%2===0)softNote(ch[1]+12,t+spb*.5,spb*1.5,.025,'sine');
  MUS.beat++;MUS.next+=spb;}}

// ---- 옥상 들어가기 / 나오기 ----
function enterRoof(){if(ROOF.on)return;ROOF.on=true;ROOF.g.visible=true;ROOF.inst.forEach(m=>m.visible=true);roofLight.intensity=1.1;ROOF.hidden=[];
 const keep=new Set([sky,ground,pines,snow,me.g,ROOF.g,SB.mesh,...ROOF.inst]);NET.peers.forEach(p=>keep.add(p.a.g));
 scene.children.forEach(o=>{if(keep.has(o)||o===window.mtGrp||o.isLight||o.isSprite)return;const m=o.material;if(m&&(m===grassMat||m===mtMat||m===window.mtRidge))return;if(o.visible){o.visible=false;ROOF.hidden.push(o);}});
 if(!ROOF.merged){ROOF.merged=true;mergeUnder(ROOF.g,ROOF.skip);}
 frChrome(true);musicOn(true);}
function leaveRoof(){if(!ROOF.on)return;ROOF.on=false;ROOF.g.visible=false;ROOF.inst.forEach(m=>m.visible=false);roofLight.intensity=0;ROOF.hidden.forEach(o=>o.visible=true);ROOF.hidden=[];snow.position.y=0;netUI();frChrome(false);musicOn(false);}
ROOF.inst.forEach(m=>m.visible=false);

// ---- 옥상 화면 글씨는 모두 불어 ----
const FRS={saved:null};
function frChrome(on){const ids=['chatBtn','helpBtn','chatX','ver'];
 if(on){FRS.saved={help:$('help').innerHTML,chatHead:$('chatHead').firstElementChild.textContent,ph:$('chatIn').placeholder,send:$('chatForm').querySelector('button').textContent,ah:$('ahBtn').textContent,txt:ids.map(i=>$(i).textContent)};
  $('help').innerHTML='<b>Toit-terrasse de Nogon · 23ᵉ étage</b><br>· Déplacement : ZQSD / WASD ou flèches, glisser pour tourner la vue<br>· Les Thermes : couloirs de nage, hydromassage, cascade et fontaine<br>· La Serre : tomates du toit · Belvédère : allongez-vous et faites un vœu<br>· Minou le chat et Baguette le chien se promènent : caressez-les !<br>· Pour redescendre : l’ascenseur au sud';
  $('chatHead').firstElementChild.textContent='💬 Discussion';document.querySelectorAll('#chatLog .sys').forEach(e=>{e.dataset.kr=e.textContent;e.textContent='Écrivez ce que vous voulez dire';});$('chatIn').placeholder='Votre message';$('chatForm').querySelector('button').textContent='Envoyer';$('chatBtn').textContent='💬 Discussion';$('helpBtn').textContent='? Aide';$('chatX').textContent='Réduire ▾';$('ver').textContent=`Nogon v${VERSION}`;frTick();}
 else if(FRS.saved){const s=FRS.saved;$('help').innerHTML=s.help;$('chatHead').firstElementChild.textContent=s.chatHead;$('chatIn').placeholder=s.ph;$('chatForm').querySelector('button').textContent=s.send;$('ahBtn').textContent=s.ah;document.querySelectorAll('#chatLog .sys').forEach(e=>{if(e.dataset.kr)e.textContent=e.dataset.kr;});ids.forEach((i,k)=>$(i).textContent=s.txt[k]);
  $('snowBtn').textContent=snowOn?'❄ 눈 켜짐':'❄ 눈 꺼짐';$('soundBtn').textContent=soundOn?'🔊 소리':'🔇 소리';updHeadBtn();netUI();FRS.saved=null;}}
function frTick(){const hh=kstHour(),hm=`${String(Math.floor(hh)).padStart(2,'0')}:${String(Math.floor((hh%1)*60)).padStart(2,'0')}`;
 $('timeBtn').textContent=modeI===0?`🕐 En direct ${hm}`:`🕐 ${['','Coucher de soleil','Nuit','Jour'][modeI]}`;
 $('snowBtn').textContent=snowOn?'❄ Neige : oui':'❄ Neige : non';$('soundBtn').textContent=soundOn?'🔊 Son':'🔇 Son';$('ahBtn').textContent='♨ Que c’est bon~ !';
 $('headBtn').textContent='Tête : '+(headI===0?(myLook.ht?'chapeau':'rien'):headI===1?'serviette':'mouton');
 $('lieBtn').textContent=lying?'🛏 Se lever':'🛏 S’allonger';
 const k=NET.peers.size;$('net').textContent=NET.mode==='on'?(k?`👥 ${k+1} personnes · bain n°${NET.n}`:`👤 Bain n°${NET.n} · en attente d’autres baigneurs`):NET.mode==='solo'?'👤 Mode solo (hors ligne)':'';
 if($('upd').classList.contains('show'))$('updTxt').textContent='♨️ Nouvelle version disponible ! Rechargez la page';}
