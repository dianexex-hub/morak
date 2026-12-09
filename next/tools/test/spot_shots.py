import asyncio, sys
from playwright.async_api import async_playwright
# 사용: spot_shots.py URL OUT_PREFIX 'x,z,yaw,pitch,dist,mode;...' -> 지정한 자리마다 1장 (mode: 3낮 1노을 2밤)
URL = sys.argv[1]; OUT = sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':1100,'height':650})
        errs=[]; logs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: logs.append(m.text) if m.type in ('warning','error') and 'flatShading' not in m.text else None)
        await pg.route('**/three.min.js', lambda r: r.fulfill(path='/tmp/three/package/build/three.min.js', content_type='application/javascript'))
        await pg.route('**/GLTFLoader.js', lambda r: r.fulfill(path='/tmp/three/package/examples/js/loaders/GLTFLoader.js', content_type='application/javascript'))
        async def patch(route):
            r = await route.fetch(); t = await r.text()
            i = t.rfind('})();'); t = t[:i] + '\nwindow.__dbg=c=>eval(c);\n' + t[i:]
            await route.fulfill(response=r, body=t)
        await pg.route('**/next/?*', patch)
        await pg.goto(URL); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{document.getElementById('intro').style.display='none';document.getElementById('kiosk').style.display='none';}")
        for i, sp in enumerate(sys.argv[3].split(';')):
            x,z,yaw,pitch,dist,mi = sp.split(',')
            await pg.evaluate(f"()=>__dbg('modeI={mi};pos.set({x},0,{z});faceYaw=Math.PI;camYaw={yaw};camPitch={pitch};camDist={dist};camDistNow={dist};')")
            await pg.wait_for_timeout(2200)
            await pg.screenshot(path=f'{OUT}_{i}.png')
        await b.close(); return
        info = await pg.evaluate("()=>__dbg('({nx:NX, calls:renderer.info.render.calls, tris:renderer.info.render.triangles})')")
        print(info); print('errors:', errs[:5]); print('warn:', logs[:5])
        await b.close()
asyncio.run(main())
