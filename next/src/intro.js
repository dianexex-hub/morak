// ===== 인트로 B/C 무작위 =====
// 접속할 때마다 B(밤 노천탕) / C(동네 목욕탕 카운터) 중 하나. ?intro=b 또는 ?intro=c 로 고정 가능(시험용).
(function(){
  const q=(new URLSearchParams(location.search).get('intro')||'').toUpperCase();
  const v=(q==='B'||q==='C')?q:(Math.random()<.5?'B':'C');
  const it=document.getElementById('intro');
  it.className='v'+v;
  document.getElementById('enter').textContent=v==='C'?'표 받기':'들어가기';
  const fit=()=>{let s=Math.min(innerWidth/1280,innerHeight/720);if(innerWidth<innerHeight)s=Math.max(s,innerWidth/700);it.style.setProperty('--is',s);};
  fit();addEventListener('resize',fit);
})();
