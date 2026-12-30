// ===== 🚿 샤워장 (2026-12-22 다시 만듦, 다이앤) =====
// 실내탕(서쪽 작은 채) 뒷벽 x≈-43.7, 7자리. 자리마다 칸막이·테두리 거울·선반(샴푸 등)·온냉 수전·줄 달린 샤워기·편백 의자와 바가지.
// 의자에 앉으면 물이 나오고(소리·김), 일어나면 몸이 젖어 있음.
const SHW={z:[...Array(7)].map((_,k)=>-31.5+k*2.05),x:-43.72,w:[],t:0,on:-1};
{const X=SHW.x,Y=cFY,st=new THREE.MeshPhongMaterial({color:0xc4ccd2,specular:0xffffff,shininess:90}),stone=finMat('tile',0xb4c4bd),tile=finMat('tile',0xd3e2dd),hin=finMat('wood',0xd9b27a),dark=lam(0x2c3136);
 const Z0=SHW.z[0]-1.05,Z1=SHW.z[6]+1.05,mid=(Z0+Z1)/2,L=Z1-Z0;
 const cyl=(r,h,m,x,y,z,rx,rz)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),m);o.position.set(x,y,z);o.rotation.set(rx||0,0,rz||0);scene.add(o);return o;};
 cBox(.06,2.35,L,tile,X-.02,Y+1.175,mid);                                   // 타일 벽
 cBox(.10,.06,L,hin,X+.03,Y+2.38,mid);                                      // 위 편백 띠
 cBox(.34,.52,L,stone,X+.17,Y+.26,mid);cBox(.38,.05,L,lam(0xe8e2d6),X+.18,Y+.545,mid); // 아래 돌 턱(수전·물건 올리는 곳)
 cBox(.16,.02,L,dark,-42.35,Y+.022,mid);for(let z=Z0+.1;z<Z1;z+=.2)cBox(.14,.012,.03,st,-42.35,Y+.036,z); // 배수로
 const mirT=canvasTex(128,160,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#c3d3d8');q.addColorStop(.45,'#e9f1f2');q.addColorStop(.55,'#dbe7ea');q.addColorStop(1,'#a9bcc3');g.fillStyle=q;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(18,h);g.lineTo(64,0);g.lineTo(86,0);g.lineTo(40,h);g.fill();const f=g.createLinearGradient(0,h,0,h*.55);f.addColorStop(0,'rgba(245,248,248,.85)');f.addColorStop(1,'rgba(245,248,248,0)');g.fillStyle=f;g.fillRect(0,h*.5,w,h*.5);}); // 아래쪽은 김 서림
 const mirM=new THREE.MeshBasicMaterial({map:mirT}),glowM2=new THREE.MeshBasicMaterial({color:0xfff0cf});
 SHW.z.forEach((z,k)=>{
  // 거울: 편백 테두리 + 위 간접등
  cBox(.04,1.0,.86,hin,X+.03,Y+1.38,z);const m=new THREE.Mesh(new THREE.PlaneGeometry(.76,.9),mirM);m.position.set(X+.056,Y+1.38,z);m.rotation.y=Math.PI/2;scene.add(m);cBox(.07,.035,.8,glowM2,X+.06,Y+1.93,z);
  // 온냉 수전
  cyl(.028,.3,st,X+.2,Y+.68,z,Math.PI/2);for(const [d,c] of [[-.15,0x3a7bd5],[.15,0xd0402f]]){cyl(.042,.05,st,X+.2,Y+.68,z+d,Math.PI/2);cyl(.02,.012,lam(c),X+.2,Y+.725,z+d);}
  cyl(.02,.18,st,X+.29,Y+.67,z,0,Math.PI/2);cyl(.018,.05,st,X+.37,Y+.645,z);
  // 샤워기: 세로 봉 + 줄 + 비스듬한 머리
  const zs=z+.56;cyl(.014,1.25,st,X+.09,Y+1.5,zs);for(const y of [.92,2.08])cyl(.022,.09,st,X+.05,Y+y,zs,0,Math.PI/2);
  const hc=new THREE.CatmullRomCurve3([[X+.2,Y+.66,z+.13],[X+.32,Y+.6,z+.32],[X+.26,Y+.95,zs+.06],[X+.15,Y+1.85,zs+.03]].map(a=>new THREE.Vector3(...a)));scene.add(new THREE.Mesh(new THREE.TubeGeometry(hc,14,.011,5),st));
  cyl(.018,.2,st,X+.17,Y+1.93,zs,0,-.9);cyl(.062,.03,st,X+.27,Y+2.0,zs,0,-.55);
  // 턱 위 물건
  [[-.36,.17,0x6fb7a4],[-.27,.14,0xf2c9a0],[-.19,.12,0xe58fa5]].forEach(([d,h,c])=>{cyl(.034,h,lam(c),X+.1,Y+.57+h/2,z+d);cyl(.014,.035,lam(0xffffff),X+.1,Y+.585+h,z+d);});cBox(.07,.025,.1,lam(0xf6efc8),X+.12,Y+.585,z+.33);
  // 편백 의자(오목한 앉는 판 + 다리 판 둘)와 바가지
  const sx=-43.1;cBox(.3,.045,.4,hin,sx,Y+.3,z);for(const d of [-.15,.15])cBox(.27,.28,.04,hin,sx,Y+.14,z+d);seat(sx,z,-Math.PI/2,undefined,{top:cFY+.32,shower:k});
  const bo=new THREE.Mesh(new THREE.CylinderGeometry(.19,.15,.15,18,1,true),finMat('wood',0xd9b27a,{side:THREE.DoubleSide}));bo.position.set(-42.72,Y+.085,z+.42);scene.add(bo);const wt=new THREE.Mesh(new THREE.CircleGeometry(.165,18),lam(0x9fd0d6));wt.rotation.x=-Math.PI/2;wt.position.set(-42.72,Y+.12,z+.42);scene.add(wt);
  for(const y of [.055,.125]){const t=new THREE.Mesh(new THREE.TorusGeometry(y>.1?.187:.166,.008,5,18),dark);t.rotation.x=Math.PI/2;t.position.set(-42.72,Y+y+.01,z+.42);scene.add(t);}
  // 물줄기(앉았을 때만)
  const g=new THREE.Group();g.userData.dyn=1;g.visible=false;for(const r of [0,1.05,2.1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.26,1.9),wfMat);p.rotation.y=r;g.add(p);}g.position.set(X+.52,Y+1.02,z+.2);g.rotation.z=.13;scene.add(g);SHW.w.push(g);});
 // 자리 사이 칸막이: 낮은 돌 + 뿌연 유리
 const fro=new THREE.MeshLambertMaterial({color:0xe6f2f0,transparent:true,opacity:.5,depthWrite:false});
 for(let k=0;k<=7;k++){const z=Z0+.02+k*2.05*(L-.04)/(7*2.05);solid(X+.02,X+.85,Y,Y+.55,z-.05,z+.05,stone,0,0);const f=new THREE.Mesh(new THREE.BoxGeometry(.8,.85,.025),fro);f.position.set(X+.43,Y+.98,z);f.userData.dyn=1;scene.add(f);cBox(.82,.03,.04,st,X+.43,Y+1.42,z);}
 const ws=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.36),signMat('🚿 샤워 먼저 하고 들어가기','#2f5a50','#f6efe0',560,80,36));ws.position.set(X+.08,Y+2.62,-25.4);ws.rotation.y=Math.PI/2;scene.add(ws);}
function showerFrame(dt){const k=SIT.on&&SIT.on.shower!==undefined?SIT.on.shower:-1;
 if(k!==SHW.on){if(SHW.on>=0){SHW.w[SHW.on].visible=false;CAMPUS.wet=1;}SHW.on=k;SHW.t=0;if(k>=0){SHW.w[k].visible=true;SHW.n=0;popText('쏴아— 따뜻한 물이 쏟아진다');}}
 if(sfxLoop('shower',k>=0?.35:0)||k<0)return;SHW.t-=dt;if(SHW.t<=0){SHW.t=.9;if(ok()){S.noise(AC.currentTime,1.1,.07,'highpass',1800);S.noise(AC.currentTime,1.1,.05,'bandpass',700,.8);}}}
