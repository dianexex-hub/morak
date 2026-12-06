// ===== 노곤: 그림체 시험 (?style=b / #style=c …) =====
// e 힐링 수채(외곽선 없음, 부드러운 음영, 낮은 대비, 따뜻한 빛) · a 반실사(지금 그대로) · b 손그림 셀(3단 음영 + 외곽선) · c 면 로우폴리(평면 색 + 각진 면) · d 미니어처(장난감 광택 + 틸트시프트)
// 시험용. 주소에 style이 없으면 아무 일도 안 한다.
const NX_STYLE=((location.search+location.hash).match(/style=([abcde])/)||[])[1]||'a';
if(NX_STYLE!=='a'){
 const SEEN=new WeakSet(),AVG=new Map(),HULL_W={b:.045};
 const texAvg=t=>{if(!t||!t.image||!t.image.width)return null;if(AVG.has(t.uuid))return AVG.get(t.uuid);
  const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');let r=null;
  try{x.drawImage(t.image,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let R=0,G=0,B=0;for(let i=0;i<d.length;i+=4){R+=d[i];G+=d[i+1];B+=d[i+2];}
   r=new THREE.Color(R/64/255,G/64/255,B/64/255);}catch(e){}AVG.set(t.uuid,r);return r;};
 const satShader=(m,k)=>{const prev=m.onBeforeCompile,key=prev?prev.toString():'';
  m.onBeforeCompile=(s,r)=>{if(prev)prev(s,r);
   if(NX_STYLE==='b')s.fragmentShader=s.fragmentShader.replace('reflectedLight.directDiffuse = vLightFront;',
    'float nxL=dot(vLightFront,vec3(.299,.587,.114));float nxQ=nxL<.12?.0:(nxL<.45?.42:.85);reflectedLight.directDiffuse = vLightFront*(nxQ/max(nxL,1e-3));');
   if(NX_STYLE==='b')s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\nvec4 texelColor=mapTexelToLinear(texture2D(map,vUv,1.5));{float l=dot(texelColor.rgb,vec3(.299,.587,.114));texelColor.rgb*=(floor(l*5.+.5)/5.+.04)/(l+.04);}diffuseColor*=texelColor;\n#endif');
   else if(NX_STYLE==='e'){s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\nvec4 texelColor=mapTexelToLinear(texture2D(map,vUv,2.2));diffuseColor*=texelColor;\n#endif');
    s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>','{vec3 c=gl_FragColor.rgb;float g=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(g)*vec3(1.1,1.,.86),.12);gl_FragColor.rgb=c*.9+vec3(.05,.04,.025);}\n#include <tonemapping_fragment>');}
   else s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=diffuseColor.rgb*.8+.14;');
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float g=dot(diffuseColor.rgb,vec3(.299,.587,.114));diffuseColor.rgb=max(mix(vec3(g),diffuseColor.rgb,'+k.toFixed(2)+'),0.);}');};
  m.customProgramCacheKey=()=>'nxst'+NX_STYLE+key;m.needsUpdate=true;};
 const toPhong=(m,o)=>{const keepMap=m.map&&m.map.image&&m.map.image.width<=64,avg=keepMap?null:texAvg(m.map);
  const n=new THREE.MeshPhongMaterial({color:m.color?m.color.clone():0xffffff,map:keepMap||o.keepMaps?m.map:null,emissive:m.emissive?m.emissive.clone():0,emissiveMap:keepMap?m.emissiveMap:null,
   skinning:m.skinning,vertexColors:m.vertexColors,transparent:m.transparent,opacity:m.opacity,side:m.side,depthWrite:m.depthWrite,fog:m.fog,
   flatShading:o.flat,shininess:o.shin,specular:o.spec});
  if(avg&&!o.keepMaps)n.color.multiply(avg);
  if(o.warm){const h={};n.color.getHSL(h);n.color.setHSL(h.h,Math.min(1,h.s*1.5+.06),h.l);}
  if(o.pastel){const h={};n.color.getHSL(h);n.color.setHSL(h.h,Math.min(1,h.s*1.35+.08),Math.min(.82,h.l*1.08+.06));}
  if(m.onBeforeCompile&&keepMap){n.onBeforeCompile=m.onBeforeCompile;}
  return n;};
 const SMG=new Map(),smooth=g=>{if(SMG.has(g.uuid))return SMG.get(g.uuid);const n=g.clone(),P=n.attributes.position,N=n.attributes.normal;if(!N){SMG.set(g.uuid,n);return n;}
  const acc=new Map(),key=i=>Math.round(P.getX(i)*1e3)+','+Math.round(P.getY(i)*1e3)+','+Math.round(P.getZ(i)*1e3);
  for(let i=0;i<P.count;i++){const k=key(i);let a=acc.get(k);if(!a)acc.set(k,a=[0,0,0]);a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i);}
  const NN=new THREE.BufferAttribute(new Float32Array(P.count*3),3);for(let i=0;i<P.count;i++){const a=acc.get(key(i)),l=Math.hypot(a[0],a[1],a[2])||1;NN.setXYZ(i,a[0]/l,a[1]/l,a[2]/l);}
  n.setAttribute('normal',NN);SMG.set(g.uuid,n);return n;};
 const hull=o=>{const G=smooth(o.geometry);const m=new THREE.MeshBasicMaterial({color:(window.NXHC||0x3a2618),side:THREE.BackSide,skinning:!!o.isSkinnedMesh,fog:true});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*'+(window.NXHW||HULL_W.b).toFixed(3)+';');};
  let h;if(o.isInstancedMesh){h=new THREE.InstancedMesh(G,m,o.count);h.instanceMatrix=o.instanceMatrix;}
  else if(o.isSkinnedMesh){h=new THREE.SkinnedMesh(G,m);h.bind(o.skeleton,o.bindMatrix);h.frustumCulled=false;}
  else h=new THREE.Mesh(G,m);
  h.userData.nxHull=1;h.userData.dyn=1;h.raycast=()=>{};o.add(h);
  if(o.isSkinnedMesh){o.remove(h);o.parent.add(h);h.position.copy(o.position);h.quaternion.copy(o.quaternion);h.scale.copy(o.scale);}};
 const isWater=m=>m.isShaderMaterial&&m.uniforms&&m.uniforms.deep&&m.uniforms.shallow;
 function nxStyleApply(){scene.traverse(o=>{
  if(!o.isMesh||o.userData.nxHull||SEEN.has(o))return;const m=o.material;if(!m||Array.isArray(m))return;SEEN.add(o);
  if(isWater(m)){const d=m.uniforms.deep.value,s=m.uniforms.shallow.value;
   if(NX_STYLE==='b'){d.offsetHSL(0,.15,.08);s.offsetHSL(0,.2,.12);}
   if(NX_STYLE==='c'){const c=d.clone().lerp(s,.55);o.material=new THREE.MeshPhongMaterial({color:c,flatShading:true,shininess:0,specular:0,transparent:true,opacity:.92});}
   if(NX_STYLE==='e'){d.offsetHSL(.01,-.12,.1);s.offsetHSL(.01,-.15,.1);}
   if(NX_STYLE==='d'){d.offsetHSL(0,.25,.15);s.offsetHSL(0,.3,.2);}
   return;}
  if(m.type!=='MeshLambertMaterial'&&m.type!=='MeshPhongMaterial'&&m.type!=='MeshStandardMaterial')return;
  if(NX_STYLE==='b'){if(m.type==='MeshLambertMaterial'&&!m.userData.nxSt){m.userData.nxSt=1;satShader(m,1.3);}
   o.geometry.computeBoundingSphere&&o.geometry.computeBoundingSphere();const r=o.geometry.boundingSphere?o.geometry.boundingSphere.radius:0;
   if(!m.transparent&&r>.12&&r<60&&o.visible)hull(o);}
  if(NX_STYLE==='e'&&m.type==='MeshLambertMaterial'&&!m.userData.nxSt){m.userData.nxSt=1;satShader(m,.85);}
  if(NX_STYLE==='c')o.material=toPhong(m,{flat:true,shin:0,spec:0,warm:true});
  if(NX_STYLE==='d'){const n=toPhong(m,{flat:false,shin:70,spec:0x3a3a3a,keepMaps:true,pastel:true});if(!n.onBeforeCompile||n.onBeforeCompile===THREE.Material.prototype.onBeforeCompile)satShader(n,1.4);o.material=n;}
 });}
 if(NX_STYLE==='b'){renderer.domElement.style.filter='saturate(1.1) brightness(1.04)';}
 if(NX_STYLE==='e'){renderer.domElement.style.filter='contrast(.93) saturate(1.02) sepia(.04) brightness(1.03)';
  const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at 50% 45%,rgba(255,236,210,0) 55%,rgba(255,214,170,.22) 100%)';renderer.domElement.after(v);}
 if(NX_STYLE==='c'){renderer.domElement.style.filter='saturate(1.15) contrast(1.05)';}
 if(NX_STYLE==='d'){renderer.domElement.style.filter='saturate(1.35) brightness(1.06)';
  const st=document.createElement('style');st.textContent='.nxTS{position:fixed;left:0;right:0;height:38%;pointer-events:none;backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);z-index:0}'+
   '.nxTS.t{top:0;mask-image:linear-gradient(#000 20%,transparent);-webkit-mask-image:linear-gradient(#000 20%,transparent)}.nxTS.b{bottom:0;mask-image:linear-gradient(transparent,#000 80%);-webkit-mask-image:linear-gradient(transparent,#000 80%)}';
  document.head.appendChild(st);for(const k of['t','b']){const d=document.createElement('div');d.className='nxTS '+k;renderer.domElement.after(d);}}
 setInterval(nxStyleApply,1500);setTimeout(nxStyleApply,300);
 window.NX_STYLE=NX_STYLE;
}
