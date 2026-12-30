// ===== 🚂 U자 기차 마을: 구역 정의 (2026-12-22 다이앤 「c 좋다」) =====
// 출발역 마당(A) · 숲속 노천탕(B) · 폭포 전망탕(C) · 장터 거리(D)를 떨어뜨려 놓고, 가운데 풍경 연못을 도는 전동차로 오감.
// 물건은 예전 자리에서 만들어진 뒤 relayout.js가 아래 ZMOVE대로 통째로 옮김. 꾸밈은 zones.js, 기차는 train.js.
const ZMOVE={D:[54,-6],sauna:[-47,-58],main:{at:[0,-7],to:[-60,-64],k:9.5/7}}; // 장터 묶음 옮김 / 사우나채 옮김 / 큰 노천탕(반지름 7→9.5)
const ZNAME={A:'출발역 마당',B:'숲속 노천탕',C:'폭포 전망탕',D:'장터 거리',T:'노곤 소극장'};
// 걸어 다닐 수 있는 곳: r=[x0,x1,z0,z1] 네모, e=[cx,cz,rx,rz] 타원. 한옥 안은 campusZone
const ZSHAPE=[
 {n:'A',r:[-33.4,33.4,-4.5,27.5]},{n:'A',r:[-33.4,-24.9,-33.4,-4]},
 {n:'B',e:[-64,-66,28.5,27.5]},{n:'B',r:[-44,-35.1,-58.5,-49.5]},
 {n:'C',r:[-14,46,-80,-46.5]},{n:'C',r:[-1.5,13.5,-47.5,-45.7]},
 {n:'D',r:[53.5,88.5,-38,28]},{n:'D',r:[50.3,54.5,-21.5,-10.5]},
 {n:'D',r:[53.5,88.5,27.9,35.2]},{n:'T',r:[61.6,84.4,35,73.4]}]; // 2026-12-27 장터 끝 광장 + 노곤 소극장 안(hall.js)
const ZPOND={x:3,z:-25,rx:24,rz:17};
// 2026-12-23 다이앤 「역간 길이가 좀 더 길었으면」: 연못 다리 한 바퀴 → 숲 터널 → 언덕 터널로 돌아감(역 사이 약 120·90·124m)
const RAIL_PTS=[[-22.2,12.6],[-22.2,7.2],[-22.2,0.1],[-22.2,-7],[-21.1,-11],[-18.2,-13.9],[-14.2,-15],[-6,-15],[2.2,-15],[5.5,-15.5],[8.5,-17.1],[10.9,-19.5],[12.5,-22.5],[13,-25.8],[13,-26.2],[12.5,-29.5],[10.9,-32.5],[8.5,-34.9],[5.5,-36.5],[2.2,-37],[-6.6,-37],[-15.3,-37],[-24.1,-37],[-27.7,-37.7],[-30.8,-39.8],[-32.9,-42.9],[-33.6,-46.5],[-33.6,-54],[-33.6,-61.5],[-33.6,-62],[-33.6,-62.5],[-33.4,-67.5],[-33.2,-72.5],[-32.2,-76],[-29.6,-78.6],[-26,-79.5],[-25.6,-79.5],[-22,-78.5],[-19.4,-75.9],[-18.4,-72.3],[-18.4,-65.6],[-18.4,-59],[-18.4,-52.3],[-17.3,-48.3],[-14.4,-45.4],[-10.4,-44.3],[-1.7,-44.3],[6.9,-44.3],[15.6,-44.3],[24.2,-44.3],[32.9,-44.3],[41.5,-44.3],[44.9,-45],[47.9,-46.9],[49.8,-49.9],[50.5,-53.3],[50.5,-56.5],[51.5,-60.2],[54.2,-63],[58,-64],[58.5,-64],[62.2,-63],[65,-60.2],[66,-56.5],[66,-53.8],[64.9,-49.6],[62,-46.3],[58.1,-43.7],[54.1,-41.1],[51.3,-38.4],[49.4,-34.9],[48.8,-31.1],[48.8,-24.1],[48.8,-17],[48.8,-10],[48.8,-3],[48.8,2]];
function zoneIn(s,x,z,m=0){if(s.r)return x>s.r[0]-m&&x<s.r[1]+m&&z>s.r[2]-m&&z<s.r[3]+m;const [cx,cz,a,b]=s.e;return ((x-cx)/(a+m))**2+((z-cz)/(b+m))**2<1;}
function zoneShape(x,z){return ZSHAPE.find(s=>zoneIn(s,x,z))||null;}
function zoneSnap(s,x,z){if(s.r)return [Math.max(s.r[0]+.02,Math.min(s.r[1]-.02,x)),Math.max(s.r[2]+.02,Math.min(s.r[3]-.02,z))];
 const [cx,cz,a,b]=s.e,k=Math.hypot((x-cx)/a,(z-cz)/b);return k<.999?[x,z]:[cx+(x-cx)/k*.998,cz+(z-cz)/k*.998];}
function zoneClamp(x,z){if(zoneShape(x,z)){if(Math.abs(x)<=12.2||z<27.5||x>50)return [x,z];}
 if(Math.abs(x)<12.2&&z>=27.5&&z<29)return [x,z]; // 본채 앞면(벽은 collide가 막음)
 let s=zoneShape(pos.x,pos.z);if(s)return zoneSnap(s,x,z);
 let best=null,bd=1e9;for(const q of ZSHAPE){const p=zoneSnap(q,x,z),d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;best=p;}}return best;}
// 2026-12-30 복선: 두 번째 선로는 앞을 볼 때 왼쪽(승강장 바깥). 역에서는 승강장을 사이에 두고 4.9, 역 사이에서는 2.7 떨어짐
const RCURVE=new THREE.CatmullRomCurve3(RAIL_PTS.map(a=>new THREE.Vector3(a[0],0,a[1])),false,'centripetal');RCURVE.arcLengthDivisions=1800;
const RLEN=RCURVE.getLength(),STN_AT=[[-22.2,1.5],[-33.6,-54],[6,-44.3],[48.8,-16]];
const nearestS=(C,L,x,z)=>{let b=0,d=1e9;for(let i=0;i<=3600;i++){const p=C.getPointAt(i/3600),q=Math.hypot(p.x-x,p.z-z);if(q<d){d=q;b=i/3600*L;}}return b;};
const STN_S=STN_AT.map(a=>nearestS(RCURVE,RLEN,a[0],a[1]));
const railGap=s=>{let w=0;for(const q of STN_S){const f=Math.max(0,Math.min(1,(22-Math.abs(s-q))/11));w=Math.max(w,f*f*(3-2*f));}return 2.7+2.2*w;};
const RAIL2_PTS=[];for(let i=0,n=Math.ceil(RLEN/2);i<=n;i++){const u=i/n,p=RCURVE.getPointAt(u),t=RCURVE.getTangentAt(u),d=railGap(u*RLEN);RAIL2_PTS.push([p.x+t.z*d,p.z-t.x*d]);}
// 승강장(레일에서 1.15~3.75, 역 가운데에서 앞뒤 10) · o=레일에서 승강장 쪽, l=진행 방향 → 세상 좌표
const STN_DIR=[[[0,-1],[-1,0]],[[0,-1],[-1,0]],[[1,0],[0,-1]],[[0,1],[1,0]]];
const stnXZ=(i,o,l)=>{const [t,n]=STN_DIR[i],a=STN_AT[i];return [a[0]+t[0]*l+n[0]*o,a[1]+t[1]*l+n[1]*o];};
STN_AT.forEach((a,i)=>{const p=stnXZ(i,-1.9,-10),q=stnXZ(i,6.8,10);ZSHAPE.push({n:'ABCD'[i],r:[Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1])]});});
function railDist(x,z){let d=1e9;for(const P of [RAIL_PTS,RAIL2_PTS])for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(x-ax-dx*t,z-az-dz*t));}return d;}
// 뒷산 소나무를 심어도 되는 자리(구역·연못·레일·건물·절벽을 피함)
const ZPINES=300;
function zoneTreeOk(x,z){if(ZSHAPE.some(s=>zoneIn(s,x,z,3.4))||railDist(x,z)<4.2)return false;
 if((x>-42&&x<-11&&z>-88&&z<-64)||(x>44&&x<74&&z>-73&&z<-51))return false; // 터널이 지나는 언덕(train.js)
 if(((x-ZPOND.x)/(ZPOND.rx+4))**2+((z-ZPOND.z)/(ZPOND.rz+4))**2<1)return false;
 if(Math.abs(x)<36&&z>24)return false;if(x<-32&&x>-49&&z>-40&&z<38)return false;   // 본채·서쪽 한옥
 if(x>-86&&x<-38&&z>-107&&z<-90)return false;if(x>84&&x<102&&z>-14&&z<33)return false; // 옮긴 사우나채·쉼터채
 if(x>-30&&x<42&&z<-79&&z>-104)return false;return Math.hypot(x,z)<128;}                // 폭포 절벽
