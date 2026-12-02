# 모락 NEXT — 나무·석등 모형 (Blender 5.3)
# 한 파일(nature.glb)에 물체 4개: maple(단풍나무) · pine(소나무, 뒷산 숲) · lantern(석등 몸) · lantern_glow(석등 불창)
# 모두 한 장의 구운 텍스처(질감·그늘만, 색조는 게임 실시간 조명)를 같이 씀 → 게임에서 종류마다 InstancedMesh 하나(그리기 1번).
# 좌표: three(x, y, z) = blender(x, -z, y). 각 물체의 원점은 밑바닥 가운데.
# 사용: /home/claude/bvenv/bin/python next/tools/nature.py -- /home/claude/out
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, noise, Matrix

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
os.makedirs(OUT, exist_ok=True)
TEX = 1024
random.seed(5)
# 치수 (게임 s=1 기준, m)
MAPLE_H = 4.6     # 예전 단풍: 줄기 2.2 + 잎 덩어리 ~4.4
PINE_H = 8.0      # 예전 뒷산 소나무: 높이 8 원뿔
LANT_H = 2.0      # 예전 석등: 꼭대기 ~2.0, 불빛 높이 1.5

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection

def mat_noise(name, c, nscale=6, var=.25, c2=None, mix_scale=1.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    N = m.node_tree.nodes; L = m.node_tree.links; bsdf = N['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = .9
    for k in ('Specular IOR Level', 'Specular'):
        if k in bsdf.inputs: bsdf.inputs[k].default_value = 0.0
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = nscale; nz.inputs['Detail'].default_value = 8
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (c[0]*(1-var), c[1]*(1-var), c[2]*(1-var), 1)
    ramp.color_ramp.elements[1].color = (min(1, c[0]*(1+var)), min(1, c[1]*(1+var)), min(1, c[2]*(1+var)), 1)
    L.new(nz.outputs['Fac'], ramp.inputs['Fac']); out = ramp.outputs['Color']
    if c2:  # 큰 얼룩으로 두 번째 색 섞기 (잎 색 변화)
        nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = mix_scale
        L.new(tc.outputs['Object'], nz2.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .45; mr.inputs['From Max'].default_value = .62
        L.new(nz2.outputs['Fac'], mr.inputs['Value'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['B'].default_value = (*c2, 1)
        L.new(mr.outputs['Result'], mx.inputs['Factor']); L.new(out, mx.inputs['A']); out = mx.outputs['Result']
    L.new(out, bsdf.inputs['Base Color'])
    return m

M_BARK  = mat_noise('bark', (0.22, 0.15, 0.10), 14, .35)
M_PBARK = mat_noise('pine_bark', (0.26, 0.17, 0.12), 10, .3)
M_MAPLE = mat_noise('maple_leaf', (0.92, 0.22, 0.06), 9, .22, c2=(1.0, 0.56, 0.08), mix_scale=1.2)
M_PINE  = mat_noise('pine_leaf', (0.09, 0.20, 0.12), 11, .35, c2=(0.13, 0.25, 0.11), mix_scale=1.0)
M_STONE = mat_noise('lantern_stone', (0.76, 0.73, 0.67), 7, .18, c2=(0.52, 0.56, 0.40), mix_scale=2.2)
M_GLOW  = bpy.data.materials.new('glow')

def new_obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o); return o

def lump(bm, center, r, sq=1.0, seed=0, amp=.28, sub=2):
    """울퉁불퉁한 덩어리 (잎 뭉치)"""
    g = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)['verts']
    off = Vector((seed*3.7, seed*1.3, seed*2.9))
    for v in g:
        d = v.co.normalized(); n = noise.noise(d*2.2 + off)
        v.co = Vector((d.x*r, d.y*r, d.z*r*sq)) * (1 + amp*n) + Vector(center)
    return g

def tube(bm, p0, p1, r0, r1, seg=7):
    """두 점을 잇는 원통 (가지·줄기)"""
    p0 = Vector(p0); p1 = Vector(p1); ax = (p1-p0); L = ax.length; ax.normalize()
    g = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=L)['verts']
    rot = Vector((0, 0, 1)).rotation_difference(ax).to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=Matrix.Translation((p0+p1)/2) @ rot, verts=g)
    return g

def assign(o, mats_by_face):
    for m in dict.fromkeys(mats_by_face): o.data.materials.append(m)
    idx = {m: i for i, m in enumerate(o.data.materials)}
    for p, m in zip(o.data.polygons, mats_by_face): p.material_index = idx[m]

# ---------- 단풍나무 ----------
def build_maple():
    bm = bmesh.new(); fm = []
    def add(verts_before, m):
        fm.extend([m]*(len(bm.faces)-verts_before))
    n0 = len(bm.faces); tube(bm, (0, 0, 0), (.05, .02, 1.9), .2, .13, 8); add(n0, M_BARK)
    br = [((.05, .02, 1.6), (.75, .3, 2.6)), ((.05, .02, 1.75), (-.6, .45, 2.75)), ((.05, .02, 1.9), (.1, -.7, 2.9)), ((.05, .02, 1.85), (.0, .1, 3.2))]
    for a, b in br:
        n0 = len(bm.faces); tube(bm, a, b, .1, .055, 6); add(n0, M_BARK)
    cl = [((.0, .0, 3.35), 1.15), ((.85, .35, 2.95), .85), ((-.75, .5, 3.05), .85), ((.15, -.8, 3.05), .82),
          ((-.5, -.45, 3.6), .7), ((.55, -.25, 3.75), .72), ((.1, .6, 3.85), .7), ((-.9, -.2, 2.75), .6), ((.95, -.5, 2.7), .55)]
    for i, (c, r) in enumerate(cl):
        n0 = len(bm.faces); lump(bm, c, r, .78, i+1); add(n0, M_MAPLE)
    o = new_obj('maple', bm); assign(o, fm)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---------- 소나무 (뒷산 숲, 층층이 처진 잎) ----------
def build_pine():
    bm = bmesh.new(); fm = []
    n0 = len(bm.faces); tube(bm, (0, 0, 0), (0, 0, PINE_H*.92), .26, .06, 7); fm += [M_PBARK]*(len(bm.faces)-n0)
    tiers = 5
    for t in range(tiers):
        f = t/(tiers-1)
        z0 = PINE_H*(.16 + .66*f); r = 2.25*(1-.72*f); h = PINE_H*(.30 - .09*f)
        n0 = len(bm.faces)
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=r, radius2=r*.08, depth=h)['verts']
        for v in g:
            v.co.z += z0 + h/2
            if v.co.z < z0 + h*.1:     # 아래 가장자리: 들쭉날쭉 + 끝이 처짐
                a = math.atan2(v.co.y, v.co.x); k = 1 + .22*math.sin(a*5 + t*1.7) + .12*noise.noise(Vector((a*2, t, 0)))
                v.co.x *= k; v.co.y *= k; v.co.z -= .25*k*(1-f*.5)
        fm += [M_PINE]*(len(bm.faces)-n0)
    o = new_obj('pine', bm); assign(o, fm)
    for p in o.data.polygons: p.use_smooth = False
    return o

# ---------- 석등 (팔각, 불창 4개) ----------
def build_lantern():
    bm = bmesh.new()
    def octa(z0, z1, r0, r1, seg=8):
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=z1-z0)['verts']
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi/seg, 4, 'Z'), verts=g)
        bmesh.ops.translate(bm, vec=(0, 0, (z0+z1)/2), verts=g); return g
    octa(0, .16, .42, .40)          # 받침돌
    octa(.16, .30, .30, .22)        # 아래 연꽃 받침(좁아짐)
    octa(.30, .95, .12, .11)        # 기둥
    octa(.95, 1.10, .20, .32)       # 위 받침(넓어짐)
    octa(1.10, 1.16, .33, .33)
    # 화사석(불 넣는 칸): 기둥 4개 사이로 불창
    for k in range(4):
        a = k*math.pi/2 + math.pi/4
        g = bmesh.ops.create_cube(bm, size=1)['verts']
        bmesh.ops.scale(bm, vec=(.09, .09, .38), verts=g)
        bmesh.ops.translate(bm, vec=(math.cos(a)*.19, math.sin(a)*.19, 1.35), verts=g)
    octa(1.54, 1.60, .34, .36)
    # 옥개석(지붕): 넓게 퍼졌다가 처마 끝이 살짝 들림
    g = octa(1.60, 1.82, .56, .10)
    for v in g:
        if v.co.z < 1.65: v.co.z += .05
    octa(1.82, 1.88, .10, .08)
    g = bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=.09)['verts']   # 보주
    bmesh.ops.translate(bm, vec=(0, 0, 1.97), verts=g)
    o = new_obj('lantern', bm); o.data.materials.append(M_STONE)
    md = o.modifiers.new('bv', 'BEVEL'); md.width = .012; md.segments = 1; md.limit_method = 'ANGLE'
    # 불창(따로: 게임에서 밤에 켜지는 재질)
    bm = bmesh.new(); g = bmesh.ops.create_cube(bm, size=1)['verts']
    bmesh.ops.scale(bm, vec=(.30, .30, .36), verts=g); bmesh.ops.translate(bm, vec=(0, 0, 1.35), verts=g)
    gl = new_obj('lantern_glow', bm); gl.data.materials.append(M_GLOW)
    return o, gl

maple = build_maple(); pine = build_pine(); lant, glow = build_lantern()
# 굽기 동안 서로 그늘이 안 지게 떨어뜨려 놓음
maple.location = (0, 0, 0); pine.location = (12, 0, 0); lant.location = (-8, 0, 0); glow.location = (-8, 0, 0)
for o in (maple, pine, lant):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    print(o.name, 'tris', sum(len(p.vertices)-2 for p in o.data.polygons))

# ---------- UV (세 물체를 한 장에) + 굽기 ----------
bpy.ops.object.select_all(action='DESELECT')
for o in (maple, pine, lant): o.select_set(True)
bpy.context.view_layer.objects.active = maple
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(55), island_margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')
# 텍스처 자리 나누기: 멀리서 보는 소나무는 작게, 가까이 보는 석등은 크게
for o, k in ((pine, .45), (lant, 1.8), (maple, 1.0)):
    for d in o.data.uv_layers.active.data: d.uv *= k
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True, margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')
img = bpy.data.images.new('nature_bake', TEX, TEX, alpha=False)
for o in (maple, pine, lant):
    for m in o.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; n.select = True; m.node_tree.nodes.active = n
w = bpy.data.worlds.new('w'); sc.world = w; w.color = (1, 1, 1)
w.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); gnd = bpy.context.object
gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.3, .3, .3, 1); gnd.data.materials.append(gm)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 64; sc.render.bake.margin = 6
bpy.ops.object.select_all(action='DESELECT')
for o in (maple, pine, lant): o.select_set(True)
bpy.context.view_layer.objects.active = maple
bpy.ops.object.bake(type='COMBINED')
img.filepath_raw = OUT + '/nature_bake.png'; img.file_format = 'PNG'; img.save()

# ---------- 내보내기: 구운 텍스처 재질 하나 ----------
bpy.data.objects.remove(gnd)
fm = bpy.data.materials.new('nature'); fm.use_nodes = True
tn = fm.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
fm.node_tree.links.new(tn.outputs['Color'], fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for o in (maple, pine, lant):
    o.data.materials.clear(); o.data.materials.append(fm); o.location = (0, 0, 0)
glow.location = (0, 0, 0)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/nature.blend')
bpy.ops.object.select_all(action='DESELECT')
for o in (maple, pine, lant, glow): o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT + '/nature.glb', export_format='GLB', use_selection=True,
                          export_image_format='JPEG', export_jpeg_quality=85, export_normals=True,
                          export_texcoords=True, export_materials='EXPORT', export_yup=True)
print('done', os.path.getsize(OUT + '/nature.glb'))
