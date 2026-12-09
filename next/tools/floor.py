# 모락 NEXT — 자연석 판석 바닥 (Blender 5.3)
# 결과: 끝과 끝이 이어지는(이음매 없는) 바닥 텍스처 floor.jpg — 한 장이 TILE m 정사각형.
#  1) numpy: 돌 모양(가중 보로노이) · 높이 · 돌마다 다른 색 · 줄눈 흙/이끼
#  2) Blender: 높이대로 울퉁불퉁한 판을 만들고, 흰 하늘빛만으로 위에서 내려다보며 구움(줄눈 그늘·돌 모서리)
#     색조·해/달빛은 게임의 실시간 조명이 입힘.
# 사용: /home/claude/bvenv/bin/python next/tools/floor.py -- /home/claude/out
import sys, os, math
import numpy as np

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
os.makedirs(OUT, exist_ok=True)
TILE = 8.0        # m (텍스처 한 장 크기)
N = 1024          # px
GRID = 13         # 돌 개수 ≈ GRID² (돌 하나 ≈ 0.6m)
JOINT = 0.013     # 줄눈 반폭 m
BEVEL = 0.035     # 돌 모서리 둥글기 m
STONE_H = 0.028   # 돌 높이 m
PALETTE = [  # 돌 색 (sRGB 0~1) — 따뜻한 회색 위주, 가끔 베이지·푸른 점판암·어두운 돌·붉은 돌
    ((0.44,0.42,0.39), 6), ((0.48,0.44,0.38), 3), ((0.40,0.40,0.40), 2),
    ((0.35,0.34,0.32), 2), ((0.46,0.40,0.35), 1)]
SOIL = np.array([0.24,0.21,0.17]); MOSS = np.array([0.20,0.27,0.13]); MOSS2 = np.array([0.26,0.32,0.16])
rng = np.random.default_rng(11)

# ---------- 이음매 없는 노이즈 (정수 진동수 코사인 합) ----------
u = (np.arange(N)+.5)/N
X, Y = np.meshgrid(u, u)          # 0..1 (타일 좌표)
def pnoise(fmin, fmax, n=40, x=X, y=Y):
    v = np.zeros_like(x)
    for _ in range(n):
        f = rng.uniform(fmin, fmax); a = rng.uniform(0, 2*np.pi)
        kx, ky = round(f*math.cos(a)), round(f*math.sin(a))
        if kx == 0 and ky == 0: continue
        v += np.cos(2*np.pi*(kx*x+ky*y) + rng.uniform(0, 2*np.pi)) / math.hypot(kx, ky)**.5
    return (v - v.mean()) / (v.std()+1e-9)

# ---------- 돌 자리: 흐트린 격자 → 이완 2번, 돌마다 크기 가중치 ----------
g = (np.stack(np.meshgrid(np.arange(GRID), np.arange(GRID)), -1).reshape(-1, 2) + .5) / GRID
P = (g + rng.uniform(-.35, .35, g.shape)/GRID) % 1
W = rng.uniform(-.25, .25, len(P)) / GRID      # 가중치(크기 차이)
def nearest2(P, W, x, y):
    f1 = np.full(x.shape, 9.); f2 = np.full(x.shape, 9.); idx = np.zeros(x.shape, int)
    for i, (px, py) in enumerate(P):
        dx = np.abs(x-px); dx = np.minimum(dx, 1-dx); dy = np.abs(y-py); dy = np.minimum(dy, 1-dy)
        d = np.sqrt(dx*dx+dy*dy) - W[i]
        m1 = d < f1; f2 = np.where(m1, f1, np.minimum(f2, d)); idx = np.where(m1, i, idx); f1 = np.where(m1, d, f1)
    return f1, f2, idx
xs = (np.arange(128)+.5)/128; XS, YS = np.meshgrid(xs, xs)
for _ in range(2):                                   # 로이드 이완(주기)
    _, _, ii = nearest2(P, W, XS, YS)
    for i in range(len(P)):
        m = ii == i
        if not m.any(): continue
        ax = np.angle(np.exp(2j*np.pi*XS[m]).mean())/(2*np.pi) % 1
        ay = np.angle(np.exp(2j*np.pi*YS[m]).mean())/(2*np.pi) % 1
        P[i] = (ax, ay)
# 경계를 살짝 구불구불하게: 좌표를 노이즈로 흔들어서 계산
wx = pnoise(3, 9) * .004; wy = pnoise(3, 9) * .004
F1, F2, ID = nearest2(P, W, (X+wx) % 1, (Y+wy) % 1)
E = (F2 - F1) / 2 * TILE                              # 줄눈 중심에서의 거리(m)

# ---------- 높이 ----------
jn = pnoise(6, 20) * .006
Jw = JOINT + jn                                       # 줄눈 폭도 조금씩 다르게
t = np.clip((E - Jw) / BEVEL, 0, 1); stone = t*t*(3-2*t)   # 돌 0~1 (모서리 둥글게)
ns = len(P)
off = rng.uniform(-.008, .008, ns); tx = rng.uniform(-.012, .012, ns); ty = rng.uniform(-.012, .012, ns)
dxp = ((X - P[ID, 0] + .5) % 1 - .5) * TILE; dyp = ((Y - P[ID, 1] + .5) % 1 - .5) * TILE
H = stone * (STONE_H + off[ID] + tx[ID]*dxp + ty[ID]*dyp + pnoise(8, 30)*.0025 + pnoise(40, 90)*.0008)

# ---------- 색 ----------
cols = np.array([c for c, w in PALETTE for _ in range(w)])
base = cols[rng.integers(0, len(cols), ns)] * rng.uniform(.93, 1.06, (ns, 1))
A = base[ID]
mott = pnoise(4, 14)[..., None]; fine = pnoise(50, 140)[..., None]
A = A * (1 + .07*mott + .035*fine)
sp = rng.random((N, N)) < .012                        # 작은 알갱이
A[sp] *= rng.uniform(.75, 1.2, (sp.sum(), 1))
A = A * (0.92 + 0.08*np.clip((E - Jw)/(BEVEL*1.5), 0, 1))[..., None]   # 모서리 살짝 어둡게
mn = pnoise(3, 10) + .5*pnoise(12, 30)                # 이끼 분포
moss_j = np.clip((mn - .1) * 1.3, 0, .9)               # 줄눈 이끼 (약 40%)
mc = np.where((pnoise(20, 50) > 0)[..., None], MOSS, MOSS2)
J = SOIL*(1-moss_j[..., None]) + mc*moss_j[..., None]
creep = np.clip((mn - 1.2) * 1.0, 0, .7) * np.clip(1 - (E - Jw)/.06, 0, 1)   # 돌 가장자리로 번진 이끼
A = A*(1-creep[..., None]) + mc*creep[..., None]
ALB = A*stone[..., None] + J*(1-stone[..., None])
ALB = np.clip(ALB, 0, 1)

# ---------- Blender: 울퉁불퉁한 판 + 하늘빛 굽기 ----------
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
from PIL import Image
Image.fromarray((ALB*255+.5).astype(np.uint8)[::-1]).save(os.path.join(OUT, 'floor_albedo.png'))   # 위쪽 = 타일 y 끝
img = bpy.data.images.load(os.path.join(OUT, 'floor_albedo.png')); img.colorspace_settings.name = 'sRGB'

STEP = 2; MARG = 96                        # 정점 간격(px), 이웃 타일 여백(px) — 가장자리 그늘도 이어지게
idx = np.arange(-MARG, N+MARG+1, STEP)
gi, gj = np.meshgrid(idx, idx)            # gi: x(px), gj: y(px)
hz = H[gj % N, gi % N]
vx = gi / N * TILE; vy = gj / N * TILE
nv = len(idx)
verts = np.stack([vx, vy, hz], -1).reshape(-1, 3).astype(np.float32)
a = np.arange(nv*nv).reshape(nv, nv)
quads = np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:], a[1:, :-1]], -1).reshape(-1, 4)
me = bpy.data.meshes.new('floor')
me.vertices.add(len(verts)); me.vertices.foreach_set('co', verts.ravel())
me.loops.add(quads.size); me.loops.foreach_set('vertex_index', quads.ravel().astype(np.int32))
me.polygons.add(len(quads)); me.polygons.foreach_set('loop_start', (np.arange(len(quads))*4).astype(np.int32))
uvl = me.uv_layers.new(name='UV')
uvv = np.stack([gi/N + .5/N, gj/N + .5/N], -1).reshape(-1, 2)
uvl.data.foreach_set('uv', uvv[quads.ravel()].astype(np.float32).ravel())
me.update(); me.polygons.foreach_set('use_smooth', np.ones(len(quads), bool))
ob = bpy.data.objects.new('floor', me); sc.collection.objects.link(ob)

m = bpy.data.materials.new('flagstone'); m.use_nodes = True
Nn = m.node_tree.nodes; L = m.node_tree.links; bsdf = Nn['Principled BSDF']
tex = Nn.new('ShaderNodeTexImage'); tex.image = img; tex.extension = 'REPEAT'; tex.interpolation = 'Closest'
L.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = 1.0
for k in ('Specular IOR Level', 'Specular'):
    if k in bsdf.inputs: bsdf.inputs[k].default_value = 0.0
me.materials.append(m)

w = bpy.data.worlds.new('sky'); sc.world = w; w.color = (1, 1, 1)
w.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0

cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = TILE
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co)
co.location = (TILE/2, TILE/2, 5); co.rotation_euler = (0, 0, 0); sc.camera = co

sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.device = 'CPU'
try: sc.cycles.use_denoising = True
except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = N; sc.render.resolution_percentage = 100
sc.render.film_transparent = False
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = os.path.join(OUT, 'floor_bake.png')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'floor.blend'))

im = Image.open(os.path.join(OUT, 'floor_bake.png')).convert('RGB')
im.save(os.path.join(OUT, 'floor.jpg'), quality=86, optimize=True)
print('done', os.path.getsize(os.path.join(OUT, 'floor.jpg')))
