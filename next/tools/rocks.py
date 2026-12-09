# 노곤 바위 4종 (Blender 5.3) → next/assets/rocks.glb
# 게임의 예전 각진 돌(rockGeo = 반지름 1 정이십면체)을 바꿔 끼우는 용도라 크기는 반지름 약 1, 가운데가 원점.
# 모양만(울퉁불퉁 + 층리 결) 내보내고, 색은 게임에서 정점 색으로(윗면 이끼·틈 어둡게) 입힘 → rocks.js
# 실행: /home/claude/bvenv/bin/python next/tools/rocks.py -- /home/claude/out
import bpy, bmesh, sys, os, random, math
from mathutils import Vector, noise
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
for k, (sq, flat, seed) in enumerate([(1.0, .75, 3), (1.15, .6, 11), (.9, .85, 23), (1.25, .55, 41)]):
    random.seed(seed)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    off = Vector((seed*1.7, seed*.3, seed*2.1))
    for v in bm.verts:
        p = v.co.copy()
        d = noise.fractal(p*1.3 + off, 1.0, 2.0, 4) * .28          # 큰 덩어리
        d += noise.noise(p*4.0 + off) * .07                          # 잔 울퉁불퉁
        d += math.sin(p.z*9 + noise.noise(p*2+off)*3) * .025         # 층리 결
        p *= 1 + d
        p.x *= sq; p.z *= flat
        if p.z < -.35: p.z = -.35 + (p.z + .35)*.3                   # 바닥은 납작하게(땅에 박힘)
        v.co = p
    # 모서리 깎기: 평면으로 몇 번 잘라 각진 면 + 둥근 면 섞기
    for _ in range(3):
        n = Vector((random.uniform(-1,1), random.uniform(-1,1), random.uniform(-.2,1))).normalized()
        c = n * random.uniform(.75, .9)
        for v in bm.verts:
            dd = (v.co - c).dot(n)
            if dd > 0: v.co -= n*dd*.85
    me = bpy.data.meshes.new(f'rock{k}'); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(f'rock{k}', me); bpy.context.scene.collection.objects.link(o)
    o.location = (k*3, 0, 0)
    m = bpy.data.materials.new(f'rock{k}'); me.materials.append(m)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'rocks.glb'), export_format='GLB', use_selection=True, export_texcoords=False)
print('rocks.glb', os.path.getsize(os.path.join(OUT, 'rocks.glb')))
