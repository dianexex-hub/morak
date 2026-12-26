# 슬라이드 타는 자세가 관에 파묻히지 않는지: 내 캐릭터를 관 안 여러 지점에 놓고 가까이서 촬영. 사용: slide_ride.py OUT_PREFIX
import asyncio, sys
from playwright.async_api import async_playwright
OUT=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':900,'height':600}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/three.min.js', lambda r: r.fulfill(path='/tmp/three/package/build/three.min.js', content_type='application/javascript'))
        await pg.route('**/GLTFLoader.js', lambda r: r.fulfill(path='/tmp/three/package/examples/js/loaders/GLTFLoader.js', content_type='application/javascript'))
        async def patch(route):
            r = await route.fetch(); t = await r.text(); i = t.rfind('})();'); t = t[:i] + '\nwindow.__dbg=c=>eval(c);\n' + t[i:]
            await route.fulfill(response=r, body=t)
        await pg.route('**/next/?*', patch)
        await pg.goto('http://localhost:8123/next/?local'); await pg.wait_for_timeout(5000)
        await pg.evaluate("()=>{document.getElementById('intro').style.display='none';document.getElementById('kiosk').style.display='none';}")
        d=lambda c: pg.evaluate("c=>__dbg(c)", c)
        await d("modeI=3;0"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}")
        for name,kind,t in [('w_a','w',1.0),('w_b','w',2.4),('g_a','g',2.0),('g_b','g',5.0)]:
            await d(f"""(()=>{{SLIDE.ride={{{'g:1,' if kind=='g' else ''}ph:1,t:{t}}};const R=SLIDE.ride;
              const [x,y,z,yaw]={'gOnSlide' if kind=='g' else 'onSlide'}({t});pos.set(x,y,z);faceYaw=yaw;seatPose(me,true);
              me.g.position.copy(pos);me.g.rotation.y=faceYaw;me.g.visible=true;me.g.updateMatrixWorld(true);
              const T=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));const S=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
              camera.position.set(x+S.x*2.2-T.x*1.2,y+1.3,z+S.z*2.2-T.z*1.2);camera.lookAt(x,y+.5,z);camera.updateMatrixWorld(true);renderer.setPixelRatio(1);renderer.render(scene,camera);SLIDE.ride=null;}})()""")
            await pg.screenshot(path=f'{OUT}_{name}.jpg',type='jpeg',quality=88)
        print('errors',errs[:5]); await b.close()
asyncio.run(main())
