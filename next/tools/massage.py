# 노곤 2층 안마의자 5종 (Blender 5.3) → next/assets/massage.glb
# 종류(k)마다 몸통(body)·장식(trim) 두 덩어리: cera, body, zero, leg, citrus (이름 'k_body', 'k_trim'). 정면은 three의 +z, 바닥 z=0.
# 색은 모형에 없음(흰 가죽 그림) → 게임(furniture.js)에서 재질 색으로 입힘.
# 실행: python next/tools/massage.py -- /경로/out
import bpy, bmesh, sys, os, math
import numpy as np
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = 256
r = np.random.default_rng(11)
def smooth(a, k):
    for ax in (0, 1): a = sum(np.roll(a, i, ax) for i in range(-k, k+1))/(2*k+1)
    return a
g = smooth(r.random((S, S)), 1)*.5 + smooth(r.random((S, S)), 6)*1.2     # 가죽 결: 아주 옅게
g = (g-g.min())/(g.max()-g.min())
px = np.repeat((.90+.10*g)[..., None], 3, axis=2)
img = bpy.data.images.new('leather', S, S, alpha=False)
img.pixels.foreach_set(np.concatenate([px, np.ones((S, S, 1))], axis=2).astype(np.float32).ravel())
img.filepath_raw = os.path.join(OUT, 'leather.png'); img.file_format = 'PNG'; img.save()
mat = bpy.data.materials.new('leather'); mat.use_nodes = True
b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .5
tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
mat.node_tree.links.new(tn.outputs['Color'], b.inputs['Base Color'])
def P(x, f, z): return (x, -f, z)
def finish(o, size):
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i])); a, c = [i for i in range(3) if i != ax]
        for l in f.loops: l[uv].uv = (.5+l.vert.co[a]/3, .5+l.vert.co[c]/3)
    bm.to_mesh(me); bm.free(); o.data.materials.append(mat)
def rbox(size, loc, bevel=.05, seg=4, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    m = o.modifiers.new('b', 'BEVEL'); m.width = min(bevel, min(size)*.45); m.segments = seg; m.limit_method = 'NONE'
    bpy.ops.object.modifier_apply(modifier='b'); o.rotation_euler = rot; o.location = loc
    for p in o.data.polygons: p.use_smooth = True
    finish(o, size); return o
def join(parts, name):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; o.data.name = name
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); return o
def chair(k, body, trim):
    join(body, k+'_body'); join(trim, k+'_trim')
L = lambda a: (a, 0, 0)
def recliner(k, head=False, wings=False):
    bd, tr = [], []
    bd.append(rbox((.85, .95, .42), P(0, 0, .37), .09))                                    # 앉는 자리
    bd.append(rbox((.85, .30, 1.05), P(0, -.46, 1.0), .12, rot=L(-.22)))                   # 등받이
    bd.append(rbox((.5, .28, .22), P(0, -.58, 1.58), .08, rot=L(-.22)))                    # 머리받침
    bd.append(rbox((.6, .55, .34), P(0, .66, .26), .09, rot=L(.4)))                       # 발 받침
    for sx in (-1, 1):
        tr.append(rbox((.2, .95, .34), P(sx*.46, 0, .72), .08))                            # 팔걸이
        if wings: bd.append(rbox((.14, .36, .8), P(sx*.46, -.42, 1.05), .06, rot=L(-.22)))
    tr.append(rbox((.7, .6, .12), P(0, -.05, .1), .04))                                    # 밑받침
    if head:
        tr.append(rbox((.95, .75, .08), P(0, -.35, 1.75), .03))
        bd.append(rbox((.9, .7, .06), P(0, -.35, 1.7), .02))
    chair(k, bd, tr)
def cera():
    bd, tr = [], []
    bd.append(rbox((.74, 1.9, .24), P(0, .15, .5), .09))                                   # 누운 자리
    bd.append(rbox((.5, .34, .13), P(0, -.62, .66), .06))                                  # 베개
    for sx in (-1, 1): tr.append(rbox((.07, 2.0, .09), P(sx*.39, .15, .57), .03))
    tr.append(rbox((.82, 2.0, .16), P(0, .15, .25), .04))
    chair('cera', bd, tr)
def zero():
    bd, tr = [], []
    bd.append(rbox((.75, .9, .42), P(0, 0, .35), .1))
    bd.append(rbox((.75, .28, .95), P(0, -.5, .85), .12, rot=L(-.6)))
    bd.append(rbox((.65, .6, .3), P(0, .7, .33), .09, rot=L(.3)))
    for sx in (-1, 1): tr.append(rbox((.1, 1.7, .08), P(sx*.42, .1, .2), .03))
    tr.append(rbox((.5, .3, .1), P(0, -.62, 1.34), .04, rot=L(-.6)))
    chair('zero', bd, tr)
def leg():
    bd, tr = [], []
    bd.append(rbox((.9, 1.1, .45), P(0, -.2, .35), .1))
    bd.append(rbox((.9, .26, .85), P(0, -.72, .75), .12, rot=L(-.3)))
    bd.append(rbox((.6, .5, .12), P(0, .7, .52), .05))
    for sx in (-1, 1): bd.append(rbox((.16, .8, .3), P(sx*.5, -.1, .6), .06))
    tr.append(rbox((.62, .8, .4), P(0, .7, .28), .1))                                      # 종아리 부츠
    for sx in (-1, 1): tr.append(rbox((.22, .5, .24), P(sx*.2, .72, .5), .07))
    chair('leg', bd, tr)
recliner('body', head=True, wings=True); recliner('citrus', wings=True); cera(); zero(); leg()
bpy.ops.object.select_all(action='SELECT')
out = os.path.join(OUT, 'massage.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='JPEG', export_image_quality=85)
print('massage.glb', os.path.getsize(out), {o.name: len(o.data.polygons) for o in bpy.data.objects})
