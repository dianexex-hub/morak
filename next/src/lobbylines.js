// ===== 🚇 로비 노선도 줄 (2026-12-30, 다이앤: 지하철 노선 바닥 안내선) =====
// 보라=탈의실(서쪽 문→유리 복도) · 주황=식당(우걱우걱) · 빨강=찜질방(지하 계단). 허브 원판 + 바닥 선(화살표) + 천장 노선도 표지.
const LL={hub:[-6,44.5],cols:{p:'#7b4fb8',o:'#e8862a',r:'#d23a3a'},y:.03,ms:[]};
LL.routes={p:[[-6,44.5],[-8.4,44.5],[-8.4,47.6],[-9.6,47.6],[-9.6,49.5],[-22.5,49.5],[-22.5,30.8],[-23.9,30.8]],o:[[-6,44.5],[-3.5,44.5],[-3.5,51.7]],r:[[-6,44.5],[-6,32.3],[9.4,32.3]]};
function llArrowTex(col){return canvasTex(128,32,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=5;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(w*.38,h*.2);g.lineTo(w*.62,h*.5);g.lineTo(w*.38,h*.8);g.stroke();});}
function llSeg(x0,z0,x1,z1,key){const L=Math.hypot(x1-x0,z1-z0),t=llArrowTex(LL.cols[key]);t.wrapS=THREE.RepeatWrapping;t.repeat.set(L/.9,1);
 const m=lam(0xffffff,{map:t,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const o=new THREE.Mesh(new THREE.PlaneGeometry(L,.26),m);o.rotation.x=-Math.PI/2;const g=new THREE.Group();g.add(o);g.position.set((x0+x1)/2,LL.y+({p:0,o:.001,r:.002})[key],(z0+z1)/2);g.rotation.y=Math.atan2(-(z1-z0),x1-x0);scene.add(g);}
function llDot(x,z,key,r){const m=new THREE.Mesh(new THREE.CircleGeometry(r,20),lam(parseInt(LL.cols[key].slice(1),16),{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.rotation.x=-Math.PI/2;m.position.set(x,LL.y+.004,z);scene.add(m);}
for(const k of ['p','o','r']){const R=LL.routes[k];for(let i=0;i<R.length-1;i++)llSeg(R[i][0],R[i][1],R[i+1][0],R[i+1][1],k);for(let i=1;i<R.length;i++)llDot(R[i][0],R[i][1],k,i===R.length-1?.3:.15);}
// 허브 원판: 세 색 고리 + 가운데 「노선도」
{const hubT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1d2a4e';g.beginPath();g.arc(w/2,h/2,250,0,7);g.fill();[['p',226],['o',206],['r',186]].forEach(([k,r])=>{g.strokeStyle=LL.cols[k];g.lineWidth=14;g.beginPath();g.arc(w/2,h/2,r,0,7);g.stroke();});
  g.fillStyle='#f3e6cf';g.textAlign='center';g.textBaseline='middle';g.font='700 70px SUIT, sans-serif';g.fillText('노곤',w/2,h*.42);g.font='700 34px SUIT, sans-serif';g.fillStyle='#c9b08a';g.fillText('N O G O N',w/2,h*.58);});
 const hub=new THREE.Mesh(new THREE.CircleGeometry(.95,32),lam(0xffffff,{map:hubT,transparent:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));hub.rotation.set(-Math.PI/2,0,Math.PI);hub.position.set(LL.hub[0],LL.y+.006,LL.hub[1]);scene.add(hub);}
// 천장 노선도 표지(1층 천장 3.7에서 짧은 줄 두 개)
{const W=768,H=300,t=canvasTex(W,H,(g)=>{g.fillStyle='#1d2a4e';g.fillRect(0,0,W,H);g.strokeStyle='#c9b08a';g.lineWidth=6;g.strokeRect(8,8,W-16,H-16);g.fillStyle='#f3e6cf';g.font='700 40px SUIT, sans-serif';g.textAlign='left';g.textBaseline='middle';
  [['p','탈의실 · 유리 복도'],['o','노곤 우걱우걱 · 식당'],['r','찜질방 B1 · 지하']].forEach(([k,s],i)=>{const y=70+i*80;g.strokeStyle=LL.cols[k];g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(50,y);g.lineTo(180,y);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(180,y,13,0,7);g.fill();g.strokeStyle=LL.cols[k];g.lineWidth=7;g.stroke();g.fillStyle='#f3e6cf';g.fillText(s,215,y+2);});});
 const grp=new THREE.Group();const dk=lam(0x3a2a1c);for(const dx of [-1.1,1.1]){const rod=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.95,4),dk);rod.position.set(dx,3.7-.475,0);grp.add(rod);}
 const b=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.02),lam(0xffffff,{map:t,side:THREE.DoubleSide}));b.position.y=2.75-.1;grp.add(b);grp.position.set(LL.hub[0],0,LL.hub[1]);grp.rotation.y=Math.PI;scene.add(grp);}
