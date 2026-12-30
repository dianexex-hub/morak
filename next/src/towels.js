// ===== 🧺 수건 산더미 (2026-12-22 다시 만듦, 다이앤) =====
// 개그: 로비에서 「한 장만 더」 졸랐는데 탈의실에 들어서면 수건이 산처럼 쌓여 있음. 지름길 게이트로 가는 길 바로 옆이라 꼭 보임.
// 모양 둘(세 겹으로 접은 수건·돌돌 만 수건)을 InstancedMesh로 → 수건이 몇 장이든 그리기 4번.
{const C=CAMPUS.pile,Y=cFY;
 const terry=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'rgba(120,110,95,.16)':'rgba(255,255,255,.7)';g.fillRect(Math.random()*w,Math.random()*h,2,1);}});
 const swirl=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(110,96,80,.75)';g.lineWidth=4;g.beginPath();for(let a=0;a<28;a+=.1){const r=a*2.15;g[a?'lineTo':'moveTo'](64+Math.cos(a)*r,64+Math.sin(a)*r);}g.stroke();});
 // 접은 수건: 겹 세 장 + 접힌 쪽을 감싸는 둥근 모서리. 폭 .46(x) 높이 .11 깊이 .34(z)
 const slab=(w,h,d,r)=>{const s=new THREE.Shape(),a=d/2-r,b=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.absarc(a,-b,r,-Math.PI/2,0);s.lineTo(d/2,b);s.absarc(a,b,r,0,Math.PI/2);s.lineTo(-a,h/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.lineTo(-d/2,-b);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);
  const g=new THREE.ExtrudeGeometry(s,{depth:w-.02,bevelEnabled:true,bevelThickness:.01,bevelSize:.006,bevelSegments:1,curveSegments:3});g.translate(0,0,-(w-.02)/2);g.rotateY(Math.PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*3);return g;};
 terry.wrapS=terry.wrapT=THREE.RepeatWrapping;
 const layers=[0,1,2].map(i=>{const g=slab(.46-i*.004,.033,.34-(i===1?.02:0),.015);g.translate(0,.018+i*.036,0);return g;});
 const lip=new THREE.CylinderGeometry(.054,.054,.45,10,1,false,0,Math.PI);lip.rotateZ(Math.PI/2);lip.rotateX(Math.PI/2);lip.scale(1,1,.5);lip.translate(0,.054,.163);
 const foldG=geoJoin([...layers,lip]);
 const rollG=new THREE.CylinderGeometry(.085,.085,.42,14,1,true),capG=geoJoin([1,-1].map(k=>{const c=new THREE.CircleGeometry(.085,14);if(k<0)c.rotateX(Math.PI);c.rotateX(-Math.PI/2);c.translate(0,k*.21,0);return c;}));
 const COL=[0xffffff,0xfbf6ea,0xffffff,0xf4ead6,0xd9ebe2,0xf6d9d6,0xffffff],pick=()=>new THREE.Color(COL[Math.random()*COL.length|0]);
 const F=[],R=[],D=new THREE.Object3D(),put=(L,x,y,z,rx,ry,rz)=>{D.position.set(C.x+x,Y+y,C.z+z);D.rotation.set(rx||0,ry||0,rz||0,'YXZ');D.updateMatrix();L.push(D.matrix.clone());};
 // 반듯한 탑 다섯: 높을수록 비틀비틀 기욺
 for(const [x,z,n,ry,lean] of [[-.55,-.42,19,.05,.012],[.02,-.5,15,-.06,-.01],[.58,-.4,22,.1,-.016],[-.32,-.02,11,.02,.008],[.34,0,13,-.08,.014]]){let ox=0;for(let k=0;k<n;k++){ox+=lean*(k/n)*1.7;put(F,x+ox+rnd(-.012,.012),.14+k*.108,z+rnd(-.012,.012),0,ry+rnd(-.05,.05),-lean*k*.45);}}
 // 앞쪽 돌돌 만 수건 피라미드
 for(let r=0;r<4;r++)for(let k=0;k<6-r;k++)put(R,-.45+k*.18+r*.09,.225+r*.152,.42,Math.PI/2,rnd(-.04,.04),0);
 // 흘러내린 수건 비탈 + 바닥에 떨어진 것
 for(let i=0;i<34;i++){const a=rnd(-.5,3.6),q=Math.sqrt(Math.random()),d=.75+q*.75;put(F,Math.cos(a)*d*1.05,Math.max(.0,.42*(1-q)*rnd(.4,1)),Math.sin(a)*d*.8+.1,rnd(-.25,.25)*(1-q),rnd(0,6.28),rnd(-.3,.3)*(1-q));}
 for(let i=0;i<6;i++){const a=rnd(0,3.1);put(R,Math.cos(a)*rnd(1.2,1.55),.085,.2+Math.sin(a)*rnd(.8,1.1),Math.PI/2,rnd(0,3),0);}
 const inst=(g,m,L,cols)=>{const im=new THREE.InstancedMesh(g,m,L.length);L.forEach((M,i)=>{im.setMatrixAt(i,M);im.setColorAt(i,cols[i]);});im.userData.dyn=1;im.frustumCulled=false;scene.add(im);};
 const fc=F.map(pick),rc=R.map(pick);const tm=lam(0xffffff,{map:terry});tm.defines={GRAIN_WEAVE:''};inst(foldG,tm,F,fc);inst(rollG,tm,R,rc);inst(capG,lam(0xffffff,{map:swirl}),R,rc);
 // 받침 평상 + 팻말
 cBox(1.95,.1,1.35,cWood,C.x,Y+.08,C.z);for(const x of [-.85,.85])cBox(.1,.06,1.3,cDark,C.x+x,Y+.03,C.z);
 cBox(.05,1.2,.05,cDark,C.x+1.12,Y+.6,C.z-.45);
 const s=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.42),lam(0xffffff,{side:THREE.DoubleSide,map:canvasTex(500,210,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.strokeStyle='#c0392b';g.lineWidth=10;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#c0392b';g.textAlign='center';g.font='bold 74px sans-serif';g.fillText('수건 무제한',w/2,96);g.fillStyle='#5a4030';g.font='32px sans-serif';g.fillText('※ 프런트엔 비밀이에요',w/2,158);})}));
 s.position.set(C.x+1.12,Y+1.35,C.z-.42);s.rotation.y=.6;scene.add(s);
 boxes.push({x0:C.x-1,x1:C.x+1,z0:C.z-.7,z1:C.z+.65,lv:0});}
