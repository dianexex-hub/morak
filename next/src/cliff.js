// ===== 큰 폭포: Blender 절벽 + 돌·물 질감 섞기 (2026-12-26, next/tools/cliff.py) =====
// 절벽 = 모형 1개(그리기 1번). 정점 색 R=틈 어둡기(AO) G=젖음 B=이끼 를 돌 결 그림(cliff_rock.jpg, 3면 투영)에 섞음.
//  → 물길 가운데·바닥 물보라 쪽은 젖어 어둡고 반짝이고, 윗면·젖은 곳 둘레엔 이끼, 틈은 어둡게.
// 폭포 물 = 물줄기 결(fall.jpg R)을 두 겹 다른 빠르기로 흘리고, 가장자리는 들쭉날쭉, 떨어지며 앞으로 휘고, 바닥엔 거품 알갱이 띠 + 못 위에 퍼지는 거품 고리.
// 모형·그림이 못 오면 예전 모습(pools.js 의 oldCliff/oldFall).
if(!NX.old&&THREE.GLTFLoader){
 const CZ=-81,FZ=-80.2;                                   // 절벽 앞면 z, 물 막 z (예전 -78.2에서 절벽 홈 속으로)
 const TL=new THREE.TextureLoader(),rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;};
 let cnt=0;const done=()=>{if(++cnt<3)return;build();},fail=()=>{if(cnt>=0){cnt=-99;oldCliff();oldFall();}};
 let G=null,rockT=null,fallT=null;
 new THREE.GLTFLoader().load('assets/cliff.glb',gl=>{gl.scene.traverse(o=>{if(o.isMesh&&!G)G=o.geometry;});G?done():fail();},undefined,e=>{console.warn('절벽 불러오기 실패',e);fail();});
 rockT=TL.load('assets/cliff_rock.jpg',t=>{rep(t);t.encoding=THREE.sRGBEncoding;done();},undefined,fail);
 fallT=TL.load('assets/fall.jpg',t=>{rep(t);done();},undefined,fail);
 function build(){
  G.setAttribute('cCol',G.attributes.color);G.deleteAttribute('color');G.computeVertexNormals();
  const cm=new THREE.MeshLambertMaterial({color:0xffffff});cm.userData.keep=1;
  cm.onBeforeCompile=s=>{s.uniforms.cRock={value:rockT};s.uniforms.uCT=shared.t;s.uniforms.uL=shared.lite;
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 cCol;varying vec3 cC,cW,cN;')
    .replace('#include <project_vertex>','#include <project_vertex>\ncC=cCol;cW=(modelMatrix*vec4(transformed,1.)).xyz;cN=normalize(mat3(modelMatrix)*normal);');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D cRock;uniform float uCT,uL;varying vec3 cC,cW,cN;')
    .replace('#include <map_fragment>',`{vec3 w=pow(abs(normalize(cN)),vec3(4.));w/=w.x+w.y+w.z;
     float rk=texture2D(cRock,cW.zy*.028).g*w.x+texture2D(cRock,cW.xz*.028).g*w.y+texture2D(cRock,cW.xy*.028).g*w.z;
     float ao=cC.x,wet=cC.y,moss=cC.z;
     float rc=clamp((rk-.55)*1.5+.6,0.,1.5);vec3 c=vec3(.64,.63,.60)*(rc*1.55);
     c=mix(c,vec3(.25,.34,.16)*(.65+.7*rk),moss);
     c*=mix(1.,.5,wet);c=mix(c,c*vec3(.82,.95,1.1)+vec3(0.,.025,.045),wet*.55);
     float sh=sin(cW.y*6.5-uCT*2.6+rk*10.)*.5+.5;c+=vec3(.5,.68,.8)*wet*wet*.16*sh*(.3+.7*uL);
     c*=mix(.42,1.,ao);
     diffuseColor.rgb=c;}`);};
  cm.customProgramCacheKey=()=>'cliff-1';
  solid(BIG.x-32,BIG.x+32,0,17,-96,-84,lam(0x4a4743)); // 절벽 뒤 채움(하늘이 비치지 않게)
  const m=new THREE.Mesh(G,cm);m.position.set(BIG.x,0,CZ);m.userData.dyn=1;scene.add(m);
  // 폭포 물 막: 아래로 갈수록 앞으로 휘며 퍼짐
  const fg=new THREE.PlaneGeometry(5.8,18.6,10,28),P=fg.attributes.position,UV=fg.attributes.uv;
  for(let i=0;i<P.count;i++){const v=UV.getY(i),u=UV.getX(i)-.5,d=1-v;P.setZ(i,.9*d*d*d+.15*d);P.setX(i,P.getX(i)*(1+.35*d*d));}
  fg.computeBoundingSphere();
  const fm=new THREE.ShaderMaterial({uniforms:{t:shared.t,lite:shared.lite,tx:{value:fallT}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float t,lite;uniform sampler2D tx;varying vec2 vUv;
    void main(){float u=vUv.x,v=vUv.y;
     float s1=texture2D(tx,vec2(u*1.6,v*.30+t*.55)).r,s2=texture2D(tx,vec2(u*3.1+.37,v*.55+t*.92)).r,s3=texture2D(tx,vec2(u*.8+.7,v*.2+t*.33)).r;
     float st=s1*.5+s2*.35+s3*.25;
     float rag=texture2D(tx,vec2(v*3.,.5)).b*.09;
     float edge=smoothstep(.0,.10+rag,u)*smoothstep(1.,.90-rag,u);
     float body=.42+.5*st;
     float foam=texture2D(tx,vec2(u*4.+t*.2,v*2.5+t*1.6)).g;
     float bot=1.-smoothstep(.0,.16,v),lip=smoothstep(.94,.995,v);
     float a=edge*(body+.5*bot*foam)*(1.-.55*smoothstep(.55,1.,v)*(1.-s1));a=max(a,lip*edge*.8);a=clamp(a,0.,.88);
     vec3 c=mix(vec3(.62,.82,.95),vec3(.97,.99,1.),clamp(st*.9+bot*foam+lip,0.,1.));
     gl_FragColor=vec4(c*(.62+.38*lite),a);}`});
  const f=new THREE.Mesh(fg,fm);f.position.set(BIG.x,9.55,FZ);f.userData.dyn=1;f.renderOrder=2;scene.add(f);
  // 못 위 거품 고리: 폭포가 떨어지는 자리에서 바깥으로 번지며 흩어짐
  const rg=new THREE.PlaneGeometry(13,9),rm=new THREE.ShaderMaterial({uniforms:{t:shared.t,lite:shared.lite,tx:{value:fallT}},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float t,lite;uniform sampler2D tx;varying vec2 vUv;
    void main(){vec2 q=(vUv-vec2(.5,.93))*vec2(13.,9.);float r=length(q*vec2(.72,1.));
     float n=texture2D(tx,q*.22+vec2(0.,-t*.028)).g,n2=texture2D(tx,q*.5+vec2(t*.05,t*.08)).g;
     float ring=smoothstep(.2,1.,n*.65+n2*.5)*smoothstep(6.2,2.6,r)*smoothstep(.0,.7,r);
     float core=smoothstep(3.2,.8,r)*(.6+.4*n);
     float a=clamp(ring*.75+core*.8,0.,.85);
     gl_FragColor=vec4(vec3(.93,.98,1.)*(.7+.3*lite),a);}`});
  const r=new THREE.Mesh(rg,rm);r.rotation.x=-Math.PI/2;r.position.set(BIG.x,.1,FZ+3.6);r.userData.dyn=1;r.renderOrder=1;scene.add(r);
  NX.loaded.push('cliff.glb');
 }
}
