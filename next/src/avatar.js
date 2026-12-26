// ================= avatars =================
const sayWords=['좋다~!'];
// ---- look catalogue (front-desk kiosk) ----
const SKINS=[0xffe0b8,0xf7c59f,0xe0ac80,0xc68b5e,0x8d5a3b,0xffc8dd,0xffd6a5,0xd8e2a8,0xb7e4c7,0xa2d2ff,0xb5d8eb,0xcdb4db];
const SWATCH=[0xffffff,0x2b2b33,0x8a8f99,0xe2453c,0xf08a4b,0xf5c542,0x9bd16a,0x2f9e6e,0x5fb8e6,0x34507a,0x1f3a5f,0x6a4cc2,0xf29bbd,0x8b5a3c,0xd9c7a7,0x7a1f2b];
const HAIRCOL=[0x2a2020,0x4a3020,0x8a5a32,0xe0b860,0xd8d8d8,0xc0392b,0xf29bbd,0x5fb8e6,0x9bd16a,0x6a4cc2];
const EYES=[['웃는 눈','😊'],['동그란 눈','👀'],['반짝 눈','✨'],['졸린 눈','😪'],['윙크','😉'],['감은 눈','😌'],['하트 눈','😍'],['놀란 눈','😳']];
const MOUTHS=[['없음','😶'],['미소','🙂'],['활짝','😄'],['오~','😮'],['고양이 입','😺'],['메롱','😛']];
const HAIRS=[['민머리','🥚'],['짧은 머리','👦'],['바가지 머리','🍄'],['단발','👧'],['포니테일','🎀'],['똥머리','🍡'],['양갈래','👯'],['뽀글 파마','🐑']];
// 꾸미기 목록 — 노곤(NEXT)은 모두 찜질방에서 입을 만한 것(2026-12-05). 번호 자리는 예전과 같음(온라인 호환).
const TOPS=[['찜질복 반팔','🧡',0xf08a4b],['찜질복 긴팔','💚',0x8cc56a],['민소매 찜질복','🩷',0xf29bbd],['목욕 가운','🛁',0xf4f2ec],['유카타','👘',0x34507a],['체크무늬 찜질복','🏁',0x5fb8e6],['은색 사우나 땀복','🥈',0xc8ccd2],['노곤 직원 티','♨️',0x2f9e6e],['생활한복 찜질복','🎎',0xd9c7a7],['담요 두르기','🧣',0xc0392b]];
const BOTS=[['찜질복 긴바지','🧡',0xe07a3b],['찜질복 반바지','🩳',0xe07a3b],['체크 잠옷 바지','🛌',0x8a6ad8],['은색 땀복 바지','🥈',0xc8ccd2],['유카타 자락','👘',0x34507a],['몸빼바지','🌸',0x6a4cc2],['허리에 두른 수건','🧺',0xfbf9f3],['사우나 랩스커트','🎀',0xf29bbd],['목욕 가운 자락','🛁',0xf4f2ec],['수영복 트렁크','🏊',0xf08a4b]];
const HATS=[['없음','🚫',0xfbf9f3],['양머리','🐑',0xfbf9f3],['사우나 펠트 모자','🛖',0xe9dfcd],['수건 터번','🧕',0xf5e6c8],['샤워캡','🚿',0x9fd8ef],['세안 머리띠','🎀',0xf29bbd],['접은 수건','🧻',0xfbf9f3],['맥반석 계란 왕관','🥚',0xb07a4a],['헤어롤','🌀',0xf29bbd],['고양이 귀 수건','🐱',0xfbf9f3],['집게핀','🦀',0x8b5a3c]];
const ACCS=[['없음','🚫',0xfbf9f3],['김 서린 안경','👓',0x2b2b33],['눈에 올린 오이','🥒',0x7cc25a],['목에 두른 수건','🧣',0xfbf9f3],['사물함 열쇠 팔찌','🔑',0xf5c542],['마스크팩','🫧',0xfbf9f3],['이마 얼음주머니','🧊',0x5fb8e6],['목욕 바구니','🧺',0xf29bbd],['식혜 한 잔','🥤',0xe8d9b5],['이태리타올','🧽',0x2f9e6e],['오리 튜브','🦆',0xf5c542]];
// 새 몸(nx-avatar.js)용: 소매 0 민소매 1 반팔 2 긴팔 / 하의 [골반,허벅지,정강이] 색칠 여부 / 무늬 0 없음 1 체크 2 세로줄 3 은박 4 꽃점 5 타월결
const W_SLEEVE=[1,2,0,2,2,1,2,1,2,2],W_TPAT=[0,0,0,5,2,1,3,0,0,1];
const W_BZ=[[1,1,1],[1,1,0],[1,1,1],[1,1,1],[1,1,1],[1,1,1],[1,1,0],[1,0,0],[1,1,0],[1,0,0]],W_BPAT=[0,0,1,3,2,4,5,0,5,0];
const W_PATK=['','check','vstripe','silver','flower','terry'];
const ACC_OLD=11; // v4.0까지의 액세서리 수(예전 손님 화면 호환용)
const LK=['ey','mo','hr','hc','bl','tp','tc','bt','bc','ht','htc','ac','acc','am']; // am = 액세서리 여러 개(비트), ac = 예전 하나짜리(호환)
const LMAX={ey:EYES.length,mo:MOUTHS.length,hr:HAIRS.length,bl:2,tp:TOPS.length,bt:BOTS.length,ht:HATS.length,ac:ACCS.length,am:1<<ACCS.length};
const isCol=c=>Number.isInteger(c)&&c>=0&&c<=0xffffff;
function defLook(){return {n:'',sk:SKINS[0],ey:1,mo:0,hr:1,hc:0x5b4334,bl:1,tp:0,tc:TOPS[0][2],bt:0,bc:BOTS[0][2],ht:0,htc:HATS[1][2],ac:0,acc:ACCS[1][2],am:0};}
const accMask=L=>(L.am|0)||(L.ac?1<<L.ac:0);
function syncAc(L){L.am=accMask(L);let a=0;for(let i=1;i<ACC_OLD;i++)if(L.am&(1<<i)){a=i;break;}L.ac=a;return L;}
function validL(a){if(Array.isArray(a)&&a.length===LK.length-1)a.push(a[11]?1<<a[11]:0); // 예전 손님(am 없음)
 return Array.isArray(a)&&a.length===LK.length&&LK.every((k,i)=>LMAX[k]?Number.isInteger(a[i])&&a[i]>=0&&a[i]<LMAX[k]:isCol(a[i]));}
const packLook=l=>LK.map(k=>l[k]|0);
function unpackLook(a,c,n){const o=defLook();if(validL(a))LK.forEach((k,i)=>o[k]=a[i]);o.sk=isCol(c)?c:o.sk;o.n=typeof n==='string'?n.slice(0,10):'';return o;}
const WHITE=new THREE.Color(1,1,1);
const lighter=(c,k)=>new THREE.Color(c).lerp(WHITE,k).getHex(),darker=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex();
const cyl=(a,b,h,s=16,open)=>new THREE.CylinderGeometry(a,b,h,s,1,!!open);
const hexOf=c=>'#'+c.toString(16).padStart(6,'0');
const patCache={};
function patTex(kind,c){const key=kind+c;if(patCache[key])return patCache[key];const hex=hexOf(c);
 return patCache[key]=canvasTex(128,128,(g,w,h)=>{g.fillStyle=hex;g.fillRect(0,0,w,h);
  if(kind==='stripe'){g.fillStyle=c>0xd0d0d0?'#2b2b33':'#ffffff';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,12);}
  else if(kind==='denim'){for(let i=0;i<900;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.14})`;g.fillRect(Math.random()*w,Math.random()*h,2,1);}g.strokeStyle='rgba(240,200,120,.75)';g.setLineDash([4,3]);g.lineWidth=2;g.beginPath();g.moveTo(w*.5,0);g.lineTo(w*.5,h);g.stroke();}
  else if(kind==='flower'){for(let i=0;i<12;i++){const x=Math.random()*w,y=Math.random()*h;g.fillStyle=['#ffd0e0','#fff3a0','#ffffff'][i%3];for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*6,y+Math.sin(k*1.26)*6,5,0,7);g.fill();}g.fillStyle='#f5a742';g.beginPath();g.arc(x,y,3,0,7);g.fill();}}
  else if(kind==='check'){g.fillStyle='rgba(255,255,255,.28)';for(let x=0;x<w;x+=32)g.fillRect(x,0,14,h);g.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,14);}
  else if(kind==='vstripe'){g.fillStyle='rgba(255,255,255,.35)';for(let x=0;x<w;x+=22)g.fillRect(x,0,4,h);}
  else if(kind==='silver'){for(let y=0;y<h;y+=4){g.fillStyle=`rgba(255,255,255,${.12+.25*Math.abs(Math.sin(y*.21+Math.sin(y*.05)*3))})`;g.fillRect(0,y,w,3);}}
  else if(kind==='terry'){for(let i=0;i<1400;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}}
  else if(kind==='knit'){g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=3;for(let x=0;x<w;x+=16){g.beginPath();for(let y=0;y<=h;y+=16)g.lineTo(x+(y/16%2?8:0),y);g.stroke();}}
 },kind==='stripe'?[1,2]:[2,2]);}
const patchTex=canvasTex(64,64,(g)=>{g.fillStyle='#f3ead8';g.beginPath();g.arc(32,32,30,0,7);g.fill();g.fillStyle='#7a1f2b';g.font='bold 40px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('M',32,35);});
const heartShape=(()=>{const s=new THREE.Shape();s.moveTo(0,-.6);s.bezierCurveTo(-.2,-.4,-.9,0,-.9,.35);s.bezierCurveTo(-.9,.75,-.35,.9,0,.5);s.bezierCurveTo(.35,.9,.9,.75,.9,.35);s.bezierCurveTo(.9,0,.2,-.4,0,-.6);return s;})();
function buildAvatar(col,outfit,head,look){
 const g=new THREE.Group();const skin=lam(col,{emissive:new THREE.Color(col).multiplyScalar(.25)});
 const body=new THREE.Group();g.add(body);
 const legGeo=new THREE.CylinderGeometry(.085,.08,.36,8);
 const legs=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.12,.38,0);const m=new THREE.Mesh(legGeo,skin);m.position.y=-.18;p.add(m);body.add(p);return p;});
 const armGeo=new THREE.CylinderGeometry(.065,.06,.34,8);
 const arms=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.34,.84,0);p.rotation.z=s*.25;const m=new THREE.Mesh(armGeo,skin);m.position.y=-.17;p.add(m);body.add(p);return p;});
 const torso=new THREE.Mesh(new THREE.SphereGeometry(.32,18,14),skin);torso.scale.set(1,1.08,.88);torso.position.y=.66;body.add(torso);
 const headM=new THREE.Mesh(new THREE.SphereGeometry(.27,20,16),skin);headM.position.y=1.15;body.add(headM);
 const av={g,body,legs,arms,skin,extra:[],headG:new THREE.Group(),faceG:new THREE.Group(),hairG:new THREE.Group(),accG:new THREE.Group(),accX:[],phase:0,outfit:null,head:null};
 body.add(av.headG,av.faceG,av.hairG,av.accG);
 applyLook(av,look||Object.assign(defLook(),{sk:col}));
 setOutfit(av,outfit);setHead(av,head);scene.add(g);return av;
}
function nameSprite(txt){const t=canvasTex(256,64,(g,w)=>{g.font='bold 30px "Noto Sans KR", sans-serif';const tw=Math.min(244,g.measureText(txt).width+30);g.fillStyle='rgba(20,24,48,.62)';g.beginPath();if(g.roundRect)g.roundRect((w-tw)/2,8,tw,48,24);else g.rect((w-tw)/2,8,tw,48);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,33,228);});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));s.scale.set(1,.25,1);return s;}
function applyLook(av,L){av.look=L;av.skin.color.set(L.sk);av.skin.emissive.set(L.sk).multiplyScalar(.25);
 av.faceG.clear();buildFace(av.faceG,L);av.hairG.clear();buildHair(av.hairG,L.hr,L.hc);
 av.accG.clear();av.accX.forEach(m=>m.parent&&m.parent.remove(m));av.accX=[];{const m=accMask(L);for(let i=1;i<ACCS.length;i++)if(m&(1<<i))buildAcc(av,i,L.acc);}
 if(av.nameS){av.g.remove(av.nameS);av.nameS.material.map.dispose();av.nameS=null;}
 if(L.n){av.nameS=nameSprite(L.n);av.nameS.position.y=1.98;av.g.add(av.nameS);}
 if(av.outfit==='clothes')setOutfit(av,'clothes');if(av.head==='mine')setHead(av,'mine');}
function buildFace(G,L){const dk=new THREE.MeshBasicMaterial({color:0x2a2020});const Z=.258;
 // 새 머리(달걀형)에서는 눈·입을 조금 낮추고 벌려서 겉면에 붙임. 기본 눈(점)과 볼은 nxFace가 한 덩어리로 그림
 const nx=!!(G.parent&&G.parent.userData.nx),sf=(x,y)=>Math.sqrt(Math.max(.01,.0729-x*x-(y-1.15)*(y-1.15)));
 const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);if(nx){const X=x*1.2,Y=y-.075;z+=sf(X,Y)-sf(x,y);x=X;y=Y;m.rotation.y=Math.asin(x/.27);}m.position.set(x,y,z);G.add(m);return m;};
 const arc=(x,y,up,r=.045)=>{const e=add(new THREE.TorusGeometry(r,.01,4,10,Math.PI),dk,x,y,Z);e.rotation.z=up?0:Math.PI;return e;};
 const dot=(x,y,r=.035)=>{const d=add(new THREE.SphereGeometry(r,10,8),dk,x,y,Z-.01);d.scale.z=.5;return d;};
 for(const k of [-1,1]){const x=k*.09,y=1.17;
  switch(L.ey){case 0:arc(x,y,false);break;case 1:if(!nx)dot(x,y,.029);break;
   case 2:dot(x,y,.045);add(new THREE.SphereGeometry(.015,6,4),new THREE.MeshBasicMaterial({color:0xffffff}),x+.014,y+.016,Z+.02);break;
   case 3:add(new THREE.BoxGeometry(.075,.013,.01),dk,x,y-.012,Z);break;
   case 4:if(k<0)arc(x,y,true,.04);else dot(x,y);break;
   case 5:arc(x,y,true);break;
   case 6:add(new THREE.ShapeGeometry(heartShape),new THREE.MeshBasicMaterial({color:0xff4d6d,side:THREE.DoubleSide}),x,y,Z+.006).scale.setScalar(.06);break;
   case 7:add(new THREE.TorusGeometry(.042,.009,5,14),dk,x,y,Z);dot(x,y,.016);break;}}
 const mz=.257,smile=(x,r=.035)=>{const m=add(new THREE.TorusGeometry(r,.008,4,10,Math.PI),dk,x,1.075,mz);m.rotation.z=Math.PI;};
 switch(L.mo){case 1:smile(0);break;
  case 2:add(new THREE.CircleGeometry(.05,14,Math.PI,Math.PI),new THREE.MeshBasicMaterial({color:0x8a2a2a,side:THREE.DoubleSide}),0,1.08,mz+.004);break;
  case 3:add(new THREE.TorusGeometry(.022,.008,5,12),dk,0,1.05,mz);break;
  case 4:smile(-.02,.02);smile(.02,.02);break;
  case 5:{smile(0);const t=add(new THREE.SphereGeometry(.024,8,6),new THREE.MeshBasicMaterial({color:0xff7a8a}),.012,1.045,mz-.004);t.scale.set(1,1.2,.5);break;}}
 if(nx){if(L.bl||L.ey===1)G.add(nxFace(L));}else if(L.bl){const chM=new THREE.MeshBasicMaterial({color:0xff9fae,transparent:true,opacity:.7});for(const k of [-1,1]){const ch=add(new THREE.CircleGeometry(.04,10),chM,k*.15,1.1,.24);ch.rotation.y=k*.35;}}
}
// 얼굴 한 덩어리(그리기 1번): 세로로 갸름한 점 눈(ey 1)과 가장자리가 피부로 번지는 볼. 머리 겉면(반지름 .27 구)을 따라 휨
function nxFace(L){const P=[],C=[],I=[],U=[],N=[],sk=new THREE.Color(L.sk),v=new THREE.Vector3();
 const oval=(az,y,rx,ry,rings,lift)=>{const b=P.length/3,n=16;rings.forEach(([r,c],k)=>{for(let i=0;i<(k?n:1);i++){const a=i/n*Math.PI*2,yy=y+Math.sin(a)*ry*r,rr=Math.sqrt(.0729-(yy-1.15)*(yy-1.15)),A=az+Math.cos(a)*rx*r/rr;
   v.set(Math.sin(A)*rr,yy-1.15,Math.cos(A)*rr).normalize();const R=.27+.002+lift*(1-r*r);P.push(v.x*R,1.15+v.y*R,v.z*R);N.push(v.x,v.y,v.z);U.push(0,0);C.push(c.r,c.g,c.b);}
   if(k===1)for(let i=0;i<n;i++)I.push(b,b+1+i,b+1+(i+1)%n);else if(k)for(let i=0;i<n;i++){const p=b+1+(k-2)*n,q=p+n,j=(i+1)%n;I.push(p+i,q+i,q+j,p+i,q+j,p+j);}});};
 const eye=new THREE.Color(0x45362f),pk=sk.clone().lerp(new THREE.Color(0xf58d92),.5),mid=sk.clone().lerp(pk,.75);
 for(const k of [-1,1]){if(L.ey===1)oval(k*.435,1.094,.0185,.0265,[[0,eye],[.6,eye],[1,eye]],.009);if(L.bl)oval(k*.70,1.022,.052,.026,[[0,pk],[.6,pk],[.82,mid],[1,sk]],0);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
 const m=new THREE.Mesh(g,nxFaceMat);m.userData.dyn=1;return m;}
const nxFaceMat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x404040});nxFaceMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor;');};
function buildHair(G,i,c){if(!i)return;const m=lam(c,{side:THREE.DoubleSide});
 const add=(geo,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);G.add(o);return o;};
 const cap=(cov,tilt,r=.285,y=1.15)=>{const o=add(new THREE.SphereGeometry(r,20,12,0,Math.PI*2,0,Math.PI*cov),0,y,0);o.rotation.x=tilt;return o;};
 const tie=(x,y,z)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.045,.014,5,10),lam(0xe2453c));t.position.set(x,y,z);G.add(t);return t;};
 const hm=()=>new THREE.MeshLambertMaterial({color:c,vertexColors:true,emissive:new THREE.Color(c).multiplyScalar(.28)}),base=()=>{if(!nxHeadMesh(G,'hair',hm()))cap(.42,-.35);}; // 새 몸: Blender 머리카락 위에 묶은 머리만 얹음
 switch(i){
 case 1:base();break;
 case 2:cap(.5,-.2,.292,1.17);break;
 case 3:if(nxHeadMesh(G,'hair_bob',hm()))break;cap(.42,-.35);add(new THREE.CylinderGeometry(.29,.315,.3,20,1,true,.95,Math.PI*2-1.9),0,1.06,0);break;
 case 4:{base();const t=add(new THREE.SphereGeometry(.09,10,8),0,1.0,-.34);t.scale.set(1,2,1);t.rotation.x=.35;tie(0,1.16,-.3).rotation.x=1.2;break;}
 case 5:base();add(new THREE.SphereGeometry(.12,12,10),0,1.45,-.05);break;
 case 6:base();for(const k of [-1,1]){add(new THREE.SphereGeometry(.075,10,8),k*.3,.98,-.06).scale.set(1,2,1);tie(k*.29,1.12,-.06).rotation.x=Math.PI/2;}break;
 case 7:{const n=50,geo=new THREE.SphereGeometry(.085,8,6);for(let j=0;j<n;j++){const yy=1-(j/(n-1))*1.2;const r=Math.sqrt(Math.max(0,1-yy*yy)),a=j*2.39996;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>.5&&yy<.5)continue;add(geo,x*.27,1.15+yy*.27,z*.27);}break;}
 }}
// ----- 찜질방 꾸미기 모양 (예전 몸·새 몸 같이 씀). 머리 중심 1.15·반지름 .27, 몸통 중심 .66 -----
const tagTex=canvasTex(128,64,(g,w,h)=>{g.fillStyle='#fffdf5';g.fillRect(0,0,w,h);g.fillStyle='#2f9e6e';g.fillRect(0,0,w,16);g.fillStyle='#2b2b33';g.font='bold 30px "Noto Sans KR", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('♨ 노곤',w/2,40);});
// 새 몸의 머리에 얹는 Blender 물건(hats.glb, 새 몸 좌표): 줄어든 머리 그룹 안에서 원래 크기가 되도록 되돌려 넣음. 예전 몸이면 false
function nxHeadMesh(G,k,mat){if(!(NX.hat&&NX.hat[k]&&G.parent&&G.parent.userData.nx))return false;
 const m=new THREE.Mesh(NX.hat[k],mat);m.scale.set(1/NX_HS[0],1/NX_HS[1],1/NX_HS[2]);m.position.y=1.15-NX_HC0/NX_HS[1];m.userData.dyn=1;G.add(m);return true;}
// 수건 올(타월)·펠트 결: 이어붙는 그림을 한 번 만들어 색(map)과 올록볼록(bumpMap)에 같이 씀
function nxCloth(kind){const n=128,h=new Float32Array(n*n),R=(()=>{let s=kind==='felt'?7:3;return()=>(s=(s*16807)%2147483647)/2147483647;})();
 const blob=(x,y,rx,ry,a,v)=>{const c=Math.cos(a),s=Math.sin(a),r=Math.ceil(Math.max(rx,ry));for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const u=(i*c+j*s)/rx,w=(j*c-i*s)/ry,d=1-u*u-w*w;if(d>0){const q=((y+j+n)%n|0)*n+((x+i+n)%n|0);h[q]=Math.max(h[q],v*Math.sqrt(d));}}};
 if(kind==='felt')for(let k=0;k<900;k++)blob(R()*n,R()*n,3+R()*9,1.2+R()*1.6,R()*6.3,.35+R()*.65);
 else for(let y=0;y<n;y+=6)for(let x=0;x<n;x+=6)blob(x+(y/6%2)*3+R()*3,y+R()*3,2.6+R()*1.6,3+R()*1.6,R()*3,.55+R()*.45);
 const mk=(lo,hi)=>{const t=canvasTex(n,n,g=>{const d=g.createImageData(n,n);for(let i=0;i<n*n;i++){const v=(lo+(hi-lo)*h[i])*255;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255;}g.putImageData(d,0,0);});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
 return {map:mk(.88,1),bump:mk(0,1)};}
const NXCL={};
function nxTowelMat(c,k){const t=k==='sauna'?'felt':'terry',x=NXCL[t]||(NXCL[t]=nxCloth(t)),C=new THREE.Color(c).multiplyScalar(.95);
 return new THREE.MeshPhongMaterial({color:C,map:x.map,bumpMap:x.bump,bumpScale:t==='felt'?.0009:.0012,vertexColors:true,specular:0,shininess:1,side:THREE.DoubleSide,emissive:C.clone().multiplyScalar(.2)});}
function nxHatMesh(G,k,c){return nxHeadMesh(G,k,nxTowelMat(c,k));}
function buildHat(G,i,c){if(!i)return;
 if(i===1&&nxHatMesh(G,'yang',c))return;if(i===2&&nxHatMesh(G,'sauna',c))return;if(i===6&&nxHatMesh(G,'fold',c))return;
 const add=(geo,col,x,y,z,o)=>{const m=new THREE.Mesh(geo,lam(col,o));m.position.set(x,y,z);G.add(m);return m;};
 const half=r=>new THREE.SphereGeometry(r,18,10,0,Math.PI*2,0,Math.PI/2);
 switch(i){
 case 1:for(const k of [-1,1])add(new THREE.SphereGeometry(.13,12,10),c,k*.22,1.33,0).scale.set(1,1,1.25);add(new THREE.BoxGeometry(.44,.06,.26),c,0,1.41,0);break; // 양머리
 case 2:{add(cyl(.2,.29,.26,18),c,0,1.42,0);add(new THREE.SphereGeometry(.2,16,8,0,Math.PI*2,0,Math.PI/2),c,0,1.55,0).scale.y=.5;add(new THREE.TorusGeometry(.29,.03,6,22),darker(c,.85),0,1.3,0).rotation.x=Math.PI/2;break;} // 펠트 모자
 case 3:{for(let k=0;k<3;k++){const t=add(new THREE.TorusGeometry(.25-k*.03,.06,8,20),k%2?darker(c,.93):c,0,1.3+k*.07,-.02);t.rotation.x=Math.PI/2-.25;}add(new THREE.SphereGeometry(.08,10,8),c,0,1.36,.24).scale.set(1.3,1,.8);break;} // 수건 터번
 case 4:{const o={transparent:true,opacity:.88};add(half(.31),c,0,1.2,-.01,o).scale.set(1.04,1.05,1.04);add(new THREE.TorusGeometry(.305,.03,6,28),lighter(c,.4),0,1.2,-.01).rotation.x=Math.PI/2-.12;break;} // 샤워캡
 case 5:{const t=add(new THREE.TorusGeometry(.275,.04,8,24,Math.PI),c,0,1.2,-.02);t.rotation.x=-.5;for(const k of [-1,1]){const e=add(new THREE.SphereGeometry(.07,10,8),c,k*.06,1.47,.06);e.scale.set(1.1,.7,.6);e.rotation.z=k*.6;}break;} // 세안 머리띠 + 리본
 case 6:{const t=add(new THREE.BoxGeometry(.3,.06,.18),c,0,1.455,.0);t.rotation.set(.06,.2,.05);const s2=add(new THREE.BoxGeometry(.302,.062,.025),0x5fb8e6,0,0,.06);t.remove();t.add(s2);G.add(t);s2.position.set(0,0,.06);s2.rotation.set(0,0,0);break;} // 접은 수건
 case 7:{for(let k=0;k<7;k++){const a=k/7*Math.PI*2;const e=add(new THREE.SphereGeometry(.055,10,8),c,Math.sin(a)*.2,1.42,Math.cos(a)*.2);e.scale.set(.8,1.1,.8);}add(new THREE.TorusGeometry(.2,.015,5,20),0xf5c542,0,1.37,0).rotation.x=Math.PI/2;break;} // 맥반석 계란 왕관
 case 8:{const P=[[0,1.46,.08],[-.13,1.42,.03],[.13,1.42,.03],[0,1.44,-.1],[-.12,1.36,-.19],[.12,1.36,-.19]];P.forEach(([x,y,z],k)=>{const r=add(cyl(.045,.045,.15,10),k%2?lighter(c,.45):c,x,y,z);r.rotation.z=Math.PI/2;r.rotation.y=Math.atan2(x,z)+Math.PI/2;});break;} // 헤어롤
 case 9:{add(new THREE.TorusGeometry(.272,.05,8,24,Math.PI),c,0,1.18,.0).rotation.x=-.25;for(const k of [-1,1]){const e=add(new THREE.ConeGeometry(.09,.17,4),c,k*.16,1.43,.0);e.rotation.z=-k*.45;e.scale.z=.5;}break;} // 고양이 귀 수건
 case 10:{const b=add(new THREE.BoxGeometry(.2,.09,.06),c,0,1.25,-.28);b.rotation.x=-.4;for(let k=-2;k<=2;k++){const t=add(new THREE.BoxGeometry(.025,.1,.03),darker(c,.8),k*.04,1.19,-.26);t.rotation.x=-.4;}break;} // 집게핀
 }}
// 🏸 배드민턴 라켓 (손잡이가 원점, +y 방향으로 머리). 액세서리·귤 농부 아저씨가 같이 씀
const rkGripM=lam(0x1c1c20),rkShaftM=lam(0x2b2b33),rkNetM=new THREE.MeshLambertMaterial({color:0xf4f6f2,transparent:true,opacity:.55,side:THREE.DoubleSide});
const rkNetTex=canvasTex(64,64,(g)=>{g.clearRect(0,0,64,64);g.strokeStyle='#ffffff';g.lineWidth=2;for(let k=4;k<64;k+=8){g.beginPath();g.moveTo(k,0);g.lineTo(k,64);g.stroke();g.beginPath();g.moveTo(0,k);g.lineTo(64,k);g.stroke();}});
rkNetM.map=rkNetTex;rkNetM.opacity=.9;rkNetM.alphaTest=.3;
function makeRacket(col){const R=new THREE.Group(),fm=lam(col);
 const grip=new THREE.Mesh(cyl(.024,.022,.2,8),rkGripM);grip.position.y=.1;R.add(grip);
 const sh=new THREE.Mesh(cyl(.008,.008,.3,5),rkShaftM);sh.position.y=.35;R.add(sh);
 const fr=new THREE.Mesh(new THREE.TorusGeometry(.11,.012,5,20),fm);fr.scale.set(.82,1.18,1);fr.position.y=.62;R.add(fr);
 const net=new THREE.Mesh(new THREE.CircleGeometry(.105,16),rkNetM);net.scale.set(.82,1.18,1);net.position.y=.62;R.add(net);
 const th=new THREE.Mesh(new THREE.ConeGeometry(.03,.06,4),fm);th.position.y=.5;th.rotation.x=Math.PI;R.add(th);return R;}
function buildAcc(av,i,c){if(!i)return;const G=av.accG,n0=G.children.length;
 const add=(geo,col,x,y,z,parent,o)=>{const m=new THREE.Mesh(geo,lam(col,o));m.position.set(x,y,z);(parent||G).add(m);if(parent)av.accX.push(m);return m;};
 switch(i){
 case 1:for(const k of [-1,1]){add(new THREE.TorusGeometry(.055,.009,6,16),c,k*.09,1.17,.275);add(new THREE.CircleGeometry(.05,14),0xffffff,k*.09,1.17,.279,null,{transparent:true,opacity:.75});}add(new THREE.BoxGeometry(.06,.01,.01),c,0,1.18,.28);break; // 김 서린 안경
 case 2:for(const k of [-1,1]){const s=add(cyl(.055,.055,.02,14),c,k*.09,1.17,.27);s.rotation.x=Math.PI/2;add(new THREE.CircleGeometry(.042,14),0xd8f0b8,k*.09,1.17,.281);}break; // 눈에 올린 오이
 case 3:if(av.nx&&NX.hat){const m=new THREE.Mesh(NX.hat.neck,nxTowelMat(c,'neck'));m.userData.nxr=m.userData.dyn=1;m.position.y=-NX_CUT;av.nx.accB.add(m);break;}{add(new THREE.TorusGeometry(.2,.06,8,20),c,0,.97,-.02).rotation.x=Math.PI/2;for(const k of [-1,1]){const t=add(new THREE.BoxGeometry(.1,.34,.04),c,k*.13,.8,.33);t.rotation.z=k*.06;add(new THREE.BoxGeometry(.102,.03,.042),0x5fb8e6,k*.13,.66,.331).rotation.z=k*.06;}break;} // 목에 두른 수건
 case 4:{const arm=av.arms[1];add(new THREE.TorusGeometry(.075,.012,6,16),c,0,-.3,0,arm).rotation.x=Math.PI/2;add(new THREE.TorusGeometry(.075,.012,6,16),c,0,-.27,0,arm).rotation.x=Math.PI/2;add(new THREE.BoxGeometry(.05,.07,.01),0x5fb8e6,.0,-.3,.09,arm);break;} // 사물함 열쇠 팔찌
 case 5:{const o={transparent:true,opacity:.92};o.emissive=new THREE.Color(c).multiplyScalar(.35);const P=(f0,fl,t0,tl)=>add(new THREE.SphereGeometry(.276,28,16,Math.PI/2+f0,fl,t0,tl),c,0,1.15,0,null,o);P(-.95,1.9,.4,.9);P(-.95,.45,1.3,.3);P(-.15,.3,1.3,.3);P(.5,.45,1.3,.3);P(-.95,1.9,1.6,.15);P(-.95,.75,1.75,.2);P(.2,.75,1.75,.2);P(-.95,1.9,1.95,.55);break;} // 마스크팩(눈·입은 비움)
 case 6:{const b=add(new THREE.SphereGeometry(.12,12,10),c,0,1.39,.13);b.scale.set(1.2,.45,1);b.rotation.x=.5;add(cyl(.03,.035,.05,8),lighter(c,.5),0,1.45,.2).rotation.x=.5;break;} // 이마 얼음주머니
 case 7:{const arm=av.arms[1];const o=new THREE.Group();o.position.set(.02,-.45,.08);arm.add(o);av.accX.push(o);
  const m=(geo,col,x,y,z)=>{const q=new THREE.Mesh(geo,lam(col));q.position.set(x,y,z);o.add(q);return q;};
  m(new THREE.BoxGeometry(.22,.12,.15),c,0,-.08,0);m(new THREE.TorusGeometry(.08,.012,5,14,Math.PI),darker(c,.8),0,-.02,0);m(cyl(.025,.025,.1,8),0x5fb8e6,-.05,-.01,0);m(cyl(.022,.022,.08,8),0xffffff,.04,-.02,.02);break;} // 목욕 바구니
 case 8:{const arm=av.arms[1];const o=new THREE.Group();o.position.set(0,-.42,.07);arm.add(o);av.accX.push(o);
  const m=(geo,col,x,y,z,op)=>{const q=new THREE.Mesh(geo,lam(col,op));q.position.set(x,y,z);o.add(q);return q;};
  m(cyl(.05,.042,.12,12),0xffffff,0,0,0,{transparent:true,opacity:.55});m(cyl(.044,.038,.09,12),c,0,-.01,0);m(cyl(.006,.006,.16,5),0xe2453c,.02,.08,0).rotation.z=-.2;break;} // 식혜 한 잔
 case 9:{const arm=av.arms[0];add(new THREE.BoxGeometry(.13,.16,.12),c,0,-.38,0,arm,{map:patTex('knit',0xffffff)});add(cyl(.07,.07,.03,8),0xffffff,0,-.3,0,arm);break;}
 case 11:{const arm=av.arms[1],rk=makeRacket(c);rk.position.set(0,-.33,.02);rk.rotation.set(1.05,0,-.15);arm.add(rk);av.accX.push(rk);break;}
 case 12:{const bg=add(new THREE.BoxGeometry(.78,.2,.2),c,0,.78,-.36);bg.rotation.z=.55;const st=add(new THREE.BoxGeometry(.8,.035,.02),lighter(c,.5),0,.79,-.25);st.rotation.z=.55;
  const zip=add(new THREE.BoxGeometry(.7,.02,.02),0xffffff,0,.88,-.36);zip.rotation.z=.55;
  for(const k of [-.04,.04]){const g2=add(cyl(.022,.022,.16,6),0x1c1c20,.38+k,1.12+k*.3,-.36);g2.rotation.z=.55;}
  const sp=add(new THREE.BoxGeometry(.05,.62,.025),darker(c,.75),0,.72,.12);sp.rotation.z=-.62;sp.position.set(.02,.74,.3);break;}
 case 10:{add(new THREE.TorusGeometry(.42,.12,10,26),c,0,.5,0).rotation.x=Math.PI/2;add(new THREE.SphereGeometry(.12,12,10),c,0,.72,.5);add(new THREE.ConeGeometry(.05,.12,8),0xf08a4b,0,.7,.63).rotation.x=Math.PI/2;for(const k of [-1,1])add(new THREE.SphereGeometry(.018,6,4),0x2a2020,k*.05,.77,.6);break;}
 }
 if(av.nx&&(i===1||i===2||i===5))G.children.slice(n0).forEach(m=>{if(i===5)m.rotation.x=.27;else{m.position.x*=1.2;m.position.y-=.075;m.position.z-=.012;}});} // 새 얼굴은 눈이 조금 낮고 넓음
// 옷: 바탕(예전 몸에서만 보임) + 덧옷(userData.nk=1, 새 몸에서도 보임). 새 몸은 구역 색칠·무늬(nx-avatar.js)로 바탕을 그림.
function buildTop(av,add,i,c){const B=av.body,pk=W_PATK[W_TPAT[i]],map=pk?patTex(pk,c):null,col=map?0:c;
 const nk=m=>(m.userData.nk=1,m);
 const s=W_SLEEVE[i];add(B,cyl(.335,.35,.46,18),col,0,.68,0,map);if(s)av.arms.forEach(a=>add(a,cyl(.075,.075,s>1?.36:.18,8),col,0,-(s>1?.36:.18)/2+.03,0,map));
 switch(i){
 case 3:{const L=lighter(c,.3);const h=nk(add(B,new THREE.TorusGeometry(.2,.055,8,18),L,0,.96,-.04));h.rotation.x=1.3;for(const k of [-1,1])nk(add(B,new THREE.BoxGeometry(.07,.3,.03),L,k*.07,.79,.34)).rotation.z=k*.35;nk(add(B,cyl(.36,.36,.05,18),darker(c,.92),0,.55,0));nk(add(B,new THREE.SphereGeometry(.035,8,6),darker(c,.92),.1,.55,.35));break;}
 case 4:{nk(add(B,cyl(.36,.36,.12,18),0xc0392b,0,.53,0));for(const k of [-1,1])nk(add(B,new THREE.BoxGeometry(.05,.32,.03),0xf4f2ec,k*.05,.8,.335)).rotation.z=k*.45;av.arms.forEach(a=>nk(add(a,cyl(.09,.13,.24,8),c,0,-.22,0,map)));break;}
 case 7:{const p=new THREE.Mesh(new THREE.PlaneGeometry(.13,.065),new THREE.MeshLambertMaterial({map:tagTex}));p.position.set(.15,.82,.335);p.rotation.y=.42;p.userData.nk=1;B.add(p);av.extra.push(p);break;}
 case 8:{const d=darker(c,.6);for(const k of [-1,1])nk(add(B,new THREE.BoxGeometry(.05,.3,.03),d,k*.05,.8,.335)).rotation.z=k*.45;nk(add(B,new THREE.BoxGeometry(.035,.2,.02),0xc0392b,.06,.7,.355)).rotation.z=.15;nk(add(B,new THREE.BoxGeometry(.035,.17,.02),0xc0392b,.1,.72,.35)).rotation.z=-.25;break;}
 case 9:{const cp=new THREE.Mesh(new THREE.CylinderGeometry(.4,.47,.5,20,1,true,Math.PI*.35,Math.PI*1.3),new THREE.MeshLambertMaterial({map:patTex('check',c),side:THREE.DoubleSide}));cp.position.set(0,.72,0);cp.userData.nk=1;B.add(cp);av.extra.push(cp);nk(add(B,new THREE.TorusGeometry(.3,.07,8,20),c,0,.96,-.02)).rotation.x=Math.PI/2;break;}
 }}
function buildBot(av,add,i,c){const B=av.body,pk=W_PATK[W_BPAT[i]],map=pk?patTex(pk,c):null,col=map?0:c,z=W_BZ[i];
 const nk=m=>(m.userData.nk=1,m);
 add(B,cyl(.31,.32,.16,16),col,0,.45,0,map);if(z[1])av.legs.forEach(l=>add(l,cyl(.095,.09,z[2]?.32:.14,8),col,0,-(z[2]?.32:.14)/2,0,map));
 switch(i){
 case 4:nk(add(B,cyl(.33,.4,.5,18),c,0,.32,0,map));break;
 case 5:av.legs.forEach(l=>add(l,cyl(.1,.1,.04,8),darker(c,.7),0,-.31,0));break;
 case 6:nk(add(B,cyl(.35,.37,.3,18),c,0,.47,0,map));nk(add(B,new THREE.BoxGeometry(.04,.3,.02),darker(c,.9),.18,.47,.32));nk(add(B,cyl(.356,.362,.03,18),0x5fb8e6,0,.6,0));break;
 case 7:nk(add(B,cyl(.32,.4,.26,18),c,0,.42,0));nk(add(B,new THREE.BoxGeometry(.12,.24,.02),darker(c,.88),.16,.42,.36)).rotation.y=.3;break;
 case 8:nk(add(B,cyl(.34,.43,.42,18),c,0,.36,0,map));break;
 case 9:add(B,cyl(.322,.322,.03,16),0xffffff,0,.53,0);break;
 }}
const OUT_LABEL={clothes:'내 옷',towel:'수건',jjim:'찜질복'}; // 노곤: 꾸미기가 전부 찜질방 옷이라 「사복」 대신 「내 옷」
function setOutfit(av,o){av.outfit=o;av.extra.forEach(m=>m.parent&&m.parent.remove(m));av.extra=[];
 const add=(parent,geo,col,x,y,z,map)=>{const m=new THREE.Mesh(geo,map?new THREE.MeshLambertMaterial({map}):lam(col));m.position.set(x,y,z);parent.add(m);av.extra.push(m);return m;};
 if(o==='clothes'){const L=av.look||defLook();buildTop(av,add,L.tp,L.tc);buildBot(av,add,L.bt,L.bc);}
 else if(o==='towel'){add(av.body,new THREE.CylinderGeometry(.35,.36,.3,18),0xfbf9f3,0,.5,0);add(av.body,new THREE.CylinderGeometry(.356,.362,.03,18),0xe7c7a2,0,.6,0);}
 else if(o==='jjim'){add(av.body,new THREE.CylinderGeometry(.335,.35,.46,18),0xf08a4b,0,.68,0);add(av.body,new THREE.CylinderGeometry(.31,.32,.18,16),0xe07a3b,0,.45,0);av.legs.forEach(l=>add(l,new THREE.CylinderGeometry(.095,.09,.14,8),0xe07a3b,0,-.05,0));av.arms.forEach(a=>add(a,new THREE.CylinderGeometry(.075,.075,.16,8),0xf08a4b,0,-.05,0));}
 else if(o==='kid'){add(av.body,new THREE.CylinderGeometry(.31,.32,.2,16),0x3a8ae0,0,.46,0);}
 else if(o==='farmer'){add(av.body,new THREE.CylinderGeometry(.335,.35,.46,18),0xd9cfa8,0,.7,0);add(av.body,new THREE.CylinderGeometry(.34,.345,.3,18),0x3b5d8a,0,.52,0);for(const k of [-1,1])add(av.body,new THREE.BoxGeometry(.06,.36,.04),0x3b5d8a,k*.14,.82,.29).userData.nk=1;av.legs.forEach(l=>add(l,new THREE.CylinderGeometry(.095,.09,.32,8),0x3b5d8a,0,-.16,0));}
}
function setHead(av,h){av.head=h;av.headG.clear();const wm=lam(0xfbf9f3);
 if(h==='mine'){const L=av.look||defLook();buildHat(av.headG,L.ht,L.htc);}
 if(h==='towel'&&nxHatMesh(av.headG,'fold',0xfbf9f3)){}else if(h==='towel'){const t=new THREE.Mesh(new THREE.BoxGeometry(.34,.07,.24),wm);t.position.y=1.44;t.rotation.y=.25;av.headG.add(t);}
 if(h==='hat')buildHat(av.headG,4,0xe6c56a);
 if(h==='straw'&&!nxStraw(av.headG))buildHat(av.headG,4,0xe6c56a); // 귤 농부 밀짚모자(horse.js), 모형이 없으면 예전 모자
 if(h==='yang'&&nxHatMesh(av.headG,'yang',0xfbf9f3)){}else if(h==='yang'){for(let k=-1;k<=1;k+=2){const r=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),wm);r.scale.set(1,1,1.25);r.position.set(k*.22,1.33,0);av.headG.add(r);}const b=new THREE.Mesh(new THREE.BoxGeometry(.44,.06,.26),wm);b.position.y=1.41;av.headG.add(b);}
}
function lieOn(a){a.body.rotation.x=-Math.PI/2;a.body.position.set(0,.36,.3);}
const lvOf=y=>y<-2?-1:(y>30?2:(y>1.3?1:0));
const guests=[];
function guest(x,y,z,col,outfit,head,face,pose){const a=buildAvatar(col,outfit,head);a.g.position.set(x,y,z);a.g.rotation.y=face;if(pose==='lie')lieOn(a);
 guests.push({a,base:y,pose,next:rnd(8,30),pitch:rnd(150,260),phase:Math.random()*6});}
guest(-3.5,-.55,-10,0xb7e4c7,'towel','towel',.6);guest(4,-.55,-3.6,0xcdb4db,'towel',null,-2.3);guest(16.2,-.55,-9.6,0xffd6a5,'towel','towel',-.8);guest(12,-.55,10.2,0xa2d2ff,'towel',null,2.5);guest(-15.6,-.55,-14,0xffc8dd,'towel','towel',-.4);
guest(-7.5,Y1+.06,47.2,0xcdb4db,'jjim','yang',0,'lie');guest(7.5,Y1+.06,50.2,0xb7e4c7,'jjim','yang',0,'lie');guest(-.7,Y1+.22,49.25,0xffd6a5,'jjim','yang',0);guest(rA.cx-.6,Y1,rA.cz-.4,0xa2d2ff,'jjim','towel',.4);guest(rF.cx+1,Y1+.9,BBZ1-T-.75,0xf7c59f,'towel','towel',Math.PI);
// wandering NPCs + running kids — positions derive from the shared clock, so every visitor sees them in the same place
function mkPath(pts){const segs=[];let L=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);segs.push({a,b,l,s:L});L+=l;}return {segs,L};}
function pathAt(P,d){d=((d%P.L)+P.L)%P.L;for(const s of P.segs){if(d<=s.s+s.l){const f=(d-s.s)/s.l;return [s.a[0]+(s.b[0]-s.a[0])*f,s.a[1]+(s.b[1]-s.a[1])*f,Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1])];}}return [P.segs[0].a[0],P.segs[0].a[1],0];}
function circPath(cx,cz,r,n=16){const p=[];for(let i=0;i<n;i++)p.push([cx+Math.cos(i/n*6.283)*r,cz+Math.sin(i/n*6.283)*r]);return p;}
const P1=mkPath([[-9,16],[21,16],[21,1.5],[-9,1.5]]),P2=mkPath([[57,-6],[73,-6],[73,24],[57,24]]),P3=mkPath([[-44,-54],[-46,-78],[-74,-79],[-74.5,-50],[-60,-48.5]]),PK=mkPath(circPath(5,9,4.2)),PK2=mkPath(circPath(22,-51.8,3));
const walkers=[
 {a:buildAvatar(0xd8e2a8,'towel','towel'),P:P1,v:1.1,o:0,kid:false},
 {a:buildAvatar(0xf7c59f,'towel',null),P:P2,v:.9,o:13,kid:false},
 {a:buildAvatar(0xb5d8eb,'jjim','yang'),P:P3,v:1.0,o:5,kid:false},
 {a:buildAvatar(0xffc8dd,'kid',null),P:PK,v:3.2,o:0,kid:true},
 {a:buildAvatar(0xa2d2ff,'kid',null),P:PK,v:3.0,o:9,kid:true},
 {a:buildAvatar(0xffe0b8,'kid','towel'),P:PK2,v:2.8,o:2,kid:true,rev:true},
];
walkers.forEach(w=>{if(w.kid)w.a.g.scale.setScalar(.66);w.next=rnd(10,30);});
const PAL=[0xffe0b8,0xb7e4c7,0xcdb4db,0xffd6a5,0xa2d2ff,0xffc8dd,0xd8e2a8,0xf7c59f,0xb5d8eb];
let myColor=PAL[(Math.random()*PAL.length)|0];try{const c=parseInt(localStorage.getItem('morak-next-color'));if(PAL.includes(c))myColor=c;else localStorage.setItem('morak-next-color',myColor);}catch(_){}
let myLook=Object.assign(defLook(),{sk:myColor}),hadSavedLook=false;
try{const sv=JSON.parse(localStorage.getItem('morak-next-look')||localStorage.getItem('morak-look')||'null');if(sv&&typeof sv==='object'&&isCol(sv.sk)){const arr=packLook(syncAc(Object.assign(defLook(),sv)));if(validL(arr)){myLook=unpackLook(arr,sv.sk,sv.n);myColor=myLook.sk;hadSavedLook=!!myLook.n;}}}catch(_){}
