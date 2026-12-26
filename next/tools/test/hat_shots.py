import asyncio, sys
from playwright.async_api import async_playwright
# 수건 모자·목수건 시험: 양머리·사우나 모자·접은 수건·목수건을 앞/옆/뒤에서 (모자 i, 액세서리 a)
URL = sys.argv[1]; OUT = sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':760,'height':560})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' or 'NEXT' in m.text else None)
        await pg.route('**/three.min.js', lambda r: r.fulfill(path='/tmp/three/package/build/three.min.js', content_type='application/javascript'))
        await pg.route('**/GLTFLoader.js', lambda r: r.fulfill(path='/tmp/three/package/examples/js/loaders/GLTFLoader.js', content_type='application/javascript'))
        async def patch(route):
            r = await route.fetch(); t = await r.text()
            i = t.rfind('})();'); t = t[:i] + '\nwindow.__dbg=c=>eval(c);\n' + t[i:]
            await route.fulfill(response=r, body=t)
        await pg.route('**/next/?*', patch)
        await pg.goto(URL); await pg.wait_for_timeout(3500)
        await pg.evaluate("()=>{document.getElementById('intro').style.display='none';document.getElementById('kiosk').style.display='none';}")
        dbg = lambda c: pg.evaluate("c=>__dbg(c)", c)
        await dbg("modeI=3;started=true;pos.set(-6,0,12);faceYaw=0;camPitch=-.05;camDist=2.4;camDistNow=2.4;")
        for nm,(ht,ac) in {'yang':(1,0),'sauna':(2,0),'fold':(6,0),'neck':(0,3)}.items():
            await dbg(f"applyLook(me,Object.assign(defLook(),me.look,{{tp:0,tc:TOPS[0][2],bt:0,bc:BOTS[0][2],ht:{ht},htc:HATS[{ht}][2],ac:{ac},acc:ACCS[{ac}][2]}}));")
            for k,yaw in (('f',0.9),('b',2.4)):
                await dbg(f"camYaw={yaw};"); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}_{nm}_{k}.png')
        print(await dbg("({loaded:NX.loaded, hat:Object.keys(NX.hat||{})})")); print('errors:', errs[:6])
        await b.close()
asyncio.run(main())
