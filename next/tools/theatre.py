# 노곤 소극장 Blender 시안 (Blender 5.3) → 의자 theatre_seat.glb · 건물 겉모습 theatre_ext.glb + 그림
# 의자: 푹신한 베개 모양 방석·등받이(가벼운 둥근 상자 48삼각형씩) + 나무 팔걸이 + 쇠 받침. 정면은 three의 +z(= Blender -Y).
# 건물: 한옥풍 큰 박공 기와지붕(24×39m, 높이 약 11.5m). 좌표는 건물 중심이 원점, 앞(광장 쪽)이 three +z가 아니라 -z(북쪽).
# 실행: python next/tools/theatre.py -- /경로/out   (out/seat_*.jpg, ext_*.jpg, *.glb)
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = np.random.default_rng(11)

def mkimg(name, arr):
    h, w = arr.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=False)
    rgba = np.concatenate([np.clip(arr, 0, 1), np.ones((h, w, 1))], axis=2).astype(np.float32)
    img.pixels.foreach_set(rgba.ravel()); img.pack(); img.colorspace_settings.name = 'sRGB'
    return img
def smooth(a, k):
    for ax in (0, 1):
        a = sum(np.roll(a, i, ax) for i in range(-k, k+1))/(2*k+1)
    return a
def mat(name, img=None, color=(1, 1, 1), rough=.8, tint=None, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if img is not None:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img
        if tint:
            mx = m.node_tree.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
            mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*tint, 1)
            m.node_tree.links.new(t.outputs['Color'], mx.inputs[6]); m.node_tree.links.new(mx.outputs[2], b.inputs['Base Color'])
        else:
            m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    else:
        b.inputs['Base Color'].default_value = (*color, 1)
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 3
    return m

# ---------- 그림 ----------
S = 256
y, x = np.mgrid[0:S, 0:S]
# 벨벳(중성 회색: 게임에서 줄마다 색을 입힐 수 있게) — 결 + 단추 자리
v = .80 + .10*smooth(rng.random((S, S)), 1) + .06*np.sin(x*.9)*np.sin(y*.9)
velvet = np.stack([v, v, v], 2)
wood = np.zeros((S, S, 3)); w = smooth(rng.random((S, S)), 6)*2 + smooth(rng.random((S, S)), 1)*.3
t = (np.sin((y/S*18 + w)*math.pi*2)*.5+.5)*.5 + .25
wood[:] = (np.array([.52, .33, .19])[None, None, :]*(.75+.5*t[..., None]))
tile = np.zeros((S, S, 3)); tt = np.abs(((x % 32)/32.0)-.5)*2   # 기와 골(세로줄)
tile[:] = (np.array([.30, .32, .35])[None, None, :]*(.55+.75*tt[..., None]**1.3)) + .03*smooth(rng.random((S, S, 1)).repeat(3, 2), 1)
plaster = np.ones((S, S, 3))*np.array([.93, .90, .84]); plaster *= (.95+.08*smooth(rng.random((S, S)), 2))[..., None]
stone = np.ones((S, S, 3))*np.array([.62, .59, .54]); stone *= (.8+.35*smooth(rng.random((S, S)), 2))[..., None]
I = {k: mkimg(k, a) for k, a in dict(velvet=velvet, wood=wood, tile=tile, plaster=plaster, stone=stone).items()}
IRON = mat('iron', color=(.06, .06, .065), rough=.5)
MW = mat('wood', I['wood'], rough=.6)
MWD = mat('wooddark', color=(.20, .12, .07), rough=.6)
MT = mat('tile', I['tile'], rough=.55)
MP = mat('plaster', I['plaster'], rough=.9)
MS = mat('stone', I['stone'], rough=.9)
MLAMP = mat('lamp', color=(1, .8, .5), emit=(1, .72, .4))
MFLOOR = mat('floor', color=(.55, .60, .45), rough=1)

def sgn(v, e): return math.copysign(abs(v)**e, v)
def obj_from(name, verts, faces, m, uv=None, smoothit=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(m)
    if smoothit:
        for p in me.polygons: p.use_smooth = True
    return o
def uvset(o, fn):
    me = o.data; l = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co; l.data[li].uv = fn(co)
def box(name, sx, sy, sz, loc, m, bev=0, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    if bev: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bev, segments=1, affect='EDGES')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot; o.data.materials.append(m)
    return o
def pillow(name, w, d, t, loc, m, n=12, e1=.38, e2=.3, rot=(0, 0, 0)):
    # 둥근 상자(베개): 위·아래 꼭짓점 1 + 가운데 두 고리(±40°) → 48삼각형
    verts = [(0, 0, t/2)]
    rings = []
    for ph in (math.radians(40), math.radians(-40)):
        r0 = len(verts)
        for i in range(n):
            th = i/n*math.pi*2
            verts.append((w/2*sgn(math.cos(th), e2)*sgn(math.cos(ph), e1), d/2*sgn(math.sin(th), e2)*sgn(math.cos(ph), e1), t/2*sgn(math.sin(ph), e1)))
        rings.append(r0)
    verts.append((0, 0, -t/2)); bot = len(verts)-1
    f = []
    for i in range(n):
        j = (i+1) % n
        f.append((0, 1+j, 1+i))
        f.append((rings[0]+i, rings[0]+j, rings[1]+j, rings[1]+i))
        f.append((bot, rings[1]+i, rings[1]+j))
    f = [tuple(reversed(p)) if False else p for p in f]
    o = obj_from(name, verts, f, m)
    o.location = loc; o.rotation_euler = rot
    uvset(o, lambda co: (.5+co.x/w*.9, .5+co.y/d*.9))
    return o

# ================= 의자 =================
def pillow_back(name, w, thick, h, loc, m, rotx):
    o = pillow(name, w, h, thick, (0, 0, 0), m, e1=.4, e2=.28)
    o.rotation_euler = (math.radians(90)+rotx, 0, 0); o.location = loc
    return o
def seat_asset(tint, off=(0, 0, 0)):
    ox, oy, oz = off
    mv = mat('velvet_%s' % ('n' if tint is None else '%d%d%d' % tuple(int(c*9) for c in tint)), I['velvet'], rough=.95, tint=tint)
    a = pillow('seat', .52, .52, .19, (ox, oy-.02, oz+.47), mv, e1=.62, e2=.42)
    b = pillow_back('back', .52, .17, .60, (ox, oy+.30, oz+.84), mv, math.radians(-12))
    p = box('post', .07, .07, .42, (ox, oy+.10, oz+.21), IRON)
    f = box('foot', .30, .34, .03, (ox, oy+.12, oz+.015), IRON)
    h = box('hinge', .46, .06, .05, (ox, oy+.18, oz+.40), IRON)
    return [a, b, p, f, h]
def arm_asset(off=(0, 0, 0), tint=(.58, .10, .17)):
    ox, oy, oz = off
    mv = mat('velvet_arm', I['velvet'], rough=.95, tint=tint)
    pad = pillow('armpad', .09, .48, .075, (ox, oy-.02, oz+.70), mv, e1=.6, e2=.45)
    side = box('armside', .03, .46, .30, (ox, oy+.0, oz+.50), MW, bev=.008)
    return [pad, side]

if '--noseat' not in sys.argv:
    seat_cols = [(1.0, .42, .44), (.45, .62, .78), (.95, .75, .35)]   # 빨강 · 청록·남색 · 겨자(시안 비교용)
    # 한 줄 시안: 의자 4개 + 팔걸이 5개 (원점 = 가운데 좌석, 정면 -Y(three +z))
    col = (.58, .10, .17)
    S0 = [seat_asset(col, (i*.58, 0, 0)) for i in range(-1, 3)]
    A0 = [arm_asset((i*.58-.29, 0, 0)) for i in range(-1, 4)]
    # 게임용 모형 하나씩 내보내기: 먼저 시안 렌더 → 그다음 원본(원점 하나)만 남겨 glb
    def setup_render(res=(1100, 750), samples=28):
        sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
        sc.cycles.use_denoising = True
        sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
        sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90
        w = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes['Background']
        bg.inputs[0].default_value = (.86, .88, .92, 1); bg.inputs[1].default_value = .9; sc.world = w
    def cam(loc, tgt, lens=50, name='cam'):
        c = bpy.data.cameras.new(name); c.lens = lens
        o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o)
        o.location = loc; d = Vector(tgt)-Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        bpy.context.scene.camera = o; return o
    def sun(rot, e=3.5):
        l = bpy.data.lights.new('sun', 'SUN'); l.energy = e; o = bpy.data.objects.new('sun', l)
        bpy.context.scene.collection.objects.link(o); o.rotation_euler = rot; return o
    setup_render()
    sun((math.radians(50), 0, math.radians(35)))
    fl = box('floor', 12, 12, .05, (0, 0, -.025), mat('fl', color=(.78, .74, .68), rough=.9))
    # 의자는 -Y를 봄 → 카메라는 -Y 쪽 앞에서
    cam((1.6, -2.4, 1.55), (.45, .1, .55), 45)
    bpy.context.scene.render.filepath = os.path.join(OUT, 'seat_front.jpg'); bpy.ops.render.render(write_still=True)
    cam((2.6, 1.6, 1.4), (.45, 0, .55), 45)
    bpy.context.scene.render.filepath = os.path.join(OUT, 'seat_back.jpg'); bpy.ops.render.render(write_still=True)
    # 옆모습(오른쪽에서)
    cam((3.2, 0, .75), (0, 0, .55), 50)
    bpy.context.scene.render.filepath = os.path.join(OUT, 'seat_side.jpg'); bpy.ops.render.render(write_still=True)
    # 삼각형 수
    tris = lambda os_: sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in os_)
    print('seat tris', tris(S0[1]), 'arm tris', tris(A0[0]))
    # --- 게임용 내보내기: 중성 벨벳(게임에서 색 입힘) · 한 석 + 팔걸이 하나 ---
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    parts = seat_asset(None) + arm_asset((0, 0, 0), None)
    for o, nm in zip(parts, ['seat', 'back', 'post', 'foot', 'hinge', 'armpad', 'armside']): o.name = nm
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'theatre_seat.glb'), export_format='GLB', use_selection=True, export_image_format='JPEG', export_yup=True)


# ================= 건물 겉모습 =================
if '--noext' not in sys.argv:
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    sc = bpy.context.scene
    W2, D2 = 12.0, 19.5            # 반 폭, 반 깊이(벽 바깥)
    ZW = 5.2                       # 벽 높이(기단 위)
    P0 = .25                       # 기단 높이(게임 바닥 +.25)
    box('plinth', 2*W2+4, 2*D2+4, P0, (0, 0, P0/2), MS, bev=.03)
    # 벽(회벽): 몸통 + 아래 석재띠
    WH = ZW+1.0; wt = .4
    zc = P0+WH/2
    box('wall_back', 2*W2-.4, wt, WH, (0, D2-.2-wt/2, zc), MP)
    box('wall_l', wt, 2*D2-.4, WH, (-W2+.2+wt/2, 0, zc), MP)
    box('wall_r', wt, 2*D2-.4, WH, (W2-.2-wt/2, 0, zc), MP)
    # 앞벽: 가운데 4.5m는 문 자리(열려 있음), 위는 인방
    fw = (2*W2-.4-4.5)/2
    box('wall_fl', fw, wt, WH, (-(2.25+fw/2), -D2+.2+wt/2, zc), MP)
    box('wall_fr', fw, wt, WH, ((2.25+fw/2), -D2+.2+wt/2, zc), MP)
    box('wall_lintel', 4.5, wt, WH-3.6, (0, -D2+.2+wt/2, P0+3.6+(WH-3.6)/2), MP)
    # 속 들보(지붕 밑)
    for yy in range(-18, 19, 6): box('tie', 19.6, .35, .45, (0, yy, P0+ZW+1.25), MWD)   # 객석 맨 뒷줄 머리(약 +6m)보다 높게
    # 기둥: 앞뒤 6개씩, 옆 8개씩
    colsx = [-W2+.4+i*(2*W2-.8)/5 for i in range(6)]
    colsy = [-D2+.4+i*(2*D2-.8)/8 for i in range(9)]
    MCOL = mat('col', color=(.42, .22, .12), rough=.55)
    def col(x, y):
        c = box('col', .42, .42, ZW, (x, y, P0+ZW/2), MCOL, bev=.08); return c
    for x in colsx:
        col(x, -D2+.1); col(x, D2-.1)
    for y in colsy[1:-1]:
        col(-W2+.1, y); col(W2-.1, y)
    # 앞면: 문 3개(가운데 칸) + 살창 창
    MDOOR = mat('door', color=(.20, .11, .06), rough=.55)
    for x in (-2.25, 2.25): box('jamb', .3, .45, 3.6, (x, -D2+.05, P0+1.8), MCOL, bev=.04)
    for xa in (-9.2, -4.6, 4.6, 9.2):
        box('win', 3.3, .1, 2.4, (xa, -D2-.0, P0+2.5), MWD)
        for k in range(-3, 4): box('winv', .05, .05, 2.3, (xa+k*.45, -D2-.07, P0+2.5), MW)
        for k in range(-2, 3): box('winh', 3.2, .05, .05, (xa, -D2-.07, P0+2.5+k*.45), MW)
    # 간판(글씨는 게임에서 그림)
    box('signboard', 7.2, .2, 1.1, (0, -D2-.5, P0+4.45), MWD, bev=.03)
    box('signface', 6.8, .05, .8, (0, -D2-.62, P0+4.45), mat('signface', color=(.85, .68, .4), rough=.6, emit=(.6, .38, .12)))
    # 도리·공포(처마 밑 장식)
    box('beamF', 2*W2+1, .5, .4, (0, -D2-.05, P0+ZW-.1), MCOL)
    box('beamB', 2*W2+1, .5, .4, (0, D2+.05, P0+ZW-.1), MCOL)
    box('beamL', .5, 2*D2, .4, (-W2-.05, 0, P0+ZW-.1), MCOL)
    box('beamR', .5, 2*D2, .4, (W2+.05, 0, P0+ZW-.1), MCOL)
    for x in colsx:
        for yy in (-D2-.3, D2+.3): box('gongpo', .8, .5, .5, (x, yy, P0+ZW+.35), MCOL, bev=.05)
    # 지붕: 단면(x,z)을 길이 방향 y로 뽑음
    half = [(14.8, 5.55), (14.1, 5.15), (11.5, 6.2), (7.5, 8.3), (3.6, 10.5), (0, 11.5)]
    zoff = P0+ZW-.1
    top = [(x, z+zoff-5.2+.55) for x, z in half]        # 처마끝이 도리 위 약 .45m
    thick = .5
    L = 2*D2+4.0
    ys = (-L/2, L/2)
    prof = top[:-1] + [(0, top[-1][1])] + [(-x, z) for x, z in reversed(top[:-1])]
    prof_low = [(x*0.985, z-thick) for x, z in prof]
    pts_t = prof; pts_b = prof_low
    n = len(prof)
    verts = []; faces = []
    for yv in ys:
        for (x, z) in pts_t: verts.append((x, yv, z))
        for (x, z) in pts_b: verts.append((x, yv, z))
    def vi(side, layer, i): return side*2*n + layer*n + i
    for i in range(n-1):
        faces.append((vi(0, 0, i), vi(1, 0, i), vi(1, 0, i+1), vi(0, 0, i+1)))      # 윗면
        faces.append((vi(0, 1, i+1), vi(1, 1, i+1), vi(1, 1, i), vi(0, 1, i)))      # 아랫면
    for side in (0, 1):
        # 앞뒤 마구리(두께)
        f = [vi(side, 0, i) for i in range(n)] + [vi(side, 1, i) for i in reversed(range(n))]
        faces.append(tuple(f))
    # 처마끝 단면(양쪽 끝 두께)
    for i in (0, n-1):
        faces.append((vi(0, 0, i), vi(0, 1, i), vi(1, 1, i), vi(1, 0, i)))
    roof = obj_from('roof', verts, faces, MT, smoothit=False)
    uvset(roof, lambda co: (co.y*.27, (abs(co.x)+co.z*.3)*.4))
    roof.data.materials.clear(); roof.data.materials.append(MT); roof.data.materials.append(MW)
    for p in roof.data.polygons:
        if p.normal.z < .25: p.material_index = 1
    # 용마루
    box('ridge', .7, L+.3, .55, (0, 0, zoff-5.2+.55+11.5-5.2+5.2+.0+.15+ .0), mat('ridge', color=(.14, .14, .16), rough=.5), bev=.06)
    # 박공 면(앞뒤 삼각): 목재판 + 회벽
    gz0 = zoff-5.2+.55+ZW-.1+.1
    def zu(x):   # 지붕 아랫면 높이
        sp = sorted(pts_b)
        for i in range(len(sp)-1):
            (xa, za), (xb, zb) = sp[i], sp[i+1]
            if xa <= x <= xb: return za+(zb-za)*(x-xa)/(xb-xa)
        return sp[-1][1]
    knots = sorted(set([-W2, W2] + [p[0] for p in pts_b if abs(p[0]) < W2]))
    for sgn_y in (-1, 1):
        yv = sgn_y*(D2-.15)
        gv = [(-W2, yv, P0+ZW), (W2, yv, P0+ZW)] + [(x, yv, zu(x)-.02) for x in reversed(knots)]
        idx = list(range(len(gv)))
        o = obj_from('gable', gv, [tuple(idx) if sgn_y > 0 else tuple(reversed(idx))], MWD, smoothit=False)
    # 석등 4 · 매달린 등 2
    for x in (-8.5, 8.5, -15.5, 15.5):
        box('lant_base', .5, .5, .6, (x, -D2-3.5, .3), MS, bev=.04)
        box('lant_body', .42, .42, .42, (x, -D2-3.5, .83), mat('lantb', color=(1, .85, .55), rough=.5, emit=(1, .72, .35)), bev=.03)
        box('lant_cap', .72, .72, .16, (x, -D2-3.5, 1.14), MS, bev=.04)
    for x in (-3.2, 3.2):
        box('hang', .35, .35, .55, (x, -D2-.9, P0+4.3), MLAMP, bev=.05)
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes: o.select_set(True)
    with bpy.context.temp_override(active_object=meshes[0], selected_editable_objects=meshes): bpy.ops.object.join()
    shell = meshes[0]; shell.name = 'shell'
    bpy.ops.object.select_all(action='DESELECT'); shell.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'theatre.glb'), export_format='GLB', use_selection=True, export_image_format='JPEG', export_yup=True)
    print('shell tris', sum(len(p.vertices)-2 for p in shell.data.polygons))
    box('ground', 70, 70, .1, (0, 0, -.05), MFLOOR)
    box('plaza', 40, 14, .06, (0, -D2-9.5, .03), MS)
    sc = bpy.context.scene
    def setup_ext():
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 28; sc.cycles.use_denoising = True
        sc.render.resolution_x, sc.render.resolution_y = 1280, 800
        sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90
        w = bpy.data.worlds.new('w2'); w.use_nodes = True; bg = w.node_tree.nodes['Background']
        bg.inputs[0].default_value = (.70, .80, .92, 1); bg.inputs[1].default_value = 1.1; sc.world = w
    def cam2(loc, tgt, lens):
        c = bpy.data.cameras.new('cx'); c.lens = lens; c.clip_end = 400
        o = bpy.data.objects.new('cx', c); sc.collection.objects.link(o)
        o.location = loc; d = Vector(tgt)-Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    setup_ext()
    l = bpy.data.lights.new('sun2', 'SUN'); l.energy = 4.2; ob = bpy.data.objects.new('sun2', l); sc.collection.objects.link(ob)
    ob.rotation_euler = (math.radians(52), 0, math.radians(-28))
    cam2((-34, -52, 12), (0, -6, 4.5), 32)
    sc.render.filepath = os.path.join(OUT, 'ext_3q.jpg'); bpy.ops.render.render(write_still=True)
    cam2((0, -50, 5.5), (0, 0, 5.5), 40)
    sc.render.filepath = os.path.join(OUT, 'ext_front.jpg'); bpy.ops.render.render(write_still=True)
    cam2((55, -4, 9), (0, 0, 5.5), 30)
    sc.render.filepath = os.path.join(OUT, 'ext_side.jpg'); bpy.ops.render.render(write_still=True)
