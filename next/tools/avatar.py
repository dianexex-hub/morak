# 모락 NEXT — 한 덩어리 아바타 몸 (Blender 5.3)
# 좌표: three(x, y, z) = blender(x, -z, y). 얼굴은 three +z = blender -y.
# 치수는 v4.0 아바타와 같게 맞춤(머리 중심 높이 1.15·반지름 .27, 어깨 (±.34, .84), 골반 (±.12, .38), 무릎 .20)
#  → 기존 얼굴·머리카락·모자·액세서리를 그대로 얹을 수 있음.
# 결과: 뼈대(body, head, armL/R, legL/R, shinL/R) + 한 메시 + 구역 UV(u=(구역+.5)/8, 게임에서 8칸 팔레트로 색칠)
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection
A = .8                                    # 묶는 자세의 팔 벌림(라디안). 게임 코드 NX_BIND 와 같아야 함
# ===== 4.5등신 (2026-12-26): 머리 지름 .33, 키 약 1.46. 뼈 자리는 게임 nx-avatar.js 의 NX_PIV 와 같아야 함 =====
HEAD_C, HEAD_R = Vector((0, 0, 1.299)), .1815
NECK_Z = 1.20
SH = {s: Vector((s*.215, 0, 1.03)) for s in (-1, 1)}
ADIR = {s: Vector((s*math.sin(A), 0, -math.cos(A))) for s in (-1, 1)}
HIP = {s: Vector((s*.085, 0, .60)) for s in (-1, 1)}
KNEE_Z = .31
ARM_LEN = .50                              # 어깨~손목
Z_HEM, Z_ANK, Z_NECK = .72, .08, 1.10       # 윗옷 밑단, 발목, 목 아래 자르는 높이
C_SLV, C_LONG, C_WRIST = .15, .33, .44      # 팔 구역 경계(어깨에서 팔 방향 거리): 반팔·긴팔·손목

def sd_ell(p, c, r):            # 타원체 (근사). p: (...,3)
    q = (p - np.array([c.x, c.y, c.z])) / np.array(r)
    return (np.linalg.norm(q, axis=-1) - 1) * min(r)
def sd_cap(p, a, b, ra, rb):    # 굵기가 변하는 캡슐
    a = np.array([a.x, a.y, a.z]); b = np.array([b.x, b.y, b.z])
    pa, ba = p - a, b - a; h = np.clip((pa @ ba) / (ba @ ba), 0, 1)
    return np.linalg.norm(pa - ba * h[..., None], axis=-1) - (ra + (rb - ra) * h)
def sd_ell_ax(p, c, axis, ra, rp):   # 축 방향 길이 ra, 가로 반지름 rp 인 타원체(손용)
    c = np.array([c.x, c.y, c.z]); ax = np.array([axis.x, axis.y, axis.z]); d = p - c
    a = d @ ax; perp = np.linalg.norm(d - a[..., None]*ax, axis=-1)
    return (np.sqrt((a/ra)**2 + (perp/rp)**2) - 1) * min(ra, rp)
def smin(a, b, k):
    h = np.clip(.5 + .5*(b-a)/k, 0, 1); return b + (a-b)*h - k*h*(1-h)

def parts(p):
    d = {}
    d['head'] = sd_ell(p, HEAD_C, (HEAD_R, HEAD_R*.96, HEAD_R*.98))
    d['neck'] = sd_cap(p, Vector((0, 0, 1.08)), Vector((0, 0, 1.22)), .07, .066)
    d['chest'] = sd_ell(p, Vector((0, 0, .92)), (.225, .145, .20))
    d['waist'] = sd_ell(p, Vector((0, 0, .76)), (.19, .13, .15))
    d['trap'] = sd_ell(p, Vector((0, 0, 1.06)), (.19, .1, .075))                     # 목에서 어깨로 내려가는 비탈
    d['hipb'] = sd_ell(p, Vector((0, .005, .63)), (.2, .14, .12))
    for s in (-1, 1):
        k = 'L' if s < 0 else 'R'
        d['leg'+k] = sd_cap(p, HIP[s] + Vector((0, 0, .02)), Vector((s*.085, 0, KNEE_Z)), .094, .068)
        d['shn'+k] = sd_cap(p, Vector((s*.085, 0, KNEE_Z)), Vector((s*.085, 0, .085)), .068, .05)
        d['foot'+k] = sd_ell(p, Vector((s*.09, -.05, .045)), (.072, .125, .055))
        a0 = SH[s] - ADIR[s]*.03
        d['arm'+k] = sd_cap(p, a0, SH[s] + ADIR[s]*ARM_LEN*.92, .068, .05)
        d['hand'+k] = sd_ell_ax(p, SH[s] + ADIR[s]*(ARM_LEN+.035), ADIR[s], .085, .056)
        d['dlt'+k] = sd_ell(p, SH[s] + Vector((-s*.01, 0, .0)), (.085, .08, .085))   # 어깨 둥글게
    return d
def field(p):
    d = parts(p)
    body = smin(smin(d['chest'], d['waist'], .09), d['hipb'], .09)
    body = smin(body, d['trap'], .07); body = smin(body, d['neck'], .05); body = smin(body, d['head'], .04)
    for k in 'LR':
        leg = smin(smin(d['leg'+k], d['shn'+k], .05), d['foot'+k], .035)
        arm = smin(smin(d['arm'+k], d['hand'+k], .035), d['dlt'+k], .05)
        body = smin(body, leg, .05); body = smin(body, arm, .05)
    return body

# 격자에서 거리장을 표본 → 마칭 큐브 → Blender 에서 정리
try:
    from skimage.measure import marching_cubes
except ImportError:
    marching_cubes = None
step = .011
xs = np.arange(-.72, .72+step, step); ys = np.arange(-.30, .30+step, step); zs = np.arange(-.02, 1.50+step, step)
G = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1)
vol = field(G).astype(np.float32)
verts, faces, _, _ = marching_cubes(vol, 0.0, spacing=(step, step, step))
verts = verts + np.array([xs[0], ys[0], zs[0]])
me = bpy.data.meshes.new('morak_body'); me.from_pydata(verts.tolist(), [], faces[:, ::-1].tolist()); me.update()
ob = bpy.data.objects.new('morak_body', me); col.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0005)
bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
dec = ob.modifiers.new('d', 'DECIMATE'); dec.ratio = 2700 / len(me.polygons)
bpy.ops.object.modifier_apply(modifier='d')
bm = bmesh.new(); bm.from_mesh(me)
def cut(co, no):
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-5, plane_co=co, plane_no=no)
for z in (Z_HEM, KNEE_Z, Z_ANK, Z_NECK): cut((0, 0, z), (0, 0, 1))      # 밑단·무릎·발목·목
for s_ in (-1, 1):
    for t in (C_SLV, C_LONG, C_WRIST): cut(SH[s_] + ADIR[s_]*t, ADIR[s_])   # 반팔·긴팔·손목
bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
print('tris', sum(len(p.vertices)-2 for p in me.polygons), 'verts', len(me.vertices))

# ---------- 구역(색칠 칸)과 뼈 무게 ----------
def sst(a, b, x):               # smoothstep (a→b)
    t = max(0, min(1, (x-a)/(b-a))); return t*t*(3-2*t)
def arm_t(p, s):                # 어깨에서 팔 방향으로 얼마나 왔나
    return (p - SH[s]).dot(ADIR[s])
def pa(v): return np.array([v.x, v.y, v.z])
def zone_of(p, near, s):
    if near in ('head', 'neck') or p.z > Z_NECK: return 0
    if near.startswith('hand') or near.startswith('foot') or p.z < Z_ANK: return 0
    if near.startswith('arm'):
        t = arm_t(p, s); return 2 if t < C_SLV else (3 if t < C_LONG else (0 if t > C_WRIST else 3))
    if near.startswith('leg') or near.startswith('shn'): return 5 if p.z > KNEE_Z else 6
    return 1 if p.z > Z_HEM else 4                      # 0 피부 1 윗몸 2 위팔 3 아래팔 4 골반 5 허벅지 6 정강이
ZONE = {}
weights = []
ARMW = {}
for v in me.vertices:
    p = v.co; d = parts(pa(p)); near = min(d, key=lambda k: float(d[k]))
    s = -1 if p.x < 0 else 1; k = 'L' if s < 0 else 'R'
    ZONE[v.index] = zone_of(p, near, s)
    w = {'body': 1.0}
    wh = sst(NECK_Z-.07, NECK_Z+.03, p.z)
    if wh > 0: w['head'] = wh
    t_ = arm_t(p, s)
    if near.startswith(('arm', 'hand')): wa = sst(-.04, .05, t_)
    elif (p - SH[s]).length < .09: wa = sst(-.02, .05, t_) * .6
    else: wa = 0
    if wa > 0: w['arm'+k] = wa
    ARMW[v.index] = wa
    if p.z < .70 and abs(p.x) < .2 and not near.startswith(('arm', 'hand')):   # 팔이 벌어진 묶는 자세에서 손이 다리 무게를 받지 않게
        wl = sst(.68, .56, p.z) * sst(.0, .04, abs(p.x))
        if wl > 0:
            ws = sst(KNEE_Z+.05, KNEE_Z-.05, p.z)
            if wl*(1-ws) > 0: w['leg'+k] = wl*(1-ws)
            if wl*ws > 0: w['shin'+k] = wl*ws
    rest = 1 - sum(x for n, x in w.items() if n != 'body')
    w['body'] = max(0, rest)
    tot = sum(w.values()); weights.append({n: x/tot for n, x in w.items() if x/tot > .002})

uv = me.uv_layers.new(name='UVMap')
for poly in me.polygons:
    c = Vector(poly.center); d = parts(pa(c)); near = min(d, key=lambda k: float(d[k])); s = -1 if c.x < 0 else 1
    wa_ = sum(ARMW[vi] for vi in poly.vertices)/len(poly.vertices)
    if wa_ > .5 and not near.startswith('hand') and not near.startswith('arm'): near = 'arm'
    z = zone_of(c, near, s)
    for li in poly.loop_indices: uv.data[li].uv = ((z+.5)/8, .5)

# ---------- 뼈대 ----------
arm = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm); col.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
E = arm.edit_bones
def bone(name, head, tail, parent=None):
    b = E.new(name); b.head = head; b.tail = tail
    if parent: b.parent = E[parent]
    return b
bone('body', (0, 0, .0), (0, 0, .7))
bone('head', (0, 0, NECK_Z), (0, 0, 1.45), 'body')
for s in (-1, 1):
    k = 'L' if s < 0 else 'R'
    bone('arm'+k, SH[s], SH[s] + ADIR[s]*ARM_LEN, 'body')
    bone('leg'+k, HIP[s], (s*.085, 0, KNEE_Z), 'body')
    bone('shin'+k, (s*.085, 0, KNEE_Z), (s*.085, 0, .03), 'leg'+k)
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
                          export_texcoords=True, export_normals=True, export_materials='PLACEHOLDER')
print('done')
