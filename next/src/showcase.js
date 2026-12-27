// ===== 🍱 식당 앞 음식 견본 진열장 (2026-12-27) =====
// 식당 입구(로비 뒷벽 z 52) 양쪽 벽에 유리 진열장 둘. 틀은 Blender(assets/showcase.glb ← tools/food.py --showcase),
// 안의 음식 견본은 food.js의 쟁반 음식 모형을 .85배로(제철 메뉴만), 앞에 가격표. 유리·가격표·간판은 여기서 얹음.
// 일본·한국 식당 입구의 「식품 샘플 진열장」을 본뜸. 모형이 안 오면(?v4·실패) 안 만듦.
if(!NX.old&&THREE.GLTFLoader){
 const CW=2.4,CD=.5,SH=[.6325,1.0925,1.5525],SC=.95,RS=.05;let frame=null,built=false;
 const build=()=>{if(built||!frame||!NX.dishGeo||!NX.foodNode.d_miyeok)return;built=true;
  const items=DMENU.filter(i=>!i.sec&&!i.t&&dineSeasonOk(i.season));
  const dm=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x2e2616}),fm=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x241c10});
  const glassM=new THREE.MeshBasicMaterial({color:0xd6eef5,transparent:true,opacity:.13,depthWrite:false});
  const RG=new THREE.BoxGeometry(.54,RS,.4),rm=new THREE.MeshLambertMaterial({color:0x7a5230,emissive:0x1c1208});
  const half=Math.ceil(items.length/2);
  [[-7.2,items.slice(0,half)],[7.2,items.slice(half)]].forEach(([cx,list])=>{
   const G=new THREE.Group();G.position.set(cx,0,51.58);G.rotation.y=Math.PI;scene.add(G);G.userData.dyn=0;
   G.add(new THREE.Mesh(frame,fm));
   // 가격표 한 장(그림 하나에 12칸)
   const tc=canvasTexF(1024,384,(g,w,h)=>{g.clearRect(0,0,w,h);list.forEach((it,i)=>{const c=i%4,r=(i/4)|0,x=c*256,y=r*128;g.fillStyle='#fff6dc';g.fillRect(x+4,y+4,248,120);g.strokeStyle='#8a5a2a';g.lineWidth=4;g.strokeRect(x+4,y+4,248,120);
     g.textAlign='center';g.fillStyle='#3a2410';g.font='bold 34px "SgJua","Noto Sans KR",sans-serif';let t=it.n.replace(/^\S+\s/,'').replace(/ ?\(.*\)/,''),f=34;while(g.measureText(t).width>230&&f>16){f-=2;g.font=`bold ${f}px "SgJua","Noto Sans KR",sans-serif`;}
     g.fillText(t,x+128,y+54);g.fillStyle='#b02a14';g.font='bold 30px "SgYeonsung","Noto Sans KR",sans-serif';g.fillText(it.p+'원',x+128,y+100);});},['SgJua','SgYeonsung']);
   const tm=new THREE.MeshLambertMaterial({map:tc,transparent:true,emissive:0x302818});
   list.forEach((it,i)=>{const c=i%4,r=(i/4)|0,key=it.k,geo=NX.dishGeo('d_'+key);if(!geo||r>2)return;
    const x=-.9+c*.6,y=SH[r];
    const rs=new THREE.Mesh(RG,rm);rs.position.set(x,y+RS/2,-.01);rs.userData.dyn=1;G.add(rs);
    const m=new THREE.Mesh(geo,dm);m.scale.setScalar(SC);m.position.set(x,y+RS-.025*SC,-.03);m.rotation.y=Math.PI;m.userData.dyn=1;G.add(m);   // 앞(+z)에서 보면 반찬이 뒤에 오게
    const pg=new THREE.PlaneGeometry(.22,.11),uv=pg.attributes.uv;for(let k=0;k<uv.count;k++){uv.setXY(k,(c+uv.getX(k))/4,1-(r+1-uv.getY(k))/3);}
    const tg=new THREE.Mesh(pg,tm);tg.position.set(x,y+.03,.222);tg.rotation.x=-.9;G.add(tg);});
   // 유리: 앞면 + 양옆
   const gl=(w,h,x,z,ry)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glassM);p.position.set(x,1.275,z);p.rotation.y=ry;G.add(p);};
   gl(CW-.06,1.35,0,CD/2-.002,0);gl(CD-.04,1.35,-(CW/2-.03),0,-Math.PI/2);gl(CD-.04,1.35,CW/2-.03,0,Math.PI/2);
   // 간판(처마 앞)
   const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.085),lam(0xffffff,{map:signTex('오늘의 메뉴 · 음식 견본','#3a2410','#ffe2a8',720,96,46),emissive:0x2a2418}));sg.position.set(0,1.93,CD/2+.0265);G.add(sg);
   boxes.push({x0:cx-CW/2-.02,x1:cx+CW/2+.02,z0:51.3,z1:51.86,lv:0});circles.push({x:cx-CW/2,z:51.55,r:.2,lv:0},{x:cx+CW/2,z:51.55,r:.2,lv:0});
  });NX.loaded.push('showcase.glb');};
 NX.onFood=(p=>()=>{if(p)p();build();})(NX.onFood);
 if(NX.dishGeo&&NX.foodNode&&NX.foodNode.d_miyeok)setTimeout(build,0);
 new THREE.GLTFLoader().load('assets/showcase.glb',gl=>{gl.scene.traverse(o=>{if(o.isMesh&&o.name==='case'){const g=o.geometry.clone(),c=g.attributes.color,n=c.count,A=new Float32Array(n*3),d=c.array instanceof Uint16Array?65535:c.array instanceof Uint8Array?255:1;
   for(let i=0;i<n;i++){A[i*3]=c.getX(i)/d;A[i*3+1]=c.getY(i)/d;A[i*3+2]=c.getZ(i)/d;}g.setAttribute('color',new THREE.BufferAttribute(A,3));frame=g;}});build();},undefined,e=>console.warn('NEXT 진열장 불러오기 실패',e));
}

// ===== 🪧 「우리식당 정상영업합니다」 현수막 (2026-12-27 다이앤 요청 · 사진 속 파란 현수막을 본뜸) =====
// 식당 입구 양옆, 진열장 위에 하나씩. 바탕 진한 파랑, 「우리식당」「합니다」 흰색 · 「정상영업」 노랑, 글꼴은 배민 주아(비슷한 무료 글꼴).
// 끈으로 양 끝을 묶어 가운데가 살짝 처지고 구겨진 천 느낌(굴곡 + 세로 주름 그림자). 뒤의 무너진 건물은 따라 하지 않음.
{const W=3.3,H=.46,WI={im:null},draw=(g,w,h)=>{
  const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#2b3aa6');bg.addColorStop(.5,'#3040b4');bg.addColorStop(1,'#26349a');g.fillStyle=bg;g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=6){const a=.10*Math.sin(x*.021+1.3)+.07*Math.sin(x*.053)+.05*Math.sin(x*.011+3);g.fillStyle=a>0?`rgba(255,255,255,${a*.7})`:`rgba(0,0,30,${-a*.9})`;g.fillRect(x,0,6,h);}   // 세로 주름
  g.strokeStyle='rgba(200,210,255,.45)';g.lineWidth=3;g.setLineDash([10,7]);g.strokeRect(10,10,w-20,h-20);g.setLineDash([]);   // 박음질
  const F='"SgJua","Jua","Noto Sans KR",sans-serif',base=148;g.textBaseline='alphabetic';
  const word=(t,x,size,col,rot,thin)=>{g.save();g.font=`${size}px ${F}`;g.translate(x,base);g.rotate(rot);g.fillStyle=col;g.fillText(t,0,0);if(thin){g.lineWidth=thin;g.strokeStyle='#2f3fb0';g.lineJoin='round';g.strokeText(t,0,0);}g.restore();};
  if(WI.im)g.drawImage(WI.im,46,30,560,150);else{let x=50;[...'우리식당'].forEach((c,i)=>word(c,x+i*120,124,'#f4f6ff',0,0));}   // 「우리식당」: 조선궁서체를 그림으로 구운 것(assets/banner_woori.png)
  const yx=650;[...'정상영업'].forEach((c,i)=>word(c,yx+i*138,148,'#f1e43a',(i%2?-.02:.02),0));
  [...'합니다'].forEach((c,i)=>word(c,1225+i*84,84,'#ffffff',0,1.5));
  g.globalAlpha=.9;},tex=canvasTexF(1536,216,draw,['SgJua']);
 {const im=new Image();im.onload=()=>{WI.im=im;draw(tex.image.getContext('2d'),1536,216);tex.needsUpdate=true;};im.src='assets/banner_woori.png';}
 const mat=new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide,emissive:0x0b0f30});
 const rope=new THREE.MeshLambertMaterial({color:0xc9b88a});
 [-7.2,7.2].forEach(cx=>{
  const geo=new THREE.PlaneGeometry(W,H,48,6),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),u=x/(W/2);
   p.setZ(i,.045*Math.sin(x*6.2+cx)+.02*Math.sin(x*15+y*9)+.03*(1-u*u)*Math.sin(y*7));     // 앞뒤로 구겨짐
   p.setY(i,y-.07*(1-u*u)+.012*Math.sin(x*11));}                                            // 가운데 처짐
  geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,mat);m.position.set(cx,2.5,51.42);m.rotation.y=Math.PI;m.userData.dyn=1;scene.add(m);
  for(const s of [-1,1]){const rp=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.34,5),rope);rp.position.set(cx+s*(W/2+.07),2.5+.17+.08,51.46);rp.rotation.z=s*.35;rp.userData.dyn=1;scene.add(rp);
   const kn=new THREE.Mesh(new THREE.SphereGeometry(.02,6,5),rope);kn.position.set(cx+s*(W/2+.02),2.5+.1,51.42);kn.userData.dyn=1;scene.add(kn);}
 });}
