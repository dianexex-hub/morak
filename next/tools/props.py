# 노곤 프런트 데스크 소품 4종 + 탈의실 벤치 한 토막 (Blender 5.3) → next/assets/props.glb
# pos(결제 단말기) · reader(카드 단말기) · bell(황동 호출 종) · lamp(데스크 스탠드) · bench(길이 1.3m 한 토막, 이어 붙여 씀)
# · pyeongsang(평상: 1×1m·높이 .4m 단위 모형, 게임에서 가로·세로·높이를 늘려 씀. 널은 x 방향)
# 정면은 three +z, 바닥 z=0. 한 장 그림(3×2칸: 황동 · 검은 플라스틱 · 흰 플라스틱 · 화면 · 연한 나무 · 천 갓)을 같이 써서 물건마다 1번에 그림.
# 실행: python next/tools/props.py -- /경로/out
import bpy, bmesh, sys, os, math
import numpy as np
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
W, H = 768, 512; C = 256
r = np.random.default_rng(5)
def smooth(a, k):
    for ax in (0, 1): a = sum(np.roll(a, i, ax) for i in range(-k, k+1))/(2*k+1)
    return a
def flat(col, amp=.06):
    n = smooth(r.random((C, C)), 2); n = (n-n.min())/(n.max()-n.min())
    return np.array(col)[None, None, :]*(1-amp+2*amp*n[..., None])
def woodc(base, dark):
    y, x = np.mgrid[0:C, 0:C]/C
    w = smooth(r.random((C, C)), 10)*4
    t = (np.sin((y*22+w)*math.pi*2)*.5+.5)*.6 + smooth(r.random((C, C)), 1)*.4
    t = (t-t.min())/(t.max()-t.min())
    return np.array(base)[None, None, :]*(1-t[..., None])+np.array(dark)[None, None, :]*t[..., None]
def screen():
    y = np.linspace(0, 1, C)[:, None, None]
    return np.concatenate([.10+.10*y, .22+.18*y, .45+.25*y], axis=2)*np.ones((C, C, 3))
at = np.zeros((H, W, 3))
cells = {'brass': (0, 0, flat((.86, .68, .32), .12)), 'black': (1, 0, flat((.08, .08, .09), .25)), 'white': (2, 0, flat((.95, .95, .94), .04)),
         'screen': (0, 1, screen()), 'wood': (1, 1, woodc((.82, .62, .38), (.62, .44, .25))), 'shade': (2, 1, flat((1., .92, .74), .05))}
for k, (cx, cy, a) in cells.items(): at[cy*C:(cy+1)*C, cx*C:(cx+1)*C] = np.clip(a, 0, 1)
img = bpy.data.images.new('props', W, H, alpha=False)
img.pixels.foreach_set(np.concatenate([at, np.ones((H, W, 1))], axis=2).astype(np.float32).ravel())
img.filepath_raw = os.path.join(OUT, 'props_atlas.png'); img.file_format = 'PNG'; img.save()
mat = bpy.data.materials.new('props'); mat.use_nodes = True
b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .6
tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
mat.node_tree.links.new(tn.outputs['Color'], b.inputs['Base Color'])
def P(x, f, z): return (x, -f, z)
def finish(o, cell, size):
    cx, cy = cells[cell][0], cells[cell][1]
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i])); a, c = [i for i in range(3) if i != ax]
        if cell == 'screen' or True:
            for l in f.loops:
                u = .5+l.vert.co[a]/1.5*.8; v = .5+l.vert.co[c]/1.5*.8
                l[uv].uv = ((cx+max(.04, min(.96, u)))/3, (cy+max(.04, min(.96, v)))/2)
    bm.to_mesh(me); bm.free(); o.data.materials.append(mat)
def rbox(cell, size, loc, bevel=.01, seg=3, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    m = o.modifiers.new('b', 'BEVEL'); m.width = min(bevel, min(size)*.45); m.segments = seg; m.limit_method = 'NONE'
    bpy.ops.object.modifier_apply(modifier='b'); o.rotation_euler = rot; o.location = loc
    for p in o.data.polygons: p.use_smooth = True
    finish(o, cell, size); return o
def cyl(cell, r0, r1, h, loc, sides=20, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r0, radius2=r1, depth=h, end_fill_type='NGON')
    o = bpy.context.active_object; o.location = loc; o.rotation_euler = rot; bpy.ops.object.transform_apply(rotation=True)
    for p in o.data.polygons: p.use_smooth = True
    finish(o, cell, (2*r0, 2*r0, h)); return o
def dome(cell, rad, loc):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=rad, segments=20, ring_count=10); o = bpy.context.active_object
    o.scale.z = .75; bpy.ops.object.transform_apply(scale=True); o.location = loc
    for p in o.data.polygons: p.use_smooth = True
    finish(o, cell, (2*rad,)*3); return o
def join(parts, name):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; o.data.name = name
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); return o
# --- 결제 단말기: 받침 + 기울어진 화면 ---
join([rbox('black', (.32, .24, .03), P(0, 0, .015), .012),
      rbox('black', (.07, .06, .16), P(0, -.05, .09), .015),
      rbox('white', (.34, .03, .22), P(0, -.04, .22), .014, rot=(-.30, 0, 0)),
      rbox('screen', (.30, .004, .18), P(0, -.025, .222), .002, 1, rot=(-.30, 0, 0))], 'pos')
# --- 카드 단말기 ---
join([rbox('black', (.11, .17, .04), P(0, 0, .02), .015),
      rbox('screen', (.08, .05, .004), P(0, .035, .043), .002, 1),
      rbox('white', (.08, .07, .004), P(0, -.04, .043), .002, 1)], 'reader')
# --- 호출 종 ---
join([cyl('black', .085, .075, .02, P(0, 0, .01)), dome('brass', .07, P(0, 0, .035)),
      cyl('brass', .012, .012, .02, P(0, 0, .095), 10), dome('brass', .017, P(0, 0, .108))], 'bell')
# --- 스탠드 ---
join([cyl('black', .09, .085, .025, P(0, 0, .0125)), cyl('black', .012, .012, .34, P(0, 0, .19), 8),
      cyl('shade', .06, .11, .13, P(0, .02, .40)), cyl('brass', .016, .016, .05, P(0, 0, .35), 8)], 'lamp')
# --- 벤치 한 토막 (길이 x 1.3, 깊이 .44, 앉는 면 .42) ---
parts = []
for i in range(4):
    parts.append(rbox('wood', (1.26, .1, .04), P(0, -.165+i*.11, .40), .014, 3))
for sx in (-1, 1):
    parts.append(rbox('wood', (.05, .40, .36), P(sx*.57, 0, .18), .012, 2))
    parts.append(rbox('wood', (.05, .06, .10), P(sx*.57, 0, .36), .012, 2))
parts.append(rbox('wood', (1.1, .05, .05), P(0, 0, .12), .012, 2))
join(parts, 'bench')
# --- 평상 단위 모형 (1×1, 높이 .4): 널판 10장 + 테두리 + 안쪽으로 들어간 옆판 ---
parts = []
for i in range(10):
    parts.append(rbox('wood', (1.0, .092, .045), P(0, -.455+i*.1011, .3775), .012, 2))
for sf in (-1, 1): parts.append(rbox('wood', (1.0, .05, .07), P(0, sf*.475, .345), .012, 2))
for sx in (-1, 1): parts.append(rbox('wood', (.05, .96, .06), P(sx*.475, 0, .34), .012, 2))
for sx in (-1, 1):
    for sf in (-1, 1): parts.append(rbox('wood', (.09, .09, .31), P(sx*.43, sf*.43, .155), .012, 2))
parts.append(rbox('wood', (.86, .05, .05), P(0, 0, .2), .01, 2)); parts.append(rbox('wood', (.05, .86, .05), P(0, 0, .2), .01, 2))
join(parts, 'pyeongsang')
bpy.ops.object.select_all(action='SELECT')
out = os.path.join(OUT, 'props.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='JPEG', export_image_quality=88)
print('props.glb', os.path.getsize(out), {o.name: len(o.data.polygons) for o in bpy.data.objects})
