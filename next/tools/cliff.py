# 노곤 큰 폭포 절벽 (Blender 5.3) → next/assets/cliff.glb + cliff_rock.jpg + fall.jpg
# 예전: 돌(정이십면체) 40여 개 + 상자 하나를 늘려 쌓은 절벽(그리기 40여 번, 각진 면, 한 가지 색).
# 지금: 절벽 한 덩어리(그리기 1번). 높이 변위(층리·기둥 결·물길 홈) 위에 정점 색 3가지를 구움:
#   R = 틈 어둡기(AO, 광선을 실제로 쏴서 계산)  G = 젖음(물길 중심·바닥 물보라·못 높이)  B = 이끼(윗면·젖은 곳 주변)
# 게임(pools.js)은 그 위에 돌 결 그림(cliff_rock.jpg)을 3면 투영으로 입히고 젖은 곳은 어둡게·반짝이게 섞음.
# 또 fall.jpg(256, 이음매 없음): R 물줄기 결, G 거품 알갱이, B 잔물결 — 폭포 물 질감용.
# 좌표: 폭포 중심 x = 0 (게임에서 BIG.x 만큼 옮김), 앞면 z = 0 (게임에서 -81), 위쪽이 +y 가 아니라 Blender z 위(내보내면 y 위).
# (scipy 필요: pip install scipy)
# 실행: python next/tools/cliff.py -- /tmp/out
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)
W0, W1, DX = -38.0, 38.0, 0.4       # 가로 범위 m, 격자 간격
H = 19.0
CH = 2.9                              # 물길 반폭
nx = int((W1-W0)/DX)+1
# 옆모습 곡선: (높이, 앞뒤) 아래→위→뒤로 눕는 꼭대기
prof = [(0,0)]
for i in range(1, 48): prof.append((i*0.4, 0))        # 0..18.8 (간격 .4)
prof += [(19.2,-.3),(19.4,-.5),(19.9,-1.5),(20.2,-3.0),(20.4,-5),(20.5,-8),(20.5,-12)]
ny = len(prof)
def top_h(x):                        # 기둥마다 꼭대기 높이: 물길 위는 19, 양옆은 솟았다 낮아짐, 끝은 낮게 → 들쭉날쭉한 윗선
    base = 16.5 + fr((x, 0, 3), .11, (5, 1, 2), 3)*6 + 1.6*math.sin(x*.43)
    pk = 1 + 0.0
    h = base + 1.8*math.exp(-((abs(x)-10)/4.5)**2)       # 물길 양옆 큰 바위 어깨
    c = math.exp(-(x/ (CH*1.3))**2)
    h = h*(1-c) + 19.0*c                                # 물 나오는 입 높이
    e = max(0, (abs(x)-30)/8); h *= (1 - .5*e*e)       # 양 끝으로 갈수록 낮게
    return max(11.0, h)
def fr(p, s, o=(0,0,0), oc=4): return noise.fractal(Vector(p)*s+Vector(o), 1.0, 2.0, oc)
def disp(x, y):
    dx = x/ CH
    chan = math.exp(-dx*dx*0.9)                        # 물길 가운데 1, 멀수록 0
    d = fr((x, y, 0), .11, (3,7,1), 4)*1.7 + fr((x, y, 2), .3, (9,2,5), 2)*.18
    d += noise.noise(Vector((x*.5, y*.1, 4)))*.2      # 세로 기둥 결
    vv = noise.voronoi(Vector((x*.15, y*.13, 1.5)))[0][0]  # 덩어리(큰 돌 블록) — 가운데가 불룩, 경계가 홈
    d += (1 - min(1, vv*1.15))**1.4 * 2.6 - 1.0
    rr = 1 - abs(fr((x, y, 5), .5, (2, 8, 3), 3))*2.4     # 능선(날카로운 바위 결)
    d += max(0, rr)**2 * .1
    st = math.sin(y*1.15 + noise.noise(Vector((x*.2, y*.3, 8)))*3.0)           # 가로 층리: 층마다 계단
    ls = 1/(1+math.exp(-4*st)); d += ls * .9 - .45          # 층마다 계단(선반 느낌)
    d += 1.1*math.exp(-((x-1)/16)**2)*0                 # (자리 비움)
    side = 1 - chan
    d = d*(0.7+0.6*side) + 0.9*side*(1-math.exp(-((abs(x)-CH*1.6)/2.2)**2*.5))*0   # 물길 옆은 더 튀어나옴
    d -= 1.25*chan*(1 if y < 17.2 else max(0, 1-(y-17.2)/1.5))   # 물길 홈
    d += 0.9*math.exp(-((abs(x)-CH*1.2)/1.1)**2)*(0.6+0.4*math.sin(y*.8))  # 물길 양옆 어깨
    # 바닥은 땅에 박히게, 양 끝은 뒤로 감김
    e = max(0, (abs(x-0)-30)/8); d -= e*e*3.0
    return d
bm = bmesh.new()
verts = []
for j, (y, zo) in enumerate(prof):
    row = []
    for i in range(nx):
        x = W0 + i*DX
        Ht = top_h(x); sc = Ht/19.0
        yy_ = y*sc; zz = zo*sc
        d = disp(x, min(yy_, Ht)) if y <= 19.0 else disp(x, Ht)*max(0, 1-(y-19.0)/2.0)*.6
        top = 0
        row.append(bm.verts.new((x, d + zz, yy_)))
    verts.append(row)
bm.verts.ensure_lookup_table()
for j in range(ny-1):
    for i in range(nx-1):
        try: bm.faces.new((verts[j][i], verts[j][i+1], verts[j+1][i+1], verts[j+1][i]))
        except ValueError: pass
# 앞면(−y가 아니라 +y쪽 …) — Blender 좌표: 앞(보는 쪽)은 −y. 우리는 앞이 +z(게임) = Blender −y로 내보냄: 아래에서 y를 뒤집음
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
me = bpy.data.meshes.new('cliff'); bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
ob = bpy.data.objects.new('cliff', me); bpy.context.scene.collection.objects.link(ob)
# 앞이 −y(Blender)쪽이 되게: 변위 d는 y축에 넣었으므로 앞이 +y. 게임으로 내보낼 때 +y(Blender) → −z(glTF)이므로 앞면(+d)이 뒤가 됨 → d 부호를 뒤집어 앞이 −y로
for v in me.vertices: v.co.y = -v.co.y
me.flip_normals()
bpy.context.view_layer.update()
# ---- 구운 값 ----
N = len(me.vertices)
co = np.array([v.co[:] for v in me.vertices]); nr = np.array([v.normal[:] for v in me.vertices])
bvh = BVHTree.FromObject(ob, bpy.context.evaluated_depsgraph_get())
rng = np.random.default_rng(5)
# AO: 반구 표본 24개
dirs = []
for _ in range(24):
    while True:
        v = rng.normal(size=3); v /= np.linalg.norm(v)
        dirs.append(v); break
dirs = np.array(dirs)
ao = np.ones(N)
for k in range(N):
    n = Vector(nr[k]); p = Vector(co[k]) + n*.02; hit = 0; tot = 0
    for d in dirs:
        dv = Vector(d)
        if dv.dot(n) < 0: dv = -dv
        tot += 1
        if bvh.ray_cast(p, dv, 6.0)[0] is not None: hit += 1
    ao[k] = 1 - hit/tot
ao = np.clip((ao-.25)/.75, 0, 1)**0.8
X, Z, Y = co[:, 0], co[:, 2], co[:, 1]          # Z 높이
cx = np.exp(-(X/ (CH*0.95))**2)                  # 물길 중심 가까움
wet = np.clip(cx*(Z<18.0) + 0.0, 0, 1)
wet = np.maximum(wet, np.clip((3.0 - Z)/3.0, 0, 1)*np.exp(-(X/9.0)**2))      # 바닥 물보라
wet = np.maximum(wet, np.clip((.6 - Z)/.6, 0, 1))                               # 못 높이 아래는 전부 젖음
wet = np.clip(wet + (np.array([noise.noise(Vector((x*.4, 0, z*.4))) for x, z in zip(X, Z)]))*.25*(wet > .05), 0, 1)
up = np.clip(nr[:, 2], 0, 1)                      # 위를 보는 정도
nz = np.array([fr((x, z, 1), .22, (4, 4, 4), 2) for x, z in zip(X, Z)])
moss = np.clip((up*.9 + (np.clip(wet*1.4, 0, 1))*.6 + nz*.9 - .55), 0, 1)
moss *= np.clip(1-cx*.9*(Z>5), 0, 1)             # 물살 한가운데엔 이끼 못 붙음
moss = np.clip(moss*1.6, 0, 1)
from scipy.ndimage import uniform_filter
def bl(a, n=2):
    g = a.reshape(ny, nx)
    for _ in range(n): g = uniform_filter(g, 3, mode='nearest')
    return g.reshape(-1)
ao = bl(ao); wet = bl(wet); moss = bl(moss)
col = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
for k in range(N): col.data[k].color = (float(ao[k]), float(wet[k]), float(moss[k]), 1.0)
mat = bpy.data.materials.new('cliff'); me.materials.append(mat)
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
glb = os.path.join(OUT, 'cliff.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', use_selection=True, export_vertex_color='ACTIVE', export_materials='NONE', export_normals=False, export_texcoords=False)
print('cliff.glb', os.path.getsize(glb), 'verts', N, 'tris', len(me.polygons)*2)

# ---- 돌 결 그림 (이음매 없는 512) : 층리 + 균열 + 알갱이, 회색조 (색은 게임에서) ----
from PIL import Image
S = 512
def tile_noise(res, seed, oct=5):
    r = np.random.default_rng(seed); out = np.zeros((S, S)); amp = 1; tot = 0; f = res
    for _ in range(oct):
        g = r.random((f, f)); F = np.fft.fft2(g); P = np.zeros((S, S), complex); h = f//2
        P[:h, :h] = F[:h, :h]; P[:h, -h:] = F[:h, -h:]; P[-h:, :h] = F[-h:, :h]; P[-h:, -h:] = F[-h:, -h:]
        out += np.real(np.fft.ifft2(P))*amp; tot += amp; amp *= .5; f *= 2
        if f > S//2: break
    out -= out.min(); out /= out.max(); return out
yy, xx = np.mgrid[0:S, 0:S]/S
b = tile_noise(8, 1); c = tile_noise(16, 2); g = tile_noise(64, 3, 2)
strata = .5 + .5*np.sin((yy*14 + (b-.5)*1.6)*2*np.pi)
crack = np.abs(tile_noise(10, 7, 4) - .5)
crack = 1 - np.clip(crack/.025, 0, 1)                         # 가는 균열
crack2 = 1 - np.clip(np.abs(tile_noise(6, 9, 3) - .5)/.018, 0, 1)
blk = tile_noise(4, 21, 2)
v = .62 + .30*(blk-.5)*2 + .20*(b-.5)*2 + .22*(strata-.5) + .02*(g-.5)*2 - .10*np.maximum(crack, crack2*.7) + .02*(c-.5)*2
v = np.clip(v, 0, 1)
tint = np.stack([v*1.0, v*.99, v*.96], -1)
Image.fromarray((np.clip(tint, 0, 1)*255).astype(np.uint8)).save(os.path.join(OUT, 'cliff_rock.jpg'), quality=82)
# ---- 폭포 물 질감 (256, 이음매 없음) ----
S2 = 256
def tn(rx, ry, seed, oct=4):
    r = np.random.default_rng(seed); out = np.zeros((S2, S2)); amp = 1
    for _ in range(oct):
        g = r.random((ry, rx)); F = np.fft.fft2(g); P = np.zeros((S2, S2), complex)
        hy, hx = ry//2, rx//2
        P[:hy, :hx] = F[:hy, :hx]; P[:hy, -hx:] = F[:hy, -hx:]; P[-hy:, :hx] = F[-hy:, :hx]; P[-hy:, -hx:] = F[-hy:, -hx:]
        out += np.real(np.fft.ifft2(P))*amp; amp *= .55; rx *= 2; ry = max(2, int(ry*1.4))
        if rx > S2//2: break
    out -= out.min(); out /= out.max(); return out
streak = tn(24, 4, 11, 4); streak = np.clip((streak-.25)*1.7, 0, 1)
foam = tn(24, 24, 12, 3); foam = np.clip((foam-.45)*3.0, 0, 1)
rip = tn(12, 12, 13, 3)
Image.fromarray((np.stack([streak, foam, rip], -1)*255).astype(np.uint8)).save(os.path.join(OUT, 'fall.jpg'), quality=88)
print('textures done')
