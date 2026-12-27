# 노곤 바위 4종 (Blender 5.3) → next/assets/rocks.glb
# 게임의 예전 각진 돌(rockGeo = 반지름 1 정이십면체)을 바꿔 끼우는 용도라 크기는 반지름 약 1, 가운데가 원점.
# 2026-12-27 디테일 업: ① 쪼개진 면(평면 8~10번 자름)+층리 계단+금(크랙) 홈 ② 높은 해상도로 깎은 뒤 가볍게 줄임(약 700 삼각형)
#   ③ 색을 Blender에서 구워 넣음(정점 색): R·G·B = 돌 색(회갈색 결·줄무늬) × 틈 어둡기(AO, 광선 실제 계산) + 윗면 이끼 + 얼룩(지의류)
#   → 게임(rocks.js)은 구운 색을 그대로 쓰고, 폭포 절벽 돌 결(cliff_rock.jpg)을 약하게 덧입힘.
# 실행: python next/tools/rocks.py -- /tmp/out   (bpy 5.3 + numpy 필요)
import bpy, bmesh, sys, os, random, math
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
def fr(p, s, off, oc=4): return noise.fractal(p*s+off, 1.0, 2.0, oc)
for k, (sq, flat, seed) in enumerate([(1.0, .75, 3), (1.15, .6, 11), (.9, .85, 23), (1.25, .55, 41)]):
    random.seed(seed)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1.0)
    off = Vector((seed*1.7, seed*.3, seed*2.1))
    # 쪼개진 면: 서로 다른 방향 평면으로 여러 번 자름(각 면에 약간 굴곡)
    cuts = []
    for _ in range(11):
        n = Vector((random.uniform(-1,1), random.uniform(-1,1), random.uniform(-.35,1))).normalized()
        cuts.append((n, random.uniform(.55, .8), random.uniform(.85, 1.0)))
    for v in bm.verts:
        p = v.co.copy()
        d = fr(p, 1.3, off, 4) * .26                                   # 큰 덩어리
        d += noise.noise(p*4.0 + off) * .06                            # 잔 울퉁불퉁
        r = 1 - abs(fr(p, 2.6, off+Vector((5,1,3)), 3))*2.2            # 능선(날카로운 결)
        d += max(0, r)**2 * .05
        st = math.sin(p.z*7.5 + noise.noise(p*1.7+off)*3)              # 층리: 계단처럼
        d += (1/(1+math.exp(-5*st)) - .5) * .11
        p *= 1 + d
        p.x *= sq; p.z *= flat
        for n, c0, amt in cuts:                                        # 평면 자르기(약간 굴곡)
            dd = p.dot(n) - c0 + noise.noise(p*2.2+off)*.04
            if dd > 0: p -= n*dd*amt
        # 금(크랙): 가는 홈
        cr = abs(noise.noise(p*3.1 + off*1.3))
        if cr < .05: p *= 1 - (.05-cr)*2.4
        if p.z < -.35: p.z = -.35 + (p.z + .35)*.3                     # 바닥은 납작하게(땅에 박힘)
        v.co = p
    bm.normal_update()
    me = bpy.data.meshes.new(f'rock{k}'); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    o = bpy.data.objects.new(f'rock{k}', me); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    # 색 굽기(높은 해상도에서) → 그다음 줄임
    dg = bpy.context.evaluated_depsgraph_get()
    bvh = BVHTree.FromObject(o, dg)
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    rnd = random.Random(seed)
    dirs = []
    for _ in range(24):
        a = rnd.uniform(0, math.tau); z = rnd.uniform(.05, 1); s = math.sqrt(1-z*z)
        dirs.append(Vector((s*math.cos(a), s*math.sin(a), z)))
    for i, v in enumerate(me.vertices):
        p = v.co; nrm = v.normal.normalized()
        # AO: 표면 위 살짝 띄워 바깥으로 광선
        hit = 0
        for dv in dirs:
            dd = (dv + nrm*.6).normalized()
            if dd.dot(nrm) <= 0: dd = nrm
            if bvh.ray_cast(p + nrm*.012, dd, 2.5)[0] is not None: hit += 1
        ao = 1 - hit/len(dirs)
        n1 = .5 + .5*fr(p, 2.2, off, 3)
        band = .5 + .5*math.sin(p.z*10 + noise.noise(p*2+off)*3)       # 줄무늬(층)
        g = .66*(.75 + .4*n1)*(.82 + .3*band)
        col = [g*1.03, g*.97, g*.88]                                   # 따뜻한 회갈색
        # 얼룩(지의류): 밝은 연두~황토 점무늬
        li = max(0, noise.noise(p*5.5 + off*2) - .22)*1.6
        col = [col[0]*(1-li*.5)+.58*li*.5, col[1]*(1-li*.5)+.56*li*.5, col[2]*(1-li*.5)+.36*li*.5]
        # 이끼: 위를 보는 면 + 틈
        mo = max(0, nrm.z - .5)*1.7*(.55 + .45*(.5+.5*noise.noise(p*3.3+off)))
        mo = min(1, mo + max(0, .55-ao)*.5*max(0, nrm.z+.3))
        col = [col[0]*(1-mo)+.27*mo, col[1]*(1-mo)+.37*mo, col[2]*(1-mo)+.17*mo]
        sh = (.35 + .65*ao) * (.7 + .3*min(1, p.length))               # 틈·아래쪽 어둡게
        ca.data[i].color = (col[0]*sh, col[1]*sh, col[2]*sh, 1)
    me.color_attributes.active_color = ca
    # 멀리 볼 때 쓸 가벼운 모형(rockNlo, 약 170삼각형): 같은 구운 색을 물려받음 → rocks.js가 거리 따라 갈아 끼움
    lo = o.copy(); lo.data = me.copy(); lo.name = f'rock{k}lo'; lo.data.name = f'rock{k}lo'
    bpy.context.scene.collection.objects.link(lo)
    bpy.context.view_layer.objects.active = lo
    mod = lo.modifiers.new('dec', 'DECIMATE'); mod.ratio = 170/len(lo.data.polygons)
    bpy.ops.object.modifier_apply(modifier='dec')
    lo.location = (k*3, 3, 0); lo.data.materials.append(bpy.data.materials.new(f'rock{k}lo'))
    # 가까이 볼 모형: 삼각형 약 700으로
    bpy.context.view_layer.objects.active = o
    mod = o.modifiers.new('dec', 'DECIMATE'); mod.ratio = 700/len(me.polygons)
    bpy.ops.object.modifier_apply(modifier='dec')
    o.location = (k*3, 0, 0); o.select_set(False)
    print('rock', k, len(o.data.polygons), len(lo.data.polygons))
    m = bpy.data.materials.new(f'rock{k}'); o.data.materials.append(m)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'rocks.glb'), export_format='GLB', use_selection=True, export_texcoords=False, export_vertex_color='ACTIVE')
print('rocks.glb', os.path.getsize(os.path.join(OUT, 'rocks.glb')))
