import asyncio, sys
from playwright.async_api import async_playwright
# 꾸미기 시험: 상의·하의·모자·액세서리 i번을 같이 입혀 한 장씩 (_w0.._w9). 3번째 인자 old 면 예전 몸(&v4)
URL = sys.argv[1]; OUT = sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':900,'height':640})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' or 'NEXT' in m.text else None)
        await pg.route('**/three.min.js', lambda r: r.fulfill(path='/tmp/three/package/build/three.min.js', content_type='application/javascript'))
        await pg.route('**/GLTFLoader.js', lambda r: r.fulfill(path='/tmp/three/package/examples/js/loaders/GLTFLoader.js', content_type='application/javascript'))
        async def patch(route):
            r = await route.fetch(); t = await r.text()
            i = t.rfind('})();'); t = t[:i] + '\nwindow.__dbg=c=>eval(c);\n' + t[i:]
            await route.fulfill(response=r, body=t)
        await pg.route('**/next/?*', patch)
        await pg.goto(URL); await pg.wait_for_timeout(3000)
        await pg.evaluate("()=>{document.getElementById('intro').style.display='none';document.getElementById('kiosk').style.display='none';}")
        dbg = lambda c: pg.evaluate("c=>__dbg(c)", c)
        await dbg("modeI=3;started=true;pos.set(-6,0,12);faceYaw=0;camYaw=0.45;camPitch=.12;camDist=3.0;camDistNow=3.0;")
        for i in [int(x) for x in (sys.argv[3].split(',') if len(sys.argv)>3 else range(10))]:
            await dbg(f"applyLook(me,Object.assign(defLook(),me.look,{{tp:{i},tc:TOPS[{i}][2],bt:{i},bc:BOTS[{i}][2],ht:{i+1},htc:HATS[{i+1}][2],ac:{i+1},acc:ACCS[{i+1}][2]}}));" + ("" if len(sys.argv)<5 else sys.argv[4]) + "setOutfit(me,'clothes');setHead(me,'mine');")
            await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}_w{i}.png')
        info = await dbg("({loaded:NX.loaded, nx:!!me.nx, calls:renderer.info.render.calls})")
        print(info); print('errors:', errs[:6])
        await b.close()
asyncio.run(main())
