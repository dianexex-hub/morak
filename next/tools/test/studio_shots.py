# 시안(towel_3_*.jpg)과 같은 각도·회색 배경에서 게임 모형 촬영: 물건 4종 앞뒤 + 전신. 저장소 루트에서 python3 -m http.server 8123 을 켠 뒤  studio_shots.py 저장이름
import asyncio, sys, base64, io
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
        await pg.goto('http://localhost:8123/next/?local&nofx'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}")
        d=lambda c: pg.evaluate("c=>__dbg(c)", c)
        await d("""window.STU=(()=>{const s=new THREE.Scene();s.background=new THREE.Color(0xa9a39c);s.add(new THREE.HemisphereLight(0xffffff,0xd8c8bc,.6));
          const k=new THREE.DirectionalLight(0xfffaf4,.4);k.position.set(-2,3,4);s.add(k);const c=new THREE.PerspectiveCamera(24,600/620,.1,50);
          const av=buildAvatar(0xf3d2ba,'clothes','mine');s.add(av.g);const sh=av.g.userData.fsh;if(sh)sh.visible=false;return {s,c,av};})();0""")
        base="sk:0xf3d6c4,tp:0,tc:0xdf9481,bt:0,bc:0xdd9f6b,"
        async def shot(yaw,y,dist,ty,w=600,h=620):
            u=await d(f"(()=>{{const a={yaw}*Math.PI/180;STU.c.position.set(Math.sin(a)*{dist},{y},Math.cos(a)*{dist});STU.c.lookAt(0,{ty},0);nxAnim(STU.av,false,.5);renderer.setPixelRatio(1);renderer.setSize({w},{h},false);STU.c.aspect={w}/{h};STU.c.updateProjectionMatrix();renderer.render(STU.s,STU.c);return renderer.domElement.toDataURL('image/jpeg',.92);}})()")
            return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
        im=[]
        for ht,ac in ((0,3),(1,0),(6,0),(2,0)):
            await d(f"applyLook(STU.av,Object.assign(defLook(),{{{base}ht:{ht},htc:HATS[{ht}][2],ac:{ac},acc:ACCS[{ac}][2]}}));0")
            im.append((await shot(20,1.25,2.35,1.12), await shot(150,1.35,2.35,1.12)))
        W=Image.new('RGB',(2400,1240))
        for i,(f,bk) in enumerate(im): W.paste(f,(i*600,0)); W.paste(bk,(i*600,620))
        W.save(OUT+'_items.jpg',quality=90)
        await d(f"applyLook(STU.av,Object.assign(defLook(),{{{base}}}));0")
        B=Image.new('RGB',(2000,700))
        for i,yw in enumerate((0,20,90,150)): B.paste(await shot(yw,1.0,4.3,.73,500,700),(i*500,0))
        B.save(OUT+'_body.jpg',quality=90)
        print(errs[:4]); await b.close()
asyncio.run(main())
