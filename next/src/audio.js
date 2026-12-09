// ================= audio (all synthesized) =================
let AC=null,master,soakLP,wfGain,bigGain,ambGain,windGain,humGain,fanGain,trickGain,hissGain,noiseBuf,soundOn=true;
function initAudio(){
 try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
 master=AC.createGain();master.gain.value=.9;soakLP=AC.createBiquadFilter();soakLP.type='lowpass';soakLP.frequency.value=16000;master.connect(soakLP);soakLP.connect(AC.destination);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate);const d=noiseBuf.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=w*.35+b*3;}
 const mk=(type,f,q,g,dest)=>{const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=AC.createGain();gn.gain.value=g;s.connect(fl);fl.connect(gn);gn.connect(dest||soakLP);s.start();gn.__f=fl;return gn;};
 ambGain=mk('lowpass',650,1.2,.17);wfGain=mk('lowpass',1500,.6,0);bigGain=mk('lowpass',480,.5,0);windGain=mk('lowpass',260,.7,.025);
 const amf=ambGain.__f;const l1=AC.createOscillator(),l1g=AC.createGain();l1.frequency.value=.23;l1g.gain.value=220;l1.connect(l1g);l1g.connect(amf.frequency);l1.start();
 const l2=AC.createOscillator(),l2g=AC.createGain();l2.frequency.value=.11;l2g.gain.value=.05;l2.connect(l2g);l2g.connect(ambGain.gain);l2.start();
 humGain=mk('bandpass',140,2,0,master);fanGain=mk('bandpass',260,.9,0,master);trickGain=mk('bandpass',2600,1.4,0);hissGain=mk('highpass',3800,.7,0,master);
 const fl=AC.createOscillator(),flg=AC.createGain();fl.frequency.value=17;flg.gain.value=0;fl.connect(flg);flg.connect(fanGain.gain);fl.start();fanGain.__lfo=flg;
}
const S={}; // synthesized sound library
S.tone=(f,t0,dur,vol,type='sine',dest)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(dest||master);o.start(t0);o.stop(t0+dur+.05);return o;};
S.noise=(t0,dur,vol,type,f,q=1)=>{const s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(fl);fl.connect(g);g.connect(master);s.start(t0,Math.random()*2,dur+.05);};
const ok=()=>AC&&soundOn;
function bloop(vol,low){if(!ok())return;const t=AC.currentTime+Math.random()*.02,o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;
 o.type='sine';const f=low?rnd(110,200):rnd(170,420),dur=rnd(.06,.13);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*rnd(1.6,2.3),t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.12);o.connect(lp);lp.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.15);}
function burble(vol,n,low){for(let k=0;k<n;k++)setTimeout(()=>bloop(vol*rnd(.5,1),low),k*rnd(40,110));}
function crackle(vol){if(!ok())return;S.noise(AC.currentTime,.04,vol,'highpass',2500);}
const VOW={a:[800,1220],o:[450,800],i:[300,2300],u:[350,800],eu:[350,1400],e:[500,1900],yo:[420,900]};
function voice(syls,pitch,vol,pan,rise){ // syls:[vowel,dur]
 if(!ok()||vol<=0)return 0;const t=AC.currentTime;let T=t;const o=AC.createOscillator();o.type='sawtooth';const out=AC.createGain();out.gain.setValueAtTime(0,t);
 const f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter();[f1,f2].forEach(f=>{f.type='bandpass';f.Q.value=8;});
 syls.forEach(([v,d],i)=>{const F=VOW[v];f1.frequency.setValueAtTime(F[0],T);f2.frequency.setValueAtTime(F[1],T);const p=pitch*(1+.06*Math.sin(i*1.7))*(rise&&i===syls.length-1?1:1);
  o.frequency.setValueAtTime(p,T);if(rise&&i===syls.length-1)o.frequency.linearRampToValueAtTime(p*1.45,T+d);
  out.gain.linearRampToValueAtTime(vol,T+.03);out.gain.setValueAtTime(vol,T+d-.04);out.gain.linearRampToValueAtTime(vol*.15,T+d);T+=d;});
 out.gain.linearRampToValueAtTime(.0001,T+.08);
 const g1=AC.createGain(),g2=AC.createGain();g1.gain.value=2.4;g2.gain.value=1.4;o.connect(f1);o.connect(f2);f1.connect(g1);f2.connect(g2);g1.connect(out);g2.connect(out);
 let node=out;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));out.connect(p);node=p;}
 node.connect(master);o.start(t);o.stop(T+.15);return T-t;}
function ahSound(pitch,vol,pan){
 if(!ok()||vol<=0)return;const t=AC.currentTime;
 const o=AC.createOscillator();o.type='sawtooth';
 o.frequency.setValueAtTime(pitch*.95,t);o.frequency.linearRampToValueAtTime(pitch*1.12,t+.26);
 o.frequency.setValueAtTime(pitch*1.28,t+.33);o.frequency.exponentialRampToValueAtTime(pitch*.86,t+1.25);
 const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=5.5;lg.gain.value=0;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(pitch*.02,t+.7);lfo.connect(lg);lg.connect(o.frequency);
 const out=AC.createGain(),g=out.gain;
 g.setValueAtTime(0,t);g.linearRampToValueAtTime(vol,t+.05);g.setValueAtTime(vol,t+.25);g.linearRampToValueAtTime(vol*.12,t+.3);
 g.linearRampToValueAtTime(vol*1.1,t+.36);g.setValueAtTime(vol*1.05,t+.75);g.exponentialRampToValueAtTime(.0001,t+1.4);
 [[450,780],[800,1220],[2600,2600]].forEach((F,idx)=>{const bp=AC.createBiquadFilter();bp.type='bandpass';bp.Q.value=idx===2?10:8;
  bp.frequency.setValueAtTime(F[0],t);bp.frequency.setValueAtTime(F[0],t+.29);bp.frequency.linearRampToValueAtTime(F[1],t+.36);
  const ga=AC.createGain();ga.gain.value=[1,.6,.18][idx]*2.4;o.connect(bp);bp.connect(ga);ga.connect(out);});
 [[t,.05,3200,.5],[t+.3,.03,1800,.7]].forEach(([ct,cd,cf,ca])=>{const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=cf;f.Q.value=2;const cg=AC.createGain();cg.gain.setValueAtTime(0,ct);cg.gain.linearRampToValueAtTime(vol*ca,ct+.008);cg.gain.exponentialRampToValueAtTime(.0001,ct+cd);s.connect(f);f.connect(cg);cg.connect(out);s.start(ct,Math.random()*2,cd+.02);});
 let node=out;if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan||0));out.connect(p);node=p;}
 node.connect(master);o.start(t);lfo.start(t);o.stop(t+1.5);lfo.stop(t+1.5);
}
function gulp(delay=1.05){if(!ok())return;for(let i=0;i<4;i++){const t=AC.currentTime+delay+i*.32,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(85,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(master);o.start(t);o.stop(t+.2);}}
function splash(){burble(.13,9,true);setTimeout(()=>burble(.09,6),250);}
function knockSnd(){if(!ok())return;for(let i=0;i<3;i++){const t=AC.currentTime+i*.24;S.noise(t,.09,.6,'lowpass',420,1.2);const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(70,t+.1);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(master);o.start(t);o.stop(t+.16);}}
function dingdong(){if(!ok())return;const t=AC.currentTime;[[659.3,0],[523.3,.55]].forEach(([f,d])=>{S.tone(f,t+d,1.6,.22);S.tone(f*2,t+d,.8,.05);});}
function beepSnd(){if(!ok())return;S.tone(2100,AC.currentTime+.42,.12,.08,'square');}
function chimeSnd(vol){if(!ok())return;const t=AC.currentTime;const f=[1320,1480,1760,1980,1175][(Math.random()*5)|0];[[1,1],[2.76,.45],[5.4,.22],[8.93,.1]].forEach(([m,a])=>S.tone(f*m,t,2.6/m+.4,vol*a));}
function awkwardSnd(){if(!ok())return;const t=AC.currentTime;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(master);
 [[311,0,.32],[294,.36,.32],[277,.72,.32],[262,1.08,1.1]].forEach(([f,d,du],i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t+d);if(i===3){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=6;lg.gain.value=7;l.connect(lg);lg.connect(o.frequency);l.start(t+d);l.stop(t+d+du);}
  g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.16,t+d+.04);g.gain.setValueAtTime(.16,t+d+du-.08);g.gain.exponentialRampToValueAtTime(.0001,t+d+du);o.connect(g);g.connect(lp);o.start(t+d);o.stop(t+d+du+.05);});}
function crunch(){if(!ok())return;for(let i=0;i<5;i++)S.noise(AC.currentTime+.9+i*.18+rnd(0,.05),.07,.35,'bandpass',rnd(1800,3200),1.5);}
function giggle(pan,vol){voice([['i',.09],['i',.09],['i',.09],['a',.18]],rnd(420,520),vol,pan,true);}

// ===== 날개채 효과음 (2026-12-09) =====
function gateSnd(){if(!ok())return;const t=AC.currentTime;S.tone(1850,t,.11,.09,'square');S.noise(t+.12,.07,.35,'bandpass',900,2);}           // 개찰구 「삑」 + 플랩 「척」
function wipeSnd(){if(!ok())return;const t=AC.currentTime;for(let i=0;i<3;i++)S.noise(t+i*.19,.16,.22,'bandpass',1800+i*300,.8);}     // 수건 「슥슥」
function begSnd(){if(!ok())return;const t=AC.currentTime;S.tone(660,t,.14,.12,'triangle');S.tone(880,t+.13,.22,.12,'triangle');}      // 「한 장만 더~」
function saunaHiss(){if(!ok())return;const t=AC.currentTime;S.noise(t,1.5,.28,'highpass',3200,.7);S.noise(t,.5,.15,'bandpass',600,1);} // 돌에 물 붓기 「치이익」
// ---- 2026-12-09 먹거리·휴식존 효과음 (직접 합성) ----
function pourSnd(){if(!ok())return;const t=AC.currentTime;S.noise(t,1.6,.18,'bandpass',1400,3);for(let i=0;i<8;i++)S.tone(500+i*60,t+i*.18,.12,.03);}            // 뜨거운 물 쪼르륵
function slurpSnd(){if(!ok())return;const t=AC.currentTime;for(let i=0;i<3;i++)S.noise(t+i*.35,.28,.3,'bandpass',900+i*250,4);}                                // 후루룩
function buzzSnd(){if(!ok())return;const t=AC.currentTime;for(let i=0;i<6;i++){S.tone(95,t+i*.16,.12,.22,'square');S.noise(t+i*.16,.1,.12,'lowpass',260,1);}}      // 진동벨 드르륵
function traySnd(){if(!ok())return;const t=AC.currentTime;S.noise(t,.06,.4,'bandpass',2600,2);S.tone(1900,t,.25,.04,'triangle');S.tone(2850,t+.02,.2,.03,'triangle');} // 쟁반 탁 · 수저 짤그랑
function sizzleSnd(){if(!ok())return;S.noise(AC.currentTime,1.4,.2,'highpass',2600,.6);}                                                                      // 돌솥 치이익
function punchSnd(){if(!ok())return;const t=AC.currentTime;S.noise(t,.18,.7,'lowpass',260,1);S.tone(70,t,.25,.35);}                                              // 펀치 퍽
function clawSnd(){if(!ok())return;const t=AC.currentTime;[1320,1660,1980].forEach((f,i)=>S.tone(f,t+i*.1,.2,.06,'square'));}                                 // 인형뽑기 띠링
function coinSnd(){if(!ok())return;const t=AC.currentTime;S.tone(2400,t,.25,.07,'triangle');S.tone(3200,t+.07,.3,.05,'triangle');}                              // 동전 짤랑
function waterSnd(){if(!ok())return;const t=AC.currentTime;for(let i=0;i<6;i++)S.tone(320+Math.random()*120,t+i*.13,.1,.06);}                                    // 정수기 꼴꼴
function windBell(){if(!ok())return;const t=AC.currentTime;[2093,2637,3136].forEach((f,i)=>{S.tone(f,t+i*.35,2.4,.05);S.tone(f*2.76,t+i*.35,.8,.012);});}        // 풍경
function massHum(k){if(!ok())return;const t=AC.currentTime;if(k==='air')S.noise(t,.6,.2,'bandpass',500,1.5);else S.tone(k==='warm'?110:150,t,.8,.06,'sawtooth');}
