# 모락 NEXT — 한 덩어리 아바타 몸 (Blender 5.3)
# 좌표: three(x, y, z) = blender(x, -z, y). 얼굴은 three +z = blender -y.
# 치수·모양은 body_shape.py. 예전 머리 좌표로 만든 모자·액세서리는 게임에서 머리 그룹 배율로 맞춤.
# 결과: 뼈대(body, head, armL/R, legL/R, shinL/R) + 한 메시 + 구역 UV(u=(구역+.5)/8, 게임에서 8칸 팔레트로 색칠) + 그늘 정점 색
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from body_shape import *                  # 치수·모양(시안에서 잰 값)

# 격자에서 거리장을 표본 → 마칭 큐브 → Blender 에서 정리
try:
    from skimage.measure import marching_cubes
except ImportError:
    marching_cubes = None
step = .0085
xs = np.arange(-.72, .72+step, step); ys = np.arange(-.30, .30+step, step); zs = np.arange(-.02, 1.50+step, step)
G = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1)
vol = body_field(G).astype(np.float32)
verts, faces, _, _ = marching_cubes(vol, 0.0, spacing=(step, step, step))
verts = verts + np.array([xs[0], ys[0], zs[0]])
me = bpy.data.meshes.new('morak_body'); me.from_pydata(verts.tolist(), [], faces[:, ::-1].tolist()); me.update()
ob = bpy.data.objects.new('morak_body', me); col.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0005)
bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
dec = ob.modifiers.new('d', 'DECIMATE'); dec.ratio = 2100 / len(me.polygons)
bpy.ops.object.modifier_apply(modifier='d')
bm = bmesh.new(); bm.from_mesh(me)
def cut(co, no):
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-5, plane_co=co, plane_no=no)
for z in (Z_HEM, KNEE_Z, Z_ANK, Z_NECK, Z_CRO): cut((0, 0, z), (0, 0, 1))      # 밑단·무릎·발목·목
for s_ in (-1, 1):
    cut((s_*X_SHD, 0, 0), (1, 0, 0))
    for t in (C_SLV, C_WRIST): cut(Vector(sh(s_) + adir(s_)*t), Vector(adir(s_)))   # 반팔·손목
NBODY = len(bm.verts)
# 머리는 따로 매끈한 달걀형 공으로 만들어 목 위에 얹음(몸과 녹여 붙이면 턱선이 뭉개짐). 이 뒤 정점은 전부 머리
sp = bmesh.new(); bmesh.ops.create_uvsphere(sp, u_segments=36, v_segments=22, radius=1.0)
vs = [bm.verts.new(Vector(HEAD_C + HEAD_R*np.array(v.co))) for v in sp.verts]
for f in sp.faces: bm.faces.new([vs[v.index] for v in f.verts])
sp.free(); bm.verts.index_update()
bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
print('tris', sum(len(p.vertices)-2 for p in me.polygons), 'verts', len(me.vertices))

# ---------- 구역(색칠 칸)과 뼈 무게 ----------
def sst(a, b, x):               # smoothstep (a→b)
    t = max(0, min(1, (x-a)/(b-a))); return t*t*(3-2*t)
def arm_t(p, s):                # 어깨에서 팔 방향으로 얼마나 왔나
    return float((pa(p) - sh(s)) @ adir(s))
def pa(v): return np.array([v.x, v.y, v.z])
def zone_of(p, near, s):
    if near == 'head' or p.z > Z_NECK: return 0
    if (near.startswith('arm') or p.z > .85) and abs(p.x) > X_SHD:
        t = arm_t(p, s); return 2 if t < C_SLV else (3 if t < C_WRIST else 0)
    if p.z < Z_ANK: return 0
    if p.z < Z_CRO: return 5 if p.z > KNEE_Z else 6
    return 1 if p.z > Z_HEM else 4                      # 0 피부 1 윗몸 2 위팔 3 아래팔 4 골반 5 허벅지 6 정강이
def near_of(d, is_head):
    return 'head' if is_head else min((k for k in d if k != 'head'), key=lambda k: float(d[k]))
ZONE = {}
weights = []
ARMW = {}
for v in me.vertices:
    p = v.co; d = parts(pa(p)); near = near_of(d, v.index >= NBODY)
    s = -1 if p.x < 0 else 1; k = 'L' if s < 0 else 'R'
    ZONE[v.index] = zone_of(p, near, s)
    w = {'body': 1.0}
    # 머리는 통째로 돌고, 목은 턱 밑에서만 조금 따라감
    wh = 1.0 if near == 'head' else sst(NECK_Z-.01, NECK_Z+.04, p.z)
    if wh > 0: w['head'] = wh
    t_ = arm_t(p, s); wa = 0
    if wh == 0:
        dt, da = float(d['torso']), float(d['arm'+k])
        wa = sst(-.035, .06, t_) * sst(-.03, .03, dt - da)         # 팔 쪽에 가까울수록, 팔 방향으로 갈수록
        if t_ > .10 and near.startswith('arm'): wa = 1.0
    if wa > 0: w['arm'+k] = wa
    ARMW[v.index] = wa
    if p.z < .70 and near[:3] != 'arm':
        wl = sst(.68, .55, p.z) * sst(.0, .04, abs(p.x)) * (1-wa)
        if wl > 0:
            ws = sst(KNEE_Z+.05, KNEE_Z-.05, p.z)
            if wl*(1-ws) > 0: w['leg'+k] = wl*(1-ws)
            if wl*ws > 0: w['shin'+k] = wl*ws
    rest = 1 - sum(x for n, x in w.items() if n != 'body')
    w['body'] = max(0, rest)
    tot = sum(w.values()); weights.append({n: x/tot for n, x in w.items() if x/tot > .002})

uv = me.uv_layers.new(name='UVMap')
for poly in me.polygons:
    c = Vector(poly.center); d = parts(pa(c)); near = near_of(d, poly.vertices[0] >= NBODY); s = -1 if c.x < 0 else 1
    wa_ = sum(ARMW[vi] for vi in poly.vertices)/len(poly.vertices)
    z = zone_of(c, near, s)
    for li in poly.loop_indices: uv.data[li].uv = ((z+.5)/8, .5)

# ---------- 그늘 정점 색: 턱 밑·겨드랑이·가랑이를 따뜻하게 ----------
from mathutils.bvhtree import BVHTree
tree = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
AOC = ao_colors([v.co for v in me.vertices], [v.normal for v in me.vertices], [tree], .13, 1.1)
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
for i, c in enumerate(AOC): ca.data[i].color = (*c, 1)
me.color_attributes.active_color = ca

# ---------- 뼈대 ----------
arm = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm); col.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
E = arm.edit_bones
def bone(name, head, tail, parent=None):
    b = E.new(name); b.head = head; b.tail = tail
    if parent: b.parent = E[parent]
    return b
def lv(v): return Vector((v[0], v[1], low(v[2])))
for v in me.vertices: v.co.z = low(v.co.z)                                   # 다리 줄이기(무게·구역·그늘은 줄이기 전에 계산)
bone('body', (0, 0, .0), (0, 0, .7))
bone('head', lv((0, 0, NECK_Z)), lv((0, 0, 1.45)), 'body')
for s in (-1, 1):
    k = 'L' if s < 0 else 'R'
    bone('arm'+k, lv(sh(s)), lv(sh(s) + adir(s)*ARM_LEN), 'body')
    bone('leg'+k, lv((s*HIP_X, 0, HIP_Z)), lv((s*HIP_X, 0, KNEE_Z)), 'body')
    bone('shin'+k, lv((s*HIP_X, 0, KNEE_Z)), (s*HIP_X, 0, .03), 'leg'+k)
bpy.ops.object.mode_set(mode='OBJECT')
for n in ['body', 'head', 'armL', 'armR', 'legL', 'legR', 'shinL', 'shinR']: ob.vertex_groups.new(name=n)
for v, w in zip(me.vertices, weights):
    for n, x in w.items(): ob.vertex_groups[n].add([v.index], x, 'REPLACE')
ob.parent = rig; m = ob.modifiers.new('rig', 'ARMATURE'); m.object = rig
mat = bpy.data.materials.new('morak_body'); ob.data.materials.append(mat)

os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/avatar.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT + '/avatar.glb', export_format='GLB', use_selection=True,
                          export_skins=True, export_animations=False, export_yup=True,
                          export_texcoords=True, export_normals=True, export_materials='PLACEHOLDER', export_vertex_color='ACTIVE')
print('done')
