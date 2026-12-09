# 노곤 — 한옥 날개채 1채 (Blender 5.3). 같은 모형을 돌려 세워 날개채 3채로 씀.
# 정면 5칸 x 측면 2칸, 팔작지붕 느낌의 곡선 우진각 지붕, 기단·주춧돌·기둥·창호·툇마루.
# 좌표: 정면(마당 쪽) = blender -y = three +z. 바닥 중심이 원점.
# 실행: /home/claude/bvenv/bin/python next/tools/hanok.py -- /home/claude/out
#  → hanok.glb(구운 텍스처 1장), hanok.blend, hanok_layout.png(본채+날개채 3채 배치 미리보기)
import bpy, bmesh, math, sys, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
os.makedirs(OUT, exist_ok=True)
TEX = 1024
# ---- 치수 (m) ----
BAY, NX, NY = 2.4, 5, 2            # 칸 너비, 정면 칸 수, 측면 칸 수
BW, BD = BAY*NX, BAY*NY            # 몸채 12 x 4.8
PLINTH_H, PLINTH_PAD = .6, .9      # 기단 높이, 몸채 밖으로 나온 폭
COL_H, COL_R = 2.7, .14            # 기둥
OVER = 1.5                         # 처마 내밈
EAVE_Z_DROP = .15                  # 처마 끝이 기둥 위보다 살짝 낮게
ROOF_H = 2.3                       # 처마 끝 ~ 용마루 높이
LIFT = .55                         # 추녀(모서리) 들림

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection
objs = []

def mat(name, c, rough=.8, kind=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    if kind is None:
        b.inputs['Base Color'].default_value = (*c, 1); return m
    tc = N.new('ShaderNodeTexCoord'); ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (c[0]*.7, c[1]*.7, c[2]*.7, 1)
    ramp.color_ramp.elements[1].color = (min(1,c[0]*1.2), min(1,c[1]*1.2), min(1,c[2]*1.2), 1)
    if kind == 'wood':      # 나뭇결
        t = N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = 6; t.inputs['Distortion'].default_value = 6
        t.wave_type = 'BANDS'; t.bands_direction = 'Z'
        L.new(tc.outputs['Object'], t.inputs['Vector']); L.new(t.outputs['Fac'], ramp.inputs['Fac'])
    elif kind == 'tile':    # 기왓골 (x 방향 골) + 얼룩
        t = N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = 1.6; t.wave_profile = 'SIN'
        t.bands_direction = 'X'
        L.new(tc.outputs['Object'], t.inputs['Vector']); L.new(t.outputs['Fac'], ramp.inputs['Fac'])
    elif kind == 'stone':
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 4; t.inputs['Detail'].default_value = 8
        L.new(tc.outputs['Object'], t.inputs['Vector']); L.new(t.outputs['Fac'], ramp.inputs['Fac'])
    L.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m

M_STONE = mat('stone', (.55,.53,.49), .9, 'stone')
M_WOOD  = mat('wood', (.42,.27,.16), .7, 'wood')
M_WOODL = mat('wood_light', (.62,.45,.28), .7, 'wood')
M_PLAST = mat('plaster', (.90,.88,.82), .95)
M_HANJI = mat('hanji', (.96,.92,.80), .9)
M_TILE  = mat('tile', (.20,.21,.23), .6, 'tile')
M_RIDGE = mat('ridge', (.15,.15,.17), .6)
M_MORT  = mat('mortar', (.92,.92,.90), .9)
M_DAN   = mat('dancheong', (.36,.55,.50), .7)   # 처마 밑 단청(뜨는 초록) 띠

def box(sx, sy, sz, loc, m, rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0,0,rot))
    o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(m); objs.append(o); return o
def cyl(r, h, loc, m, v=10):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc)
    o = bpy.context.object; o.data.materials.append(m); objs.append(o); return o

# ---- 기단 + 계단 ----
PW, PD = BW + 2*PLINTH_PAD, BD + 2*PLINTH_PAD
box(PW, PD, PLINTH_H, (0, 0, PLINTH_H/2), M_STONE)
for i in range(3):   # 정면 가운데 돌계단 3단
    box(2.2, .38, PLINTH_H*(i+1)/3, (0, -PD/2 - .38*(3-i) + .19, PLINTH_H*(i+1)/6), M_STONE)

# ---- 주춧돌 + 기둥 ----
Z0 = PLINTH_H
xs = [-BW/2 + BAY*i for i in range(NX+1)]
ys = [-BD/2 + BAY*j for j in range(NY+1)]
for x in xs:
    for y in ys:
        if abs(y) < 1e-6 and 0 < xs.index(x) < NX: continue   # 가운데 줄은 양 끝만
        box(.46, .46, .22, (x, y, Z0 + .11), M_STONE)
        cyl(COL_R, COL_H, (x, y, Z0 + .22 + COL_H/2), M_WOOD)
ZT = Z0 + .22 + COL_H          # 기둥 위
# 창방·도리 (기둥 위 가로 부재)
for y in (-BD/2, BD/2):
    box(BW + .4, .24, .3, (0, y, ZT - .15), M_WOOD)
    box(BW + .4, .26, .14, (0, y, ZT - .38), M_DAN)
for x in (-BW/2, BW/2):
    box(.24, BD + .4, .3, (x, 0, ZT - .15), M_WOOD)

# ---- 벽: 뒤·옆은 회벽 + 아래 인방, 정면은 창호(띠살문) ----
WH = COL_H - .1
def wall_panel(cx, cy, w, along_x, front):
    sx, sy = (w - 2*COL_R, .12) if along_x else (.12, w - 2*COL_R)
    zc = Z0 + .22 + WH/2
    if not front:
        box(sx, sy, WH, (cx, cy, zc), M_PLAST)
        # 하인방·중인방 (나무 띠)
        for z in (Z0 + .32, Z0 + .22 + WH*.55):
            box(sx + .02 if along_x else .16, .16 if along_x else sy + .02, .12, (cx, cy, z), M_WOOD)
        # 작은 봉창
        box(sx*.28 if along_x else .14, .14 if along_x else sy*.28, .5, (cx, cy, Z0 + .22 + WH*.75), M_HANJI)
        return
    # 정면 창호: 문 두 짝(한지) + 살대
    box(sx, sy, WH, (cx, cy + .02, zc), M_HANJI)
    box(sx, .16, .16, (cx, cy, Z0 + .3), M_WOOD)      # 문지방
    box(sx, .16, .14, (cx, cy, Z0 + .22 + WH - .07), M_WOOD)
    box(.07, .16, WH, (cx, cy - .02, zc), M_WOOD)      # 두 짝 사이
    nv = 6
    for k in range(1, nv):                              # 세로 살
        box(.025, .05, WH*.9, (cx - sx/2 + sx*k/nv, cy - .07, zc), M_WOODL)
    for z in (.18, .5, .82):                            # 가로 살 (띠살)
        for dz in (-.05, 0, .05):
            box(sx, .05, .022, (cx, cy - .07, Z0 + .22 + WH*z + dz), M_WOODL)

for i in range(NX):
    cx = xs[i] + BAY/2
    wall_panel(cx, -BD/2, BAY, True, True)
    wall_panel(cx,  BD/2, BAY, True, False)
for j in range(NY):
    cy = ys[j] + BAY/2
    wall_panel(-BW/2, cy, BAY, False, False)
    wall_panel( BW/2, cy, BAY, False, False)

# ---- 툇마루 (정면) ----
TM_D = PLINTH_PAD - .1
box(BW, TM_D, .1, (0, -BD/2 - TM_D/2, Z0 + .42), M_WOODL)
for x in xs[1:-1]:
    box(.12, .12, .4, (x, -BD/2 - TM_D + .1, Z0 + .2), M_WOOD)

# ---- 지붕: 곡선 우진각(처마 곡선 + 추녀 들림) ----
RW, RD = BW + 2*OVER, BD + 2*OVER
hw, hd = RW/2, RD/2
EZ = ZT + .25 - EAVE_Z_DROP
NXg, NYg = 64, 32
bm = bmesh.new(); grid = []
for j in range(NYg + 1):
    row = []
    for i in range(NXg + 1):
        x = -hw + RW*i/NXg; y = -hd + RD*j/NYg
        d = min(hw - abs(x), hd - abs(y))           # 처마 선에서 안쪽으로 거리
        t = min(d/hd, 1.0)
        z = EZ + ROOF_H*(t**1.35)                    # 오목한 지붕 곡선
        z += LIFT*((abs(x)/hw)*(abs(y)/hd))**3*(1-t)**2   # 모서리(추녀)일수록 들림
        row.append(bm.verts.new((x, y, z)))
    grid.append(row)
for j in range(NYg):
    for i in range(NXg):
        bm.faces.new((grid[j][i], grid[j][i+1], grid[j+1][i+1], grid[j+1][i]))
me = bpy.data.meshes.new('roof'); bm.to_mesh(me); bm.free()
roof = bpy.data.objects.new('roof', me); col.objects.link(roof); me.materials.append(M_TILE)
sol = roof.modifiers.new('s', 'SOLIDIFY'); sol.thickness = .22; sol.offset = -1
objs.append(roof)
RZ = EZ + ROOF_H
RL = RW - 2*hd                                       # 용마루 길이
box(RL + .3, .36, .34, (0, 0, RZ + .1), M_RIDGE)
box(RL + .2, .40, .08, (0, 0, RZ - .05), M_MORT)    # 착고 (흰 줄)
for s in (-1, 1):                                    # 용마루 양 끝 살짝 들림
    o = box(.5, .38, .5, (s*(RL/2 + .2), 0, RZ + .22), M_RIDGE); o.rotation_euler = (0, s*.35, 0)
# 처마 밑 서까래 끝 (정면·뒷면 줄)
for y in (-hd + .35, hd - .35):
    for k in range(int(RW/.45)):
        x = -hw + .5 + k*.45
        if abs(x) > hw - .6: continue
        cyl(.06, .7, (x, y*0.93, EZ + .02), M_WOODL, 6).rotation_euler = (math.pi/2 - .25*(1 if y < 0 else -1), 0, 0)

# ---- 하나로 합치기 ----
bpy.ops.object.select_all(action='DESELECT')
for o in objs:
    o.select_set(True); bpy.context.view_layer.objects.active = o
for o in objs:
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
bpy.context.view_layer.objects.active = objs[0]
bpy.ops.object.convert(target='MESH')
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
bpy.ops.object.join()
ob = bpy.context.object; ob.name = 'hanok'; ob.data.name = 'hanok'
print('tris', sum(len(p.vertices)-2 for p in ob.data.polygons))

# ---- 하늘·땅 (미리보기·굽기 공용) ----
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (1, 1, 1, 1); bg.inputs['Strength'].default_value = 1.0
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0)); gnd = bpy.context.object
gm = mat('ground', (.35,.33,.30), .95); gnd.data.materials.append(gm)

# ---- 배치 미리보기: 본채(통유리, 임시 상자) + 날개채 3채, 끊어진 ㅁ자 ----
def preview():
    extra = []
    gl = bpy.data.materials.new('glass'); gl.use_nodes = True
    b = gl.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.55,.70,.78,1)
    b.inputs['Roughness'].default_value = .08; b.inputs['Metallic'].default_value = .3
    fr = mat('frame', (.15,.15,.16), .5)
    # 본채: 북쪽(+y) 24 x 12, 3층
    MW, MD, MH = 32, 12, 11
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 22, MH/2)); m = bpy.context.object
    m.scale = (MW, MD, MH); m.data.materials.append(gl); extra.append(m)
    for z in (0, 3.6, 7.2, MH):      # 층 슬래브
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 22, z + .15)); s = bpy.context.object
        s.scale = (MW + .6, MD + .6, .3); s.data.materials.append(fr); extra.append(s)
    for k in range(17):              # 세로 멀리언
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-MW/2 + k*MW/16, 22 - MD/2 - .05, MH/2)); s = bpy.context.object
        s.scale = (.12, .12, MH); s.data.materials.append(fr); extra.append(s)
    # 날개채: 서(본채 서쪽 끝에 붙음) · 동(본채 동쪽 끝에 붙음) · 남(떨어져서 마당 남쪽)
    places = [(-12.7, 9.1, math.pi/2), (12.7, 9.1, -math.pi/2), (0, -10, math.pi)]   # 정면이 모두 마당 쪽
    for (x, y, r) in places:
        d = ob.copy(); col.objects.link(d); d.location = (x, y, 0); d.rotation_euler = (0, 0, r); extra.append(d)
    ob.hide_render = True
    # 마당 노천탕 (자리 표시)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=5, depth=.1, location=(0, 3, .05)); p = bpy.context.object
    pm = mat('water', (.20,.45,.52), .1); p.data.materials.append(pm); extra.append(p)
    # 해 + 하늘
    bg.inputs['Color'].default_value = (.55, .68, .85, 1); bg.inputs['Strength'].default_value = .6
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), 0, math.radians(35))); sun = bpy.context.object
    sun.data.energy = 3.2; extra.append(sun)
    bpy.ops.object.camera_add(location=(-30, -44, 34)); cam = bpy.context.object; extra.append(cam)
    cam.rotation_euler = (math.radians(55), 0, math.radians(-32)); cam.data.lens = 32
    sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24
    sc.render.resolution_x, sc.render.resolution_y = 1200, 720
    sc.render.filepath = OUT + '/hanok_layout.png'; bpy.ops.render.render(write_still=True)
    # 한 채 가까이
    ob.hide_render = False
    for e in extra:
        if e.type == 'MESH': e.hide_render = True
    cam.location = (-11, -16, 6.5); cam.rotation_euler = (math.radians(78), 0, math.radians(-34)); cam.data.lens = 28
    sc.render.filepath = OUT + '/hanok_close.png'; bpy.ops.render.render(write_still=True)
    for e in extra: bpy.data.objects.remove(e, do_unlink=True)
    bg.inputs['Color'].default_value = (1, 1, 1, 1); bg.inputs['Strength'].default_value = 1.0
if '--nopreview' not in sys.argv: preview()

# ---- UV + 굽기 (질감·그늘을 텍스처 한 장에) ----
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.003)
bpy.ops.uv.pack_islands(rotate=True, margin=.003)
bpy.ops.object.mode_set(mode='OBJECT')
img = bpy.data.images.new('hanok_bake', TEX, TEX, alpha=False)
for m in ob.data.materials:
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; n.select = True; m.node_tree.nodes.active = n
sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.render.bake.margin = 4
bpy.ops.object.bake(type='COMBINED')
img.filepath_raw = OUT + '/hanok_bake.png'; img.file_format = 'PNG'; img.save()

bpy.data.objects.remove(gnd)
fm = bpy.data.materials.new('hanok'); fm.use_nodes = True
tn = fm.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
fm.node_tree.links.new(tn.outputs['Color'], fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
ob.data.materials.clear(); ob.data.materials.append(fm)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/hanok.blend')
bpy.ops.export_scene.gltf(filepath=OUT + '/hanok.glb', export_format='GLB', use_selection=True,
                          export_image_format='JPEG', export_jpeg_quality=85, export_normals=True,
                          export_texcoords=True, export_materials='EXPORT', export_yup=True)
print('done')
