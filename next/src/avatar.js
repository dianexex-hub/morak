// ================= avatars =================
const sayWords=['좋다~!'];
// ---- look catalogue (front-desk kiosk) ----
const SKINS=[0xffe0b8,0xf7c59f,0xe0ac80,0xc68b5e,0x8d5a3b,0xffc8dd,0xffd6a5,0xd8e2a8,0xb7e4c7,0xa2d2ff,0xb5d8eb,0xcdb4db];
const SWATCH=[0xffffff,0x2b2b33,0x8a8f99,0xe2453c,0xf08a4b,0xf5c542,0x9bd16a,0x2f9e6e,0x5fb8e6,0x34507a,0x1f3a5f,0x6a4cc2,0xf29bbd,0x8b5a3c,0xd9c7a7,0x7a1f2b];
const HAIRCOL=[0x2a2020,0x4a3020,0x8a5a32,0xe0b860,0xd8d8d8,0xc0392b,0xf29bbd,0x5fb8e6,0x9bd16a,0x6a4cc2];
const EYES=[['웃는 눈','😊'],['동그란 눈','👀'],['반짝 눈','✨'],['졸린 눈','😪'],['윙크','😉'],['감은 눈','😌'],['하트 눈','😍'],['놀란 눈','😳']];
const MOUTHS=[['없음','😶'],['미소','🙂'],['활짝','😄'],['오~','😮'],['고양이 입','😺'],['메롱','😛']];
const HAIRS=[['민머리','🥚'],['짧은 머리','👦'],['바가지 머리','🍄'],['단발','👧'],['포니테일','🎀'],['똥머리','🍡'],['양갈래','👯'],['뽀글 파마','🐑']];
const TOPS=[['반팔 티','👕',0x34507a],['긴팔 티','👚',0x5fb8e6],['나시','🎽',0xf5c542],['후드티','🧥',0x8a8f99],['셔츠','👔',0xe8eef5],['줄무늬 티','🦓',0x1f3a5f],['니트 조끼','🧶',0x8b5a3c],['과잠','🎓',0x7a1f2b],['저고리','🎎',0xf29bbd],['패딩','🧊',0x2b2b33]];
const BOTS=[['긴바지','👖',0x3a3a44],['반바지','🩳',0x8a8f99],['츄리닝','🏃',0x1f3a5f],['청바지','🤠',0x3d6aa8],['카고바지','🪖',0x6b7a4a],['몸빼바지','🌸',0x6a4cc2],['멜빵바지','🧑‍🌾',0x3b5d8a],['미니스커트','💃',0xe2453c],['롱스커트','👗',0xd9c7a7],['수영복 트렁크','🏊',0xf08a4b]];
const HATS=[['없음','🚫',0xe2453c],['야구모자','🧢',0xe2453c],['비니','🧶',0x2f9e6e],['버킷햇','🎣',0xd9c7a7],['밀짚모자','👒',0xe6c56a],['베레모','🎨',0x7a1f2b],['중절모','🎩',0x2b2b33],['왕관','👑',0xf5c542],['고깔모자','🥳',0x5fb8e6],['고양이 귀','🐱',0x2b2b33],['새싹 머리핀','🌱',0x9bd16a]];
const ACCS=[['없음','🚫',0xe2453c],['동그란 안경','👓',0x2b2b33],['선글라스','🕶️',0x2b2b33],['목도리','🧣',0xe2453c],['목걸이','📿',0xf5c542],['나비넥타이','🎀',0xe2453c],['귀걸이','💎',0xf5c542],['백팩','🎒',0xf08a4b],['천사 날개','🪽',0xffffff],['이태리타올','🧽',0x2f9e6e],['오리 튜브','🦆',0xf5c542]];
const LK=['ey','mo','hr','hc','bl','tp','tc','bt','bc','ht','htc','ac','acc'];
const LMAX={ey:EYES.length,mo:MOUTHS.length,hr:HAIRS.length,bl:2,tp:TOPS.length,bt:BOTS.length,ht:HATS.length,ac:ACCS.length};
const isCol=c=>Number.isInteger(c)&&c>=0&&c<=0xffffff;
function defLook(){return {n:'',sk:SKINS[0],ey:0,mo:0,hr:0,hc:HAIRCOL[0],bl:1,tp:0,tc:TOPS[0][2],bt:0,bc:BOTS[0][2],ht:0,htc:HATS[1][2],ac:0,acc:ACCS[1][2]};}
function validL(a){return Array.isArray(a)&&a.length===LK.length&&LK.every((k,i)=>LMAX[k]?Number.isInteger(a[i])&&a[i]>=0&&a[i]<LMAX[k]:isCol(a[i]));}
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
 av.accG.clear();av.accX.forEach(m=>m.parent&&m.parent.remove(m));av.accX=[];buildAcc(av,L.ac,L.acc);
 if(av.nameS){av.g.remove(av.nameS);av.nameS.material.map.dispose();av.nameS=null;}
 if(L.n){av.nameS=nameSprite(L.n);av.nameS.position.y=1.98;av.g.add(av.nameS);}
 if(av.outfit==='clothes')setOutfit(av,'clothes');if(av.head==='mine')setHead(av,'mine');}
function buildFace(G,L){const dk=new THREE.MeshBasicMaterial({color:0x2a2020});const Z=.258;
 const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);G.add(m);return m;};
 const arc=(x,y,up,r=.045)=>{const e=add(new THREE.TorusGeometry(r,.01,4,10,Math.PI),dk,x,y,Z);e.rotation.z=up?0:Math.PI;return e;};
 const dot=(x,y,r=.035)=>{const d=add(new THREE.SphereGeometry(r,10,8),dk,x,y,Z-.01);d.scale.z=.5;return d;};
 for(const k of [-1,1]){const x=k*.09,y=1.17;
  switch(L.ey){case 0:arc(x,y,false);break;case 1:dot(x,y);break;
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
 if(L.bl){const chM=new THREE.MeshBasicMaterial({color:0xff9fae,transparent:true,opacity:.7});for(const k of [-1,1]){const ch=add(new THREE.CircleGeometry(.04,10),chM,k*.15,1.1,.24);ch.rotation.y=k*.35;}}
}
function buildHair(G,i,c){if(!i)return;const m=lam(c,{side:THREE.DoubleSide});
 const add=(geo,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);G.add(o);return o;};
 const cap=(cov,tilt,r=.285,y=1.15)=>{const o=add(new THREE.SphereGeometry(r,20,12,0,Math.PI*2,0,Math.PI*cov),0,y,0);o.rotation.x=tilt;return o;};
 const tie=(x,y,z)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.045,.014,5,10),lam(0xe2453c));t.position.set(x,y,z);G.add(t);return t;};
 switch(i){
 case 1:cap(.42,-.35);break;
 case 2:cap(.5,-.2,.292,1.17);break;
 case 3:cap(.42,-.35);add(new THREE.CylinderGeometry(.29,.315,.3,20,1,true,.95,Math.PI*2-1.9),0,1.06,0);break;
 case 4:{cap(.42,-.35);const t=add(new THREE.SphereGeometry(.09,10,8),0,1.0,-.34);t.scale.set(1,2,1);t.rotation.x=.35;tie(0,1.16,-.3).rotation.x=1.2;break;}
 case 5:cap(.42,-.35);add(new THREE.SphereGeometry(.12,12,10),0,1.45,-.05);break;
 case 6:cap(.42,-.35);for(const k of [-1,1]){add(new THREE.SphereGeometry(.075,10,8),k*.3,.98,-.06).scale.set(1,2,1);tie(k*.29,1.12,-.06).rotation.x=Math.PI/2;}break;
 case 7:{const n=50,geo=new THREE.SphereGeometry(.085,8,6);for(let j=0;j<n;j++){const yy=1-(j/(n-1))*1.2;const r=Math.sqrt(Math.max(0,1-yy*yy)),a=j*2.39996;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>.5&&yy<.5)continue;add(geo,x*.27,1.15+yy*.27,z*.27);}break;}
 }}
function buildHat(G,i,c){if(!i)return;
 const add=(geo,col,x,y,z,o)=>{const m=new THREE.Mesh(geo,lam(col,o));m.position.set(x,y,z);G.add(m);return m;};
 const half=r=>new THREE.SphereGeometry(r,18,10,0,Math.PI*2,0,Math.PI/2);
 switch(i){
 case 1:add(half(.29),c,0,1.23,0).scale.set(1,.92,1);add(cyl(.2,.2,.02,18),c,0,1.25,.27).scale.z=.85;add(new THREE.SphereGeometry(.025,6,4),c,0,1.5,0);break;
 case 2:add(half(.295),c,0,1.25,0).scale.set(1,1.08,1);add(cyl(.3,.3,.09,18),darker(c,.82),0,1.27,0);add(new THREE.SphereGeometry(.075,10,8),lighter(c,.55),0,1.58,0);break;
 case 3:add(cyl(.2,.25,.17,18),c,0,1.43,0);add(cyl(.38,.38,.02,24),c,0,1.35,0);add(cyl(.253,.253,.03,18),darker(c,.7),0,1.37,0);break;
 case 4:add(cyl(.46,.46,.03,20),c,0,1.36,0);add(cyl(.21,.25,.2,16),c,0,1.47,0);add(cyl(.255,.255,.05,16),0xc0392b,0,1.4,0);break;
 case 5:{const b=add(new THREE.SphereGeometry(.3,18,10),c,.04,1.37,-.02);b.scale.set(1,.32,1);b.rotation.z=-.22;add(cyl(.015,.015,.06,6),c,0,1.47,0);break;}
 case 6:add(cyl(.18,.21,.24,18),c,0,1.49,0);add(cyl(.215,.215,.05,18),c>0x555555?darker(c,.5):lighter(c,.35),0,1.4,0);add(cyl(.36,.36,.02,24),c,0,1.37,0);break;
 case 7:{const o={side:THREE.DoubleSide,emissive:new THREE.Color(c).multiplyScalar(.25)};add(cyl(.2,.2,.13,16,true),c,0,1.43,0,o);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;add(new THREE.ConeGeometry(.04,.1,4),c,Math.sin(a)*.2,1.54,Math.cos(a)*.2,o);}for(const a of [0,1.2,-1.2])add(new THREE.SphereGeometry(.025,8,6),0xe2453c,Math.sin(a)*.205,1.43,Math.cos(a)*.205);break;}
 case 8:{const cn=add(new THREE.ConeGeometry(.15,.42,18),c,.03,1.6,0);cn.rotation.z=-.15;add(new THREE.SphereGeometry(.045,8,6),0xffffff,.06,1.81,0);for(let k=0;k<5;k++){const t=k/5;add(new THREE.SphereGeometry(.018,6,4),0xffffff,.03+.15*(1-t)*Math.sin(k*2.4)*.9-.03*t,1.42+t*.3,.15*(1-t)*Math.cos(k*2.4)*.9);}break;}
 case 9:{const t=new THREE.Mesh(new THREE.TorusGeometry(.272,.018,6,24,Math.PI),lam(c));t.position.set(0,1.15,.02);G.add(t);for(const k of [-1,1]){const e=add(new THREE.ConeGeometry(.085,.17,4),c,k*.16,1.42,.02);e.rotation.z=-k*.45;e.scale.z=.45;const n=add(new THREE.ConeGeometry(.05,.1,4),0xffb0c0,k*.155,1.41,.045);n.rotation.z=-k*.45;n.scale.z=.3;}break;}
 case 10:add(cyl(.01,.01,.13,5),0x6aa84f,0,1.47,0);for(const k of [-1,1]){const l=add(new THREE.SphereGeometry(.06,10,6),c,k*.06,1.55,0);l.scale.set(1,.35,.6);l.rotation.z=k*.5;}break;
 }}
function buildAcc(av,i,c){if(!i)return;const G=av.accG;
 const add=(geo,col,x,y,z,parent,o)=>{const m=new THREE.Mesh(geo,lam(col,o));m.position.set(x,y,z);(parent||G).add(m);if(parent)av.accX.push(m);return m;};
 switch(i){
 case 1:for(const k of [-1,1])add(new THREE.TorusGeometry(.055,.009,6,16),c,k*.09,1.17,.275);add(new THREE.BoxGeometry(.06,.01,.01),c,0,1.18,.28);break;
 case 2:for(const k of [-1,1])add(new THREE.BoxGeometry(.13,.075,.02),c,k*.085,1.17,.275,null,{transparent:true,opacity:.93});add(new THREE.BoxGeometry(.06,.012,.012),c,0,1.19,.278);break;
 case 3:{add(new THREE.TorusGeometry(.2,.065,8,20),c,0,.97,0).rotation.x=Math.PI/2;const t=add(new THREE.BoxGeometry(.11,.3,.05),c,.1,.8,.36);t.rotation.z=.12;add(new THREE.BoxGeometry(.112,.04,.052),lighter(c,.6),.1,.7,.362).rotation.z=.12;break;}
 case 4:{const r=add(new THREE.TorusGeometry(.22,.01,5,24),c,0,.9,.02);r.rotation.x=Math.PI/2+.5;add(new THREE.SphereGeometry(.032,8,6),0x5fb8e6,0,.8,.33);break;}
 case 5:for(const k of [-1,1])add(new THREE.ConeGeometry(.05,.1,4),c,k*.055,.88,.35).rotation.z=k*Math.PI/2;add(new THREE.SphereGeometry(.026,8,6),c,0,.88,.355);break;
 case 6:for(const k of [-1,1]){add(new THREE.SphereGeometry(.028,8,6),c,k*.265,1.05,0);add(new THREE.TorusGeometry(.02,.006,5,10),c,k*.265,1.09,0).rotation.y=Math.PI/2;}break;
 case 7:add(new THREE.BoxGeometry(.38,.42,.17),c,0,.7,-.4);add(new THREE.BoxGeometry(.3,.14,.04),darker(c,.8),0,.6,-.5);for(const k of [-1,1])add(new THREE.BoxGeometry(.05,.4,.03),darker(c,.7),k*.15,.72,.355);break;
 case 8:for(const k of [-1,1]){const w=add(new THREE.SphereGeometry(.3,14,10),c,k*.27,.84,-.36);w.scale.set(.75,1,.14);w.rotation.z=-k*.6;w.rotation.y=k*.35;const w2=add(new THREE.SphereGeometry(.2,12,8),c,k*.42,.66,-.4);w2.scale.set(.7,1,.12);w2.rotation.z=-k*.9;w2.rotation.y=k*.35;}break;
 case 9:{const arm=av.arms[0];add(new THREE.BoxGeometry(.13,.16,.12),c,0,-.38,0,arm,{map:patTex('knit',0xffffff)});add(cyl(.07,.07,.03,8),0xffffff,0,-.3,0,arm);break;}
 case 10:{add(new THREE.TorusGeometry(.42,.12,10,26),c,0,.5,0).rotation.x=Math.PI/2;add(new THREE.SphereGeometry(.12,12,10),c,0,.72,.5);add(new THREE.ConeGeometry(.05,.12,8),0xf08a4b,0,.7,.63).rotation.x=Math.PI/2;for(const k of [-1,1])add(new THREE.SphereGeometry(.018,6,4),0x2a2020,k*.05,.77,.6);break;}
 }}
function buildTop(av,add,i,c){const B=av.body;
 const sl=(len,col,map,r=.075)=>av.arms.forEach(a=>add(a,cyl(r,r,len,8),col,0,-len/2+.03,0,map));
 const shirt=(col,map,h=.46,y=.68,r1=.335,r2=.35)=>add(B,cyl(r1,r2,h,18),col,0,y,0,map);
 switch(i){
 case 0:shirt(c);sl(.18,c);break;
 case 1:shirt(c);sl(.36,c);break;
 case 2:shirt(c,null,.42,.66,.32,.35);break;
 case 3:{shirt(c);sl(.36,c);const hood=add(B,new THREE.TorusGeometry(.19,.075,8,16),darker(c,.85),0,.97,-.1);hood.rotation.x=1.25;add(B,new THREE.BoxGeometry(.3,.13,.04),darker(c,.85),0,.55,.36);for(const k of [-1,1])add(B,cyl(.008,.008,.16,4),0xffffff,k*.06,.84,.345);break;}
 case 4:{shirt(c);sl(.36,c);for(const k of [-1,1]){const cl=add(B,new THREE.BoxGeometry(.13,.04,.09),lighter(c,.45),k*.07,.92,.27);cl.rotation.z=-k*.5;}for(const y of [.58,.68,.78])add(B,new THREE.SphereGeometry(.015,6,4),darker(c,.55),0,y,.35);break;}
 case 5:{const t=patTex('stripe',c);shirt(0,t);sl(.18,0,t);break;}
 case 6:{const w=0xf4f2ec;shirt(w,null,.46,.68,.33,.345);sl(.36,w);add(B,cyl(.345,.36,.42,18),0,0,.66,0,patTex('knit',c));const v=add(B,new THREE.CircleGeometry(.09,3),w,0,.84,.365);v.rotation.z=-Math.PI/2;break;}
 case 7:{const cr=0xf3ead8;shirt(c);sl(.36,cr);add(B,cyl(.352,.352,.05,18),cr,0,.47,0);const p=new THREE.Mesh(new THREE.PlaneGeometry(.12,.12),new THREE.MeshLambertMaterial({map:patchTex,transparent:true}));p.position.set(.14,.8,.318);p.rotation.y=.42;B.add(p);av.extra.push(p);break;}
 case 8:{shirt(0xfaf7f0,null,.3,.6);add(B,cyl(.34,.355,.26,18),c,0,.8,0);sl(.36,c);add(B,new THREE.BoxGeometry(.04,.24,.02),0xc0392b,.05,.7,.36).rotation.z=.15;add(B,new THREE.BoxGeometry(.04,.2,.02),0xc0392b,.1,.72,.355).rotation.z=-.25;break;}
 case 9:{add(B,cyl(.37,.385,.5,18),c,0,.68,0);for(const y of [.52,.68,.84])add(B,new THREE.TorusGeometry(.38,.035,6,24),darker(c,.9),0,y,0).rotation.x=Math.PI/2;sl(.36,c,null,.095);add(B,cyl(.2,.25,.1,16),c,0,.95,0);break;}
 }}
function buildBot(av,add,i,c){const B=av.body;
 const waist=(col,map,h=.16,y=.45,r1=.31,r2=.32)=>add(B,cyl(r1,r2,h,16),col,0,y,0,map);
 const lg=(len,col,map,r1=.095,r2=.09)=>av.legs.forEach(l=>add(l,cyl(r1,r2,len,8),col,0,-len/2,0,map));
 switch(i){
 case 0:waist(c);lg(.32,c);break;
 case 1:waist(c);lg(.14,c);break;
 case 2:waist(c);lg(.32,c);av.legs.forEach((l,j)=>add(l,new THREE.BoxGeometry(.02,.32,.03),0xffffff,(j?1:-1)*.093,-.16,0));break;
 case 3:{const t=patTex('denim',c);waist(0,t);lg(.32,0,t);add(B,cyl(.322,.322,.04,16),0x5a3a22,0,.51,0);break;}
 case 4:waist(c);lg(.32,c);av.legs.forEach((l,j)=>add(l,new THREE.BoxGeometry(.05,.09,.11),darker(c,.8),(j?1:-1)*.1,-.13,0));break;
 case 5:{const t=patTex('flower',c);waist(0,t);lg(.3,0,t,.12,.11);av.legs.forEach(l=>add(l,cyl(.09,.09,.04,8),darker(c,.7),0,-.31,0));break;}
 case 6:waist(c,null,.3,.52,.33,.33);lg(.32,c);add(B,new THREE.BoxGeometry(.3,.2,.02),c,0,.74,.355);for(const k of [-1,1]){add(B,new THREE.BoxGeometry(.05,.34,.03),c,k*.14,.82,.345);add(B,new THREE.SphereGeometry(.018,6,4),0xf5c542,k*.12,.82,.37);}break;
 case 7:add(B,cyl(.3,.4,.2,18),c,0,.42,0);break;
 case 8:add(B,cyl(.3,.46,.44,18),c,0,.31,0);break;
 case 9:waist(c,null,.18,.44);lg(.1,c,null,.1,.1);add(B,cyl(.322,.322,.03,16),0xffffff,0,.53,0);break;
 }}
const OUT_LABEL={clothes:'사복',towel:'수건',jjim:'찜질복'};
function setOutfit(av,o){av.outfit=o;av.extra.forEach(m=>m.parent&&m.parent.remove(m));av.extra=[];
 const add=(parent,geo,col,x,y,z,map)=>{const m=new THREE.Mesh(geo,map?new THREE.MeshLambertMaterial({map}):lam(col));m.position.set(x,y,z);parent.add(m);av.extra.push(m);return m;};
 if(o==='clothes'){const L=av.look||defLook();buildTop(av,add,L.tp,L.tc);buildBot(av,add,L.bt,L.bc);}
 else if(o==='towel'){add(av.body,new THREE.CylinderGeometry(.35,.36,.3,18),0xfbf9f3,0,.5,0);add(av.body,new THREE.CylinderGeometry(.356,.362,.03,18),0xe7c7a2,0,.6,0);}
 else if(o==='jjim'){add(av.body,new THREE.CylinderGeometry(.335,.35,.46,18),0xf08a4b,0,.68,0);add(av.body,new THREE.CylinderGeometry(.31,.32,.18,16),0xe07a3b,0,.45,0);av.legs.forEach(l=>add(l,new THREE.CylinderGeometry(.095,.09,.14,8),0xe07a3b,0,-.05,0));av.arms.forEach(a=>add(a,new THREE.CylinderGeometry(.075,.075,.16,8),0xf08a4b,0,-.05,0));}
 else if(o==='kid'){add(av.body,new THREE.CylinderGeometry(.31,.32,.2,16),0x3a8ae0,0,.46,0);}
 else if(o==='farmer'){add(av.body,new THREE.CylinderGeometry(.335,.35,.46,18),0xd9cfa8,0,.7,0);add(av.body,new THREE.CylinderGeometry(.34,.345,.3,18),0x3b5d8a,0,.52,0);for(const k of [-1,1])add(av.body,new THREE.BoxGeometry(.06,.36,.04),0x3b5d8a,k*.14,.82,.29);av.legs.forEach(l=>add(l,new THREE.CylinderGeometry(.095,.09,.32,8),0x3b5d8a,0,-.16,0));}
}
function setHead(av,h){av.head=h;av.headG.clear();const wm=lam(0xfbf9f3);
 if(h==='mine'){const L=av.look||defLook();buildHat(av.headG,L.ht,L.htc);}
 if(h==='towel'){const t=new THREE.Mesh(new THREE.BoxGeometry(.34,.07,.24),wm);t.position.y=1.44;t.rotation.y=.25;av.headG.add(t);}
 if(h==='hat')buildHat(av.headG,4,0xe6c56a);
 if(h==='yang'){for(let k=-1;k<=1;k+=2){const r=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),wm);r.scale.set(1,1,1.25);r.position.set(k*.22,1.33,0);av.headG.add(r);}const b=new THREE.Mesh(new THREE.BoxGeometry(.44,.06,.26),wm);b.position.y=1.41;av.headG.add(b);}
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
const P1=mkPath([[-11.5,5],[11,5],[11,-19],[-11.5,-19]]),P2=mkPath([[7,13],[19,13],[19,3],[7,3]]),P3=mkPath([[-15.5,20],[-15.5,6],[-22,6],[-22,20]]),PK=mkPath(circPath(1,13.5,4.2)),PK2=mkPath(circPath(-2,-24.5,3.2));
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
try{const sv=JSON.parse(localStorage.getItem('morak-next-look')||localStorage.getItem('morak-look')||'null');if(sv&&typeof sv==='object'&&isCol(sv.sk)){const arr=packLook(Object.assign(defLook(),sv));if(validL(arr)){myLook=unpackLook(arr,sv.sk,sv.n);myColor=myLook.sk;hadSavedLook=!!myLook.n;}}}catch(_){}
