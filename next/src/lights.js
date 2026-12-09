// ===== 💡 점광원 줄이기 (2026-12-09 성능) =====
// 장면에 점광원이 27개 넘게 있으면 모든 재질 셰이더가 전부를 계산해서 무거움(특히 휴대폰).
// → 진짜 PointLight는 8개만 두고, 원래 불빛들은 「가상 불빛」으로 바꿔 0.4초마다 내 근처 8개를 골라 진짜 불빛에 옮겨 담음.
// 원래 불빛 물체는 그대로 남아 있어서 다른 코드가 intensity를 바꾸면(밤 불빛 등) 그대로 따라감. 나중에 생기는 불빛(모형 등)도 2초마다 거둬들임.
const LMG={real:[],virt:[],t:0,scan:0,N:8};
for(let i=0;i<LMG.N;i++){const l=new THREE.PointLight(0xffffff,0,1,2);l.position.set(0,-500,0);scene.add(l);LMG.real.push(l);}
function lmgScan(){const found=[];scene.traverse(o=>{if(o.isPointLight&&!LMG.real.includes(o))found.push(o);});
 found.forEach(o=>{const p=new THREE.Vector3();o.getWorldPosition(p);o.parent.remove(o);LMG.virt.push({o,p});});}
lmgScan();
function lightsFrame(dt){LMG.scan-=dt;if(LMG.scan<=0){LMG.scan=2;lmgScan();}
 LMG.t-=dt;if(LMG.t>0)return;LMG.t=.4;const me3=new THREE.Vector3(pos.x,levelY(level)+1.5,pos.z);
 const cand=LMG.virt.filter(v=>v.o.intensity>.001&&v.o.visible).map(v=>({v,d:v.p.distanceTo(me3)-Math.min(v.o.distance||20,20)*.35})).sort((a,b)=>a.d-b.d);
 LMG.real.forEach((r,i)=>{const c=cand[i];if(!c){r.intensity=0;return;}const o=c.v.o;r.color.copy(o.color);r.intensity=o.intensity;r.distance=o.distance;r.decay=o.decay;r.position.copy(c.v.p);});}
