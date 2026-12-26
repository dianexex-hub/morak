# 노곤 본채 가구 3종 (Blender 5.3) → next/assets/furniture.glb
# 소파(폭 2.4m) · 식당 식탁(1.6×1.1) · 식당 의자(앉는 면 0.46m). 각 물건은 이름(sofa/table/chair)이 붙은 한 덩어리, 정면은 three의 +z.
# 한 장짜리 그림(4칸: 호두나무 · 연한 참나무 · 리넨 천 · 검은 쇠)을 같이 써서 물건마다 그리기 1번.
# 실행: python next/tools/furniture.py -- /경로/out
import bpy, bmesh, sys, os, math, random
import numpy as np
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- 그림(아틀라스) ----------
S = 1024; H = S//2
rng = np.random.default_rng(7)
def smooth(a, k):
    for ax in (0, 1):
        a = sum(np.roll(a, i, ax) for i in range(-k, k+1))/(2*k+1)
    return a
def wood(base, dark, n_ring=26, wob=.9, seed=1):
    r = np.random.default_rng(seed)
    y, x = np.mgrid[0:H, 0:H]/H
    w = smooth(r.random((H, H)), 14)*3 + smooth(r.random((H, H)), 40)*6
    ring = np.sin((y*n_ring + w*wob)*math.pi*2)*.5+.5          # 결: u(가로) 방향으로 길게
    fine = smooth(r.random((H, H)), 1)
    t = (ring*.55 + fine*.3 + (w%1)*.15)
    t = np.clip((t-t.min())/(t.max()-t.min()), 0, 1)
    c = np.array(base)[None, None, :]*(1-t[..., None]) + np.array(dark)[None, None, :]*t[..., None]
    return c
def linen(base, seed=2):
    r = np.random.default_rng(seed)
    y, x = np.mgrid[0:H, 0:H]
    wv = (np.sin(x*math.pi/2.2)*np.sin(y*math.pi/2.2))*.5+.5
    th = r.random((H, H))*.5 + smooth(r.random((H, H)), 3)*1.5
    blot = smooth(r.random((H, H)), 30)
    t = .55*wv + .25*th + .2*blot
    t = (t-t.min())/(t.max()-t.min())
    return np.array(base)[None, None, :]*(.86+.22*t[..., None])
def metal(base):
    r = np.random.default_rng(3)
    t = smooth(r.random((H, H)), 2)
    return np.array(base)[None, None, :]*(.85+.3*t[..., None])
q = np.zeros((S, S, 3))
q[0:H, 0:H] = wood((.68, .46, .28), (.48, .30, .17), seed=1)            # 호두나무 (왼 아래)  ※ 아래/위는 uv v 방향
q[0:H, H:S] = wood((.86, .66, .40), (.72, .52, .30), n_ring=18, seed=5)  # 연한 참나무
q[H:S, 0:H] = linen((.96, .91, .84))                                      # 리넨 천
q[H:S, H:S] = metal((.07, .07, .075))                                     # 검은 쇠
# 이미지는 row0=아래(v=0). q[행,열] 와 일치.
rgba = np.concatenate([np.clip(q,0,1) , np.ones((S, S, 1))], axis=2)
# 선형 → 그림 저장은 sRGB: 위 색은 눈으로 본 색이라 그대로 sRGB로 취급
img = bpy.data.images.new('furniture', S, S, alpha=False)
img.pixels.foreach_set(rgba.astype(np.float32).ravel())
img.filepath_raw = os.path.join(OUT, 'furniture_atlas.png'); img.file_format = 'PNG'; img.save()
img.colorspace_settings.name = 'sRGB'

mat = bpy.data.materials.new('furniture'); mat.use_nodes = True
bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = .78
tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
mat.node_tree.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])
QUAD = {'walnut': (0, 0), 'oak': (1, 0), 'linen': (0, 1), 'iron': (1, 1)}

# ---------- 도우미 (정면 F = three +z = blender -y) ----------
def P(x, f, z): return (x, -f, z)
def finish(o, qd, size_ref):
    """상자 투영 uv를 칸 안에 넣기 (결이 긴 쪽으로)"""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.verify()
    qx, qy = QUAD[qd]; sc = .43/3.0
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        a, b = [i for i in range(3) if i != ax]
        if size_ref[a] < size_ref[b]: a, b = b, a        # u = 긴 쪽
        for l in f.loops:
            v = l.vert.co
            l[uv].uv = (qx*.5+.25+v[a]*sc, qy*.5+.25+v[b]*sc)
    bm.to_mesh(me); bm.free()
    o.data.materials.append(mat)
    return o
def smoothen(o):
    for p in o.data.polygons: p.use_smooth = True
def rbox(name, size, loc, qd, bevel=.02, seg=3, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object; o.name = name
    o.scale = (size[0], size[1], size[2]); bpy.ops.object.transform_apply(scale=True)
    m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = seg; m.limit_method = 'NONE'; m.harden_normals = False
    bpy.ops.object.modifier_apply(modifier='b')
    o.rotation_euler = rot; o.location = loc
    smoothen(o); finish(o, qd, size); return o
def leg(name, loc, h, r0, r1, qd, rot=(0, 0, 0), sides=14):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r0, radius2=r1, depth=h, end_fill_type='NGON')
    o = bpy.context.active_object; o.name = name; o.location = loc; o.rotation_euler = rot
    bpy.ops.object.transform_apply(rotation=True); smoothen(o); finish(o, qd, (2*r0, 2*r0, h)); return o
def join(parts, name):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; o.data.name = name
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); return o

# ---------- 소파 (폭 2.4, 깊이 .85) ----------
def sofa(W=2.4):
    p = []
    for sx in (-1, 1):
        p.append(leg('leg', P(sx*(W/2-.14), .28, .06), .12, .035, .022, 'walnut'))
        p.append(leg('leg', P(sx*(W/2-.14), -.30, .06), .12, .035, .022, 'walnut'))
    p.append(rbox('base', (W-.04, .80, .22), P(0, 0, .22), 'linen', .03))
    for sx in (-1, 1):
        p.append(rbox('arm', (.22, .84, .30), P(sx*(W/2-.11), 0, .50), 'linen', .08, 4))      # 팔걸이: 위가 둥글게
    p.append(rbox('back', (W-.46, .18, .56), P(0, -.34, .58), 'linen', .06, 4))
    cw = (W-.46-.04)/3
    for i in range(3):
        x = (i-1)*(cw+.012)
        p.append(rbox('seat', (cw, .64, .17), P(x, .08, .385), 'linen', .06, 4))
        p.append(rbox('bk', (cw, .20, .44), P(x, -.17, .68), 'linen', .07, 4, rot=(-.20, 0, 0)))
    return join(p, 'sofa')
# ---------- 식탁 (1.6×1.1, 윗면 .80) ----------
def table():
    p = [rbox('top', (1.6, 1.1, .05), P(0, 0, .775), 'walnut', .018, 3),
         rbox('ap', (1.42, .92, .09), P(0, 0, .70), 'walnut', .01, 2),
         rbox('rail', (1.30, .05, .05), P(0, 0, .60), 'walnut', .01, 2)]
    for sx in (-1, 1):
        for sf in (-1, 1):
            p.append(leg('leg', P(sx*.68, sf*.40, .375), .75, .05, .028, 'walnut'))
    return join(p, 'table')
# ---------- 식당 의자 (앉는 면 .46, 정면 +z) ----------
def chair():
    p = []
    for sx in (-1, 1):
        for sf in (-1, 1):
            p.append(leg('leg', P(sx*.185, sf*.185, .22), .44, .028, .018, 'oak', sides=10))
    p.append(rbox('seat', (.44, .44, .045), P(0, 0, .4375), 'oak', .014, 3))
    p.append(rbox('pad', (.40, .40, .05), P(0, 0, .485-.0), 'linen', .02, 3))
    for sx in (-1, 1):
        p.append(rbox('post', (.04, .04, .50), P(sx*.19, -.20, .68), 'oak', .012, 2, rot=(-.07, 0, 0)))
    p.append(rbox('rail', (.40, .035, .09), P(0, -.226, .86), 'oak', .014, 3, rot=(-.07, 0, 0)))
    p.append(rbox('rail2', (.38, .03, .075), P(0, -.215, .70), 'oak', .012, 3, rot=(-.07, 0, 0)))
    return join(p, 'chair')

sofa(); table(); chair()
for o in bpy.data.objects: o.location = (0, 0, 0)
bpy.ops.object.select_all(action='SELECT')
out = os.path.join(OUT, 'furniture.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='JPEG', export_image_quality=88, export_apply=False)
print('furniture.glb', os.path.getsize(out))
tri = {o.name: len(o.data.polygons) for o in bpy.data.objects}; print(tri)
