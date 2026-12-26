# 귤 농부+말 전후 촬영(같은 각도): 옆·앞·뒤 3/4·가까이 + 그리기 수/삼각형. 저장소 루트에서 python3 -m http.server 8123 을 켠 뒤  farmer_shots.py 저장이름
import asyncio, sys, base64, io, json, os
PORT=os.environ.get('PORT','8123')
from playwright.async_api import async_playwright
from PIL import Image
OUT=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':600,'height':620}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
        await pg.route('**/three.min.js', lambda r: r.fulfill(path='/tmp/three/package/build/three.min.js', content_type='application/javascript'))
        await pg.route('**/GLTFLoader.js', lambda r: r.fulfill(path='/tmp/three/package/examples/js/loaders/GLTFLoader.js', content_type='application/javascript'))
        async def patch(route):
            r = await route.fetch(); t = await r.text(); i = t.rfind('})();'); t = t[:i] + '\nwindow.__dbg=c=>eval(c);\n' + t[i:]
            await route.fulfill(response=r, body=t)
        await pg.route('**/next/?*', patch)
        await pg.goto('http://localhost:%s/next/'%PORT+'?local&nofx'); await pg.wait_for_timeout(5000)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}")
        d=lambda c: pg.evaluate("c=>__dbg(c)", c)
        await d("""window.STU=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0xb9c7a8);s.add(new THREE.HemisphereLight(0xffffff,0xb8a890,.75));
          const k=new THREE.DirectionalLight(0xfffaf0,.55);k.position.set(-3,5,4);s.add(k);const c=new THREE.PerspectiveCamera(30,600/620,.1,60);
          const gr=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshLambertMaterial({color:0x8d9a6e}));gr.rotation.x=-Math.PI/2;s.add(gr);
          farmer.visible=true;farmer.position.set(0,0,0);farmer.rotation.y=0;s.add(farmer);return {s,c};})();0""")
        async def shot(yaw,y,dist,ty,w=600,h=620):
            u=await d(f"(()=>{{const a={yaw}*Math.PI/180;STU.c.position.set(Math.sin(a)*{dist},{y},Math.cos(a)*{dist});STU.c.lookAt(0,{ty},0);renderer.setPixelRatio(1);renderer.setSize({w},{h},false);STU.c.aspect={w}/{h};STU.c.updateProjectionMatrix();renderer.info.reset();renderer.render(STU.s,STU.c);return renderer.domElement.toDataURL('image/jpeg',.92);}})()")
            return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
        await d("ridePose()")
        # 걷는 자세 한 프레임
        await d("hLegs.forEach((l,i)=>{l.rotation.x=Math.sin(1.3+(i<2?0:Math.PI)+(i%2)*.6)*.5});0")
        STU_c=await d("(()=>{STU.c.position.set(6,1.7,0);STU.c.lookAt(0,1.3,0);STU.c.updateMatrixWorld();0})()")
        info=await d("(()=>{renderer.info.reset();renderer.render(STU.s,STU.c);let tri=0,mesh=0;farmer.traverse(o=>{if(o.isMesh&&o.visible){mesh++;const g=o.geometry;tri+=(g.index?g.index.count:g.attributes.position.count)/3;}});return {calls:renderer.info.render.calls-1,tris:Math.round(tri),meshes:mesh};})()")
        views=[(90,1.7,6.2,1.3),(0,1.9,6.0,1.4),(145,2.4,6.0,1.3),(60,2.6,3.6,2.0)]
        W=Image.new('RGB',(600*len(views),620))
        for i,v in enumerate(views): W.paste(await shot(*v),(i*600,0))
        W.save(OUT+'.jpg',quality=90)
        print(json.dumps(info), errs[:4]); await b.close()
asyncio.run(main())
