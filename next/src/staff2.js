// ===== 🧑‍💼 프런트 직원 다온 (2026-12-27, 다이앤: 데스크를 넓히고 NPC 한 명 더) =====
// 지배인 심 옆(데스크 z 42.6)에 선 두 번째 직원. 단말기를 두드리다가 손님이 오면 고개로 따라보고 가끔 말을 건다.
// 카운터 안쪽이라 걸어서 닿지 않고, 충돌 목록(crowd.js)에도 들어 있다.
const STAFF2=(()=>{const L=Object.assign(defLook(),{n:'',sk:0xe9c29f,ey:0,mo:1,hr:Math.min(2,HAIRS.length-1),hc:0x2e2420,bl:0,tp:1,tc:0x2d5a4c,bt:0,bc:0x22252b,ht:0,ac:0});
 const a=buildAvatar(0xe9c29f,'clothes','mine',L);a.g.position.set(FRONT.st2.x,.36,FRONT.st2.z);a.g.rotation.y=Math.PI/2;
 {const B=a.body,wh=lam(0xfbfaf6),dk=lam(0x1d3d33),bk=lam(0xd8a24a),m=(g,mt,x,y,z,rz,ry)=>{const o=new THREE.Mesh(g,mt);o.position.set(x,y,z);o.rotation.set(0,ry||0,rz||0);B.add(o);return o;};
  const sh=new THREE.SphereGeometry(.335,16,10,Math.PI/2-.36,.72,.62,1.15);const s=m(sh,wh,0,.66,0);s.scale.set(1,1.08,.93);
  for(const k of [-1,1])m(new THREE.BoxGeometry(.075,.34,.02),dk,k*.105,.74,.312,k*.28,k*.3);
  m(new THREE.SphereGeometry(.03,8,6),bk,0,.89,.285);}                                  // 금색 브로치(나비넥타이 대신)
 solid(-11.3,-10.05,0,.36,41.7,43.5,lam(0x7a5a3a));                                    // 카운터가 높아 발판 위에 세움(지배인 심과 같음)
 const tag=nameSprite('🧑‍💼 직원 다온');tag.position.y=1.98;a.g.add(tag);return {a,next:7,t:0,yaw:Math.PI/2,hy:0,hx:0,bow:0,wave:0};})();
const STAFF2_LINES=['어서 오세요~ 노곤이에요','수건은 두 장까지예요','체크인은 심 지배인님이 도와드려요','탕은 서쪽 한옥 탈의실로 가시면 돼요','엘리베이터는 로비 안쪽이에요','잠깐 담그고 가세요~'];
function staffFrame(dt){const S=STAFF2,a=S.a,p=a.g.position;if(level!==0||!started)return;
 const dx=pos.x-p.x,dz=pos.z-p.z,d=Math.hypot(dx,dz);if(d>30)return;S.t+=dt;
 animWalk(a,false,dt);
 let yaw=Math.PI/2,hy=0,hx=0,L=0,R=0,bow=0;
 if(d<9){let e=Math.atan2(dx,dz)-Math.PI/2;e=Math.max(-1.5,Math.min(1.5,Math.atan2(Math.sin(e),Math.cos(e))));yaw+=e*.35;hy=e*.65;hx=.06;}
 if(S.wave>0){S.wave-=dt;R=-2.6;a.arms[1].rotation.z=.25+Math.sin(S.t*11)*.35;hx=.05;}
 else{a.arms[1].rotation.z=.25;const k=S.t*9;L=-.55+Math.sin(k)*.08;R=-.55+Math.sin(k+2.2)*.08;if(d>=9)hx=.28;} // 평소엔 단말기를 내려다보며 타닥타닥
 let e=yaw-S.yaw;S.yaw+=e*Math.min(1,dt*9);a.g.rotation.y=S.yaw;const s=Math.min(1,dt*10);
 S.hy+=(hy-S.hy)*s;S.hx+=(hx-S.hx)*s;const B=a.nx&&a.nx.hb;if(B){B.rotation.y=S.hy;B.rotation.x=S.hx;}
 a.arms[0].rotation.x+=(L-a.arms[0].rotation.x)*s;a.arms[1].rotation.x+=(R-a.arms[1].rotation.x)*s;
 S.next-=dt;if(S.next<0){S.next=rnd(16,32);if(d<9){bubbleAt(p.x,2.45,p.z,STAFF2_LINES[(Math.random()*STAFF2_LINES.length)|0]);voice([['a',.1],['e',.12],['o',.12],['yo',.3]],rnd(165,185),.12*(1-d/9),0);if(d<5)S.wave=1.6;}}}
