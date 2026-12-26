# 실제 게임 화면에서 순찰 중인 농부 촬영(시계를 돌려 순찰 구간으로 맞춤). 저장소 루트에서 python3 -m http.server 8123 을 켠 뒤  farmer_ingame.py 저장이름 [PORT]
import asyncio, sys, base64, io, os
from playwright.async_api import async_playwright
from PIL import Image
OUT=sys.argv[1]; PORT=os.environ.get('PORT','8123')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':900,'height':560}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/three.min.js', lambda r: r.fulfill(path='/tmp/three/package/build/three.min.js', content_type='application/javascript'))
        await pg.route('**/GLTFLoader.js', lambda r: r.fulfill(path='/tmp/three/package/examples/js/loaders/GLTFLoader.js', content_type='application/javascript'))
        async def patch(route):
            r = await route.fetch(); t = await r.text(); i = t.rfind('})();'); t = t[:i] + '\nwindow.__dbg=c=>eval(c);\n' + t[i:]
            await route.fulfill(response=r, body=t)
        await pg.route('**/next/?*', patch)
        await pg.goto('http://localhost:%s/next/?local&nofx&intro=b'%PORT); await pg.wait_for_timeout(5000)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}")
        d=lambda c: pg.evaluate("c=>__dbg(c)", c)
        # 순찰 시계: 순찰 34초째(장터 골목)로 맞추고 농부 자리 가까이로 나를 옮김
        info=await d("""(()=>{modeI=3;ridePose();ROAM.off=34-((Date.now()/1000)%ROAM.cycle);if(ROAM.off<0)ROAM.off+=ROAM.cycle;FARM.active=false;roamFrame(.016);
          const f={x:ROAM.x,z:ROAM.z};return f;})()""")
        print(info)
        async def shot(dx,dz,yaw,dist,pit,name):
            u=await d(f"""(()=>{{const x=ROAM.x+({dx}),z=ROAM.z+({dz});pos.set(x,0,z);me.g.position.set(x,0,z);camYaw={yaw};camPitch={pit};camDist={dist};camDistNow={dist};roamFrame(.016);fx.forEach(o=>scene.remove(o.s));fx.length=0;started=true;level=0;frame(performance.now());frame(performance.now()+16);return renderer.domElement.toDataURL('image/jpeg',.9);}})()""")
            Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).save(OUT+name+'.jpg',quality=90)
        await shot(-4,0,1.57,7.5,.2,'_a')
        await shot(0,-4,0,7.5,.2,'_b')
        print(errs[:3]); await b.close()
asyncio.run(main())
