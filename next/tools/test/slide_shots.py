# 슬라이드 전후 촬영 + 그리기 수. 사용: slide_shots.py OUT_PREFIX [dump.json]
# 낮(modeI=3)에 같은 각도로 워터 슬라이드(탑 쪽·미끄럼 쪽)·귤 슬라이드를 찍고, 슬라이드 근처 그리기 수/삼각형을 잼. dump.json을 주면 두 곡선(게임 좌표)을 저장.
import asyncio, sys, json
from playwright.async_api import async_playwright
OUT=sys.argv[1]; DUMP=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='old' else None; OLD='old' in sys.argv  # old: 슬라이드 모형을 막아 예전 모습 촬영
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':1000,'height':640}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type in('error',) and 'flatShading' not in m.text else None)
        await pg.route('**/three.min.js', lambda r: r.fulfill(path='/tmp/three/package/build/three.min.js', content_type='application/javascript'))
        await pg.route('**/GLTFLoader.js', lambda r: r.fulfill(path='/tmp/three/package/examples/js/loaders/GLTFLoader.js', content_type='application/javascript'))
        async def patch(route):
            r = await route.fetch(); t = await r.text(); i = t.rfind('})();'); t = t[:i] + '\nwindow.__dbg=c=>eval(c);\n' + t[i:]
            await route.fulfill(response=r, body=t)
        await pg.route('**/next/?*', patch)
        if OLD: await pg.route('**/slides.glb', lambda r: r.abort())
        await pg.goto('http://localhost:8123/next/?local'); await pg.wait_for_timeout(5000)
        await pg.evaluate("()=>{document.getElementById('intro').style.display='none';document.getElementById('kiosk').style.display='none';}")
        d=lambda c: pg.evaluate("c=>__dbg(c)", c)
        if DUMP:
            data=await d("""(()=>{const f=(C,N)=>{const o=[];for(let i=0;i<=N;i++){const u=i/N,p=C.getPointAt(u),t=C.getTangentAt(u);o.push([p.x,p.y,p.z,t.x,t.y,t.z]);}return o;};
              return {w:f(SLIDE.curve,600),g:f(GSL.curve,1500),wlad:SLIDE.lad,glad:GSL.lad,gc:GSL.c,slideP:[slideP.x,slideP.z,slideP.r]};})()""")
            json.dump(data,open(DUMP,'w')); print('dump',data['wlad'],data['gc'],data['slideP'])
        # 정지시키고 같은 각도로
        await d("modeI=3;0"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{window.requestAnimationFrame=()=>0}")
        views={
         'w1':"(()=>{const c=SLIDE.curve.getPointAt(.45);return [c.x+9,c.y+2.2,c.z+9,c.x,c.y+.4,c.z]})()",
         'w2':"(()=>{const c=SLIDE.curve.getPointAt(.5);return [c.x-10,c.y+3.5,c.z-6,c.x,c.y+.8,c.z]})()",
         'wtop':"(()=>{const c=SLIDE.curve.getPointAt(0);return [c.x+4,c.y+1.8,c.z+5.5,c.x,c.y,c.z-1]})()",
         'wc':"(()=>{const c=SLIDE.curve.getPointAt(.6);return [c.x+2.6,c.y+1.4,c.z+2.6,c.x,c.y,c.z]})()",
         'groof':"(()=>{const c=GSL.c;return [c.x+4,GSL.TOP+4.6,c.z+6,c.x,GSL.TOP+2.8,c.z]})()",
         'g1':"(()=>{const c=GSL.c;return [c.x+10,6.5,c.z+10,c.x-.5,5.2,c.z]})()",
         'g2':"(()=>{const c=GSL.c;return [c.x-8,3.5,c.z-6,c.x,6,c.z]})()",
         'gtop':"(()=>{const c=GSL.c;return [c.x+4.5,GSL.TOP+2.5,c.z+5,c.x,GSL.TOP-.5,c.z]})()",
        }
        for k,v in views.items():
            r=await d(f"""(()=>{{modeI=3;const v={v};pos.set(v[0],0,v[2]);camera.position.set(v[0],v[1],v[2]);camera.lookAt(v[3],v[4],v[5]);
              camera.updateMatrixWorld(true);renderer.setPixelRatio(1);renderer.render(scene,camera);const i=renderer.info.render;return [i.calls,i.triangles]}})()""")
            await pg.screenshot(path=f'{OUT}_{k}.jpg',type='jpeg',quality=88)
            print(k,'calls/tris',r)
        tr=await d("""(()=>{const n=l=>l.reduce((s,o)=>s+(o.geometry&&o.geometry.index?o.geometry.index.count/3:0),0);
          const nw=scene.children.filter(o=>o.isMesh&&o.geometry&&o.material.map&&o.visible&&o.geometry.attributes.uv&&Math.abs(o.position.x)<500).length;return {oldW:n(SLOLD.w),oldG:n(SLOLD.g),oldWmeshes:SLOLD.w.length,oldGmeshes:SLOLD.g.length};})()""")
        print('옛 모양(삼각형/메시 수):',tr)
        print('errors',errs[:5]); await b.close()
asyncio.run(main())
