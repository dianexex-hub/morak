// ===== 🔊 녹음 효과음 (2026-12-23 다이앤이 골라 준 소리, 출처: docs/LICENSES_SOUNDS.md) =====
// assets/sfx/*.mp3 는 소리가 처음 켜질 때 받아 옴. 못 받으면 예전 합성음으로(함수가 false를 돌려줌).
const SFX={buf:{},loop:{},asked:false};
function sfxLoad(){if(SFX.asked||!AC)return;SFX.asked=true;
 ['spout','slide','shower','soak','boil','fall','pour1','pour2','steam'].forEach(n=>fetch('assets/sfx/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();})
  .then(a=>new Promise((ok2,no)=>AC.decodeAudioData(a,ok2,no))).then(b=>{SFX.buf[n]=b;}).catch(()=>{}));}
function sfxPlay(n,vol){if(!ok()||!SFX.buf[n])return false;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SFX.buf[n];g.gain.value=vol;s.connect(g);g.connect(master);s.start();return true;}
// 이어지는 소리: 매번 원하는 크기를 넘겨 주면 부드럽게 따라감. 처음 들릴 때 한 번만 재생을 시작.
function sfxLoop(n,vol,dry){const b=SFX.buf[n];if(!AC||!b)return false;let L=SFX.loop[n];
 if(!L){if(vol<=0)return true;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=b.duration-.06;g.gain.value=0;s.connect(g);g.connect(dry?master:soakLP);s.start(0,.06);L=SFX.loop[n]=g;}
 L.gain.setTargetAtTime(vol,AC.currentTime,.3);return true;}
