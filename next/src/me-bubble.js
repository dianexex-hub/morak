const me=buildAvatar(myColor,'clothes','mine',myLook);
const pops=[];
const bubbleTexCache={};
function bubbleTex(txt){if(bubbleTexCache[txt])return bubbleTexCache[txt];return bubbleTexCache[txt]=canvasTex(256,128,(g)=>{g.fillStyle='rgba(255,255,255,.93)';g.beginPath();if(g.roundRect)g.roundRect(8,8,240,84,40);else g.rect(8,8,240,84);g.fill();g.beginPath();g.moveTo(112,90);g.lineTo(128,118);g.lineTo(144,90);g.fill();g.fillStyle='#3a2f2a';let fs=44;g.font=`bold ${fs}px "HsGlidingSerif", serif`;while(g.measureText(txt).width>222&&fs>16){fs-=2;g.font=`bold ${fs}px "HsGlidingSerif", serif`;}g.textAlign='center';g.textBaseline='middle';g.fillText(txt,128,52);});}
function bubbleAt(x,y,z,word){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bubbleTex(word),transparent:true,depthWrite:false,fog:false}));s.scale.set(1.1,.55,1);s.position.set(x,y,z);scene.add(s);pops.push({s,life:0,y0:y});}
function guestSay(G){if(!G.a.g.visible)return;const p=G.a.g.position;const word=sayWords[(Math.random()*sayWords.length)|0];
 if(lvOf(p.y)!==level)return;
 bubbleAt(p.x,p.y+(G.pose==='lie'?1:1.95),p.z,word);
 const d=p.distanceTo(me.g.position);if(d<40){const v=new THREE.Vector3().subVectors(p,camera.position).normalize();const pan=v.x*Math.cos(camYaw)-v.z*Math.sin(camYaw);ahSound(G.pitch,Math.max(0,1-d/40)*.2,pan);}}

