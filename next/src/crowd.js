// ===== 사람끼리 충돌 =====
// 나·온라인 손님·NPC(돌아다니는 손님·아이·탕 손님)가 서로 통과하지 못하게.
// 나: collide()에서 다른 사람 둘레를 밀려남. 온라인 손님은 각자 화면에서 똑같이 막히므로 서로 겹치지 않음.
// NPC: 공유 시계로 같은 길을 돌기 때문에 길 자체는 그대로 두고, 내 화면에서만 나·다른 NPC와 겹치면 옆으로 비켜 보이게 함.
const CROWD_R=.3,CROWD_KID=.2;
function crowdList(){
 const L=[];
 NET.peers.forEach(p=>{if(lvOf(p.t.y)===level)L.push([p.a.g.position.x,p.a.g.position.z,CROWD_R,null]);});
 if(level===0)walkers.forEach(w=>L.push([w.a.g.position.x,w.a.g.position.z,w.kid?CROWD_KID:CROWD_R,w]));
 if(level===0)(typeof DINERS!=='undefined'?DINERS:[]).forEach(d=>{if(d.a.g.visible)L.push([d.a.g.position.x,d.a.g.position.z,CROWD_R,null]);});   // 우걱우걱 손님
 if(level===0&&typeof STAFF2!=='undefined')L.push([STAFF2.a.g.position.x,STAFF2.a.g.position.z,CROWD_R,null]);   // 프런트 직원
 guests.forEach(g=>{if(g.pose==='lie'||!g.a.g.visible)return;const q=g.a.g.position;if(lvOf(q.y)===level)L.push([q.x,q.z,CROWD_R,null]);});
 if(level===0)PAX.forEach(p=>{if(p.a.g.visible)L.push([p.a.g.position.x,p.a.g.position.z,CROWD_R,null]);}); // 전동차 타고 내리는 손님
 return L;
}
function pushPeople(nx,nz){
 for(const [x,z,r] of crowdList()){const dx=nx-x,dz=nz-z,d=Math.hypot(dx,dz),rr=r+CROWD_R;
  if(d<rr){if(d<1e-4){nx=x+rr;continue;}const k=rr/d;nx=x+dx*k;nz=z+dz*k;}}
 return [nx,nz];
}
// 매 프레임 NPC 위치를 정한 뒤 부름: 나와 다른 NPC에게서 비켜 섬(보이는 위치만, 부드럽게)
function npcAvoid(dt){
 const ws=walkers;
 for(let i=0;i<ws.length;i++){const w=ws[i],q=w.a.g.position,r=w.kid?CROWD_KID:CROWD_R;
  let ox=0,oz=0;
  const others=[[pos.x,pos.z,CROWD_R,level===0]];
  NET.peers.forEach(p=>others.push([p.a.g.position.x,p.a.g.position.z,CROWD_R,lvOf(p.t.y)===0]));
  for(let j=0;j<ws.length;j++)if(j!==i){const o=ws[j].a.g.position;others.push([o.x,o.z,ws[j].kid?CROWD_KID:CROWD_R,true]);}
  for(const [x,z,ro,on] of others){if(!on)continue;const dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz),rr=r+ro+.05;
   if(d<rr){const s=d<1e-4?1:d;ox+=dx/s*(rr-d);oz+=dz/s*(rr-d);if(d<1e-4)ox+=rr;}}
  w.off=w.off||{x:0,z:0};const k=Math.min(1,dt*10);w.off.x+=(ox*1.1-w.off.x)*k;w.off.z+=(oz*1.1-w.off.z)*k;   // 부드럽게 비켜서고 돌아옴
  q.x+=w.off.x;q.z+=w.off.z;
 }
}
