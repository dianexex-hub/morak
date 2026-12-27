# 노곤 NEXT — 먼 산 (Blender 5.3)  결과: assets/mountains.glb
# 마당을 둘러싼 산줄기 3겹(가까운 겹 → 먼 겹). 각 겹은 반지름 R에서 폭 W의 띠(높이장)로,
#  - 둥근 능선: 가까운 겹은 부드러운 육산, 먼 겹은 바위 봉우리가 더 뾰족
#  - 모든 정점에 색 3칸: R=햇빛 받는 정도(경사를 구운 값) · G=띠 안 높이(0 바닥~1 꼭대기) · B=겹 번호(0 가까움~1 멂)
#  게임이 이 값에 시간대 하늘색(안개빛)을 입혀 낮·노을·밤 모두 하늘과 어울리게 함. 재질·그림 없음 → 가벼움.
# 좌표: three(x,y,z) 기준으로 계산해서 Blender(x,-z,y)로 넣고 y-up으로 내보냄.
# 사용: /tmp/bvenv/bin/python next/tools/mountains.py -- OUT_DIR
import sys, os, math
import numpy as np, bpy
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/work'
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(26)
NA, NR = 192, 10                       # 둘레 칸 수, 띠 안쪽 칸 수
LAYERS = [  # R(m), 띠 폭 W, 높이 H, 봉우리 뾰족함, 바닥 y
    dict(R=290, W=70, H=95, sharp=0.35, base=-6),
    dict(R=370, W=80, H=130, sharp=0.60, base=-6),
    dict(R=455, W=90, H=170, sharp=0.85, base=-6),
]
LIGHT = np.array([-0.55, 0.62, 0.35]); LIGHT /= np.linalg.norm(LIGHT)

def terrain(th, s, sharp, seed_off):
    """th(0~2π, 이음매 없음) × s(0~1, 띠 안쪽) → 0~1 높이. 평면파 합(둘레 방향은 정수 진동수라 끝과 끝이 이어짐)."""
    r = np.random.default_rng(100+seed_off); h = np.zeros_like(th); amp = 1.0; tot = 0
    for k in [2,3,5,8,13,21,34,55]:
        for _ in range(2):
            ph = r.uniform(0, 6.283); m = r.uniform(-3, 3) * (k/8+.5)
            w = np.sin(k*th + m*s + ph)
            w = 1-np.abs(w) if r.random() < sharp else .5+.5*w        # 능선(뾰족) 또는 둥근 언덕
            h += amp*w; tot += amp
        amp *= 0.62
    h /= tot
    return h

def build(L, idx):
    th = np.linspace(0, 2*np.pi, NA, endpoint=False)
    s = np.linspace(0, 1, NR)
    T, S = np.meshgrid(th, s)                       # (NR, NA)
    h = terrain(T, S, L['sharp'], idx)
    h = (h - h.min()) / (h.max() - h.min())
    h = h**1.6                                      # 골 넓고 봉우리 좁게
    env = np.sin(np.pi*np.clip(S, 0, 1))**0.7       # 띠 앞·뒤 가장자리는 땅으로 내려앉음
    env = np.minimum(1, env*1.6)
    Y = L['base'] + (L['H'] - L['base']) * h * env
    Rr = L['R'] + L['W']*S
    X = Rr*np.cos(T); Z = Rr*np.sin(T)
    # 경사 구운 빛
    dx = np.gradient(Y, axis=1) / (2*np.pi*Rr/NA)
    dz = np.gradient(Y, axis=0) / (L['W']/(NR-1))
    n = np.stack([-dx*np.cos(T) + dz*np.cos(T)*0 , np.ones_like(Y), -dx*np.sin(T)], -1)
    # 방사 방향 경사는 (cosθ, sinθ)로 분해
    n = np.stack([-(dx*(-np.sin(T)) + dz*np.cos(T)), np.ones_like(Y), -(dx*np.cos(T) + dz*np.sin(T))], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    lit = np.clip(0.5 + 0.5*(n @ LIGHT), 0, 1)
    hf = np.clip((Y - L['base']) / (L['H'] - L['base']), 0, 1)
    col = np.stack([lit, hf, np.full_like(hf, idx/(len(LAYERS)-1))], -1)
    return X, Y, Z, col

verts, cols, faces = [], [], []
for idx, L in enumerate(LAYERS):
    X, Y, Z, col = build(L, idx); base = len(verts)
    for j in range(NR):
        for i in range(NA):
            verts.append((X[j,i], -Z[j,i], Y[j,i])); cols.append(tuple(col[j,i]) + (1.0,))
    for j in range(NR-1):
        for i in range(NA):
            a = base + j*NA + i; b = base + j*NA + (i+1) % NA
            c = base + (j+1)*NA + (i+1) % NA; d = base + (j+1)*NA + i
            faces.append((a, b, c, d))
bpy.ops.wm.read_factory_settings(use_empty=True)
me = bpy.data.meshes.new('mountains'); me.from_pydata(verts, [], faces); me.update()
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
for i, c in enumerate(cols): ca.data[i].color = c
ob = bpy.data.objects.new('mountains', me); bpy.context.scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
for p in me.polygons: p.use_smooth = True
# 삼각형으로(글 크기·로더 호환)
import bmesh
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
path = os.path.join(OUT, 'mountains.glb')
kw = dict(filepath=path, export_format='GLB', export_yup=True, export_apply=True, export_normals=False, export_materials='NONE')
try: bpy.ops.export_scene.gltf(export_vertex_color='ACTIVE', **kw)
except TypeError: bpy.ops.export_scene.gltf(**kw)
print('ok', os.path.getsize(path), 'bytes', len(verts), 'verts')
