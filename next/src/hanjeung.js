// ===== 🔥 한증막 (2026-12-23 다이앤): 숲속 노천탕 옆 황토 돔. 달궈진 돌에 물을 부으면 「치이익」 =====
const HJ={x:-47.5,z:-72.5,r:3.1,cool:0,puff:[],arm:0};
{const toPool=Math.atan2(-64-HJ.z,-60-HJ.x); // 문은 큰 탕 쪽
 HJ.door=toPool;const g=new THREE.Group();g.position.set(HJ.x,0,HJ.z);g.rotation.y=-toPool;scene.add(g); // 그룹 안에서는 +x가 문
 const gap=1.3;
 const clay=lam(0xb06a3c,{side:THREE.DoubleSide,flatShading:true}),dark=lam(0x5a3a24);
 const dome=new THREE.Mesh(new THREE.SphereGeometry(HJ.r,24,12,Math.PI+gap/2,Math.PI*2-gap,0,Math.PI/2),clay);g.add(dome);blockers.push(dome);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,.3,14),dark);cap.position.y=HJ.r;g.add(cap);
 // 문틀
 const dx=Math.cos(gap/2)*HJ.r,dz=Math.sin(gap/2)*HJ.r;for(const k of [-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.22,2.3,.22),dark);p.position.set(dx,1.15,k*dz);g.add(p);}
 const lt=new THREE.Mesh(new THREE.BoxGeometry(.26,.22,dz*2+.4),dark);lt.position.set(dx,2.35,0);g.add(lt);
 // 바닥 멍석
 const mat=new THREE.Mesh(new THREE.CircleGeometry(HJ.r-.15,28),lam(0xc2a05e));mat.rotation.x=-Math.PI/2;mat.position.y=.03;g.add(mat);
 const world=(lx,lz)=>{const c=Math.cos(toPool),s=Math.sin(toPool);return [HJ.x+lx*c-lz*s,HJ.z+lx*s+lz*c];};
 // 충돌(문 자리만 비움)
 for(let a=gap/2+.1;a<Math.PI*2-gap/2-.05;a+=.2){const [x,z]=world(Math.cos(a)*HJ.r,Math.sin(a)*HJ.r);circles.push({x,z,r:.3,lv:0});}
 // 돌 화덕(안쪽 벽 앞)
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.75,.85,.55,14),lam(0x6a6460));base.position.set(-1.7,.28,0);g.add(base);
 const hot=new THREE.MeshLambertMaterial({color:0x4a4440,emissive:0x8a2a0a});
 for(let i=0;i<22;i++){const s=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.13,.22),0),hot);const a=rnd(0,6.28),d=rnd(0,.55);s.position.set(-1.7+Math.cos(a)*d,.62+(.55-d)*.35+rnd(0,.08),Math.sin(a)*d);s.rotation.set(rnd(0,3),rnd(0,3),0);g.add(s);}
 [HJ.sx,HJ.sz]=world(-1.7,0);circles.push({x:HJ.sx,z:HJ.sz,r:.8,lv:0});
 // 물통과 바가지
 const bk=new THREE.Mesh(new THREE.CylinderGeometry(.28,.24,.42,16,1,true),lam(0xb08a5a,{side:THREE.DoubleSide}));bk.position.set(-.9,.21,1.15);g.add(bk);
 const wt=new THREE.Mesh(new THREE.CircleGeometry(.26,16),lam(0x8fc4d0));wt.rotation.x=-Math.PI/2;wt.position.set(-.9,.34,1.15);g.add(wt);
 const la=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.6,8),dark);la.position.set(-.8,.55,1.15);la.rotation.z=-.5;g.add(la);
 // 앉는 자리(양옆 벽 앞, 가운데를 보고)
 for(const [lx,lz] of [[-.5,-2.2],[.8,-2.1],[-.2,2.25],[.9,2.1]]){const [x,z]=world(lx,lz);const [cx,cz]=world(lx*.5,0);const m=new THREE.Mesh(new THREE.BoxGeometry(.6,.08,.6),lam(0x8a3a2a));m.position.set(lx,.07,lz);g.add(m);SEATS.push({x,z,ry:Math.atan2(cx-x,cz-z),y:0,top:.11,flat:1});}
 const glow=new THREE.PointLight(0xff7a30,1.3,9,1.8);glow.position.set(HJ.sx,1.6,HJ.sz);scene.add(glow);
 // 간판(문 위)
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.45),litSign('🔥 한증막','#6a2a14','#ffe0b0',440,116,62));sg.position.set(dx+.16,2.72,0);sg.rotation.y=Math.PI/2;g.add(sg);
 for(let i=0;i<22;i++)HJ.puff.push({s:mkSprite(),t:9,d:0,x:0,z:0});
 const b=document.createElement('button');b.className='btn hi ctx';b.id='pourBtn';b.textContent='💧 돌에 물 붓기';$('peelBtn').after(b);b.onclick=hjPour;}
function hjInside(){return level===0&&Math.hypot(pos.x-HJ.x,pos.z-HJ.z)<HJ.r-.1;}
function hjPour(){if(HJ.cool>0||!hjInside())return;HJ.cool=3.2;HJ.arm=1;
 if(!sfxPlay(Math.random()<.5?'pour1':'pour2',.8))saunaHiss();
 popText('치이이익— 뜨거운 김이 확 올라온다');
 HJ.puff.forEach(p=>{p.t=-rnd(0,.5);p.d=rnd(1.8,3);p.x=HJ.sx+rnd(-.35,.35);p.z=HJ.sz+rnd(-.35,.35);p.vx=rnd(-.5,.5);p.vz=rnd(-.5,.5);});}
let hjWas=false;
function hjFrame(dt){const inside=hjInside();if(HJ.cool>0)HJ.cool-=dt;
 if(inside!==hjWas){hjWas=inside;if(inside)popText('🔥 한증막 · 뜨끈뜨끈하다');}
 $('pourBtn').classList.toggle('show',inside&&!lying&&HJ.cool<=0&&Math.hypot(pos.x-HJ.sx,pos.z-HJ.sz)<2.6);
 if(HJ.arm>0){HJ.arm-=dt;me.arms[1].rotation.x=-1.6*Math.sin(Math.max(0,HJ.arm)*Math.PI);}
 for(const p of HJ.puff){if(p.t>=p.d){p.s.material.opacity=0;continue;}p.t+=dt;if(p.t<0)continue;const k=p.t/p.d;
  p.s.position.x=p.x+p.vx*p.t;p.s.position.y=.9+1.7*k;p.s.position.z=p.z+p.vz*p.t;p.s.scale.setScalar(.6+1.6*k);p.s.material.opacity=Math.max(0,Math.sin(k*Math.PI))*.55;}}
