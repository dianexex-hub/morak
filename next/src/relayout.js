// ===== 🗺 마당 탕 구역별 재배치 (2026-12-09, 다이앤 「둘 다」) =====
// 뜨거운 탕은 서쪽(수건 게이트 쪽), 노는 탕은 동쪽, 차가운 탕은 본채 앞.
//  히노키탕 42℃ (15,-8) → 서쪽 (-28.6,-7) · 바나나우유탕 (-28.6,-7) → 동쪽 (15,-8) · 얼음 냉탕 (16,19.5) → 본채 앞 (-4,20.5)
// 각 탕 둘레 상자 안의 물건(물·테·간판·소품·손님·충돌)을 통째로 옮김. 바위(rocks.js)·합치기(perf.js)보다 먼저 돌아야 함.
{const MOVES=[
  {n:'히노키탕',box:[10.6,19.6,-12.6,-3.4],to:[-28.6,-7]},
  {n:'바나나우유탕',box:[-33.6,-23.2,-11.6,-3.6],to:[15,-8]},
  {n:'얼음 냉탕',box:[12.6,19.6,16,23.2],to:[-4,20.5]},
 ];
 const inB=(b,x,z)=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3];
 const plan=MOVES.map(M=>{const p=pools.find(q=>q.name===M.n);return p?{M,p,dx:M.to[0]-p.x,dz:M.to[1]-p.z,objs:[],cs:[],bs:[],st:[],sp:[]}:null;}).filter(Boolean);
 // 먼저 모두 골라 두고(서로 자리를 바꾸므로) 나중에 한꺼번에 옮김
 const bb=new THREE.Box3(),c=new THREE.Vector3();
 scene.children.forEach(o=>{if(o.isLight&&!o.position)return;if(o===ROOF.g)return;bb.setFromObject(o);if(bb.isEmpty())return;bb.getCenter(c);if(c.y>8||bb.max.x-bb.min.x>14||bb.max.z-bb.min.z>14)return;
  const P=plan.find(P=>inB(P.M.box,c.x,c.z));if(P)P.objs.push(o);});
 plan.forEach(P=>{const b=P.M.box;
  circles.forEach(q=>{if(q.lv===0&&inB(b,q.x,q.z))P.cs.push(q);});
  boxes.forEach(q=>{if((q.lv===0||q.lv===undefined)&&inB(b,(q.x0+q.x1)/2,(q.z0+q.z1)/2)&&q.x1-q.x0<14)P.bs.push(q);});
  steam.forEach(s=>{if(s.p===P.p)P.st.push(s);});
  (typeof spouts!=='undefined'?spouts:[]).forEach(s=>{if(inB(b,s.x,s.z))P.sp.push(s);});});
 plan.forEach(P=>{const {dx,dz}=P;P.objs.forEach(o=>{o.position.x+=dx;o.position.z+=dz;});P.cs.forEach(q=>{q.x+=dx;q.z+=dz;});P.bs.forEach(q=>{q.x0+=dx;q.x1+=dx;q.z0+=dz;q.z1+=dz;});
  P.st.forEach(s=>{s.x+=dx;s.z+=dz;});P.sp.forEach(s=>{s.x+=dx;s.z+=dz;});P.p.x+=dx;P.p.z+=dz;});
 // 냉탕 앞 표지
 nbSign(-.6,17.2,[-4,20.5],['🧊 차가운 탕','얼음 냉탕 16℃ · 본채 앞','온탕(서쪽)에서 데우고','여기서 30초!'],'#f0f8ff','#2f78a8');}
