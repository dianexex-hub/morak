// ===== 🟩 키오스크 체크인 = 로딩 시간 (2026-12-09) =====
// 모형·텍스처는 키오스크를 하는 동안 뒤에서 받음. 덜 받았으면 키오스크 단계 탭 위에 초록 진행 막대(다 받으면 숨김).
// 「입장하기」를 눌렀는데 덜 받았으면 막대가 다 찰 때까지 기다렸다가 들어감.
const LDB={done:0,total:0};
THREE.DefaultLoadingManager.onStart=(u,l,t)=>{LDB.done=l;LDB.total=t;ldbDraw();};
THREE.DefaultLoadingManager.onProgress=(u,l,t)=>{LDB.done=l;LDB.total=t;ldbDraw();};
THREE.DefaultLoadingManager.onLoad=()=>{LDB.done=LDB.total;ldbDraw();};
THREE.DefaultLoadingManager.onError=(u)=>{LDB.done++;ldbDraw();};
{const s=$('kSteps');if(s){const b=document.createElement('div');b.id='kLoad';b.style.cssText='height:6px;border-radius:3px;background:rgba(0,0,0,.12);margin:0 0 6px;overflow:hidden;display:none';
 b.innerHTML='<div style="height:100%;width:0;background:#3ec46d;transition:width .4s"></div>';s.parentNode.insertBefore(b,s);}}
function ldbReady(){return LDB.total===0||LDB.done>=LDB.total;}
function ldbDraw(){const b=$('kLoad');if(!b)return;b.style.display=ldbReady()?'none':'block';b.firstChild.style.width=(LDB.total?100*LDB.done/LDB.total:0)+'%';}
