# 노곤 — 귤 농부의 말·밀짚모자·귤 바구니 (Blender 5.3) → next/assets/horse.glb
# 말 = 몸통·목·머리·갈기·안장·굴레(한 덩어리 horse_body), 다리 2종(앞다리 leg_f·뒷다리 leg_h, 엉덩이 관절이 원점 → 게임에서 좌우 뒤집어 4개), 꼬리 tail(뿌리가 원점).
# 밀짚모자 hat(머리 좌표 = body_shape.py 와 같은 새 몸 좌표, z 위·얼굴 -y), 귤 바구니 basket(가운데가 원점)+fruit(바구니 속 귤).
# 그림 1장(1024², 16칸): 털 2×2칸 + 갈기·가죽·모직·밀짚·고리버들·귤껍질. 정점 색 = 털색·흰 줄무늬·양말 × 그늘(AO).
# 좌표는 three(x 오른쪽, y 위, z 앞)로 계산해 blender (x,-z,y)로 옮긴다. 정면 = three +z.
# 실행: python next/tools/horse.py -- /경로/out
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from body_shape import sd_cap, sd_ell, smin, ao_colors
from skimage.measure import marching_cubes
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
COL = bpy.context.scene.collection

# ---------------- 그림(아틀라스) ----------------
S = 1024; T = 256
def sm(a, k):
    for ax in (0, 1): a = sum(np.roll(a, i, ax) for i in range(-k, k+1))/(2*k+1)
    return a
def nz(n, seed, ks=(2, 6, 18), ws=(.5, .3, .2)):
    r = np.random.default_rng(seed); t = sum(w*sm(r.random((n, n)), k) for k, w in zip(ks, ws))
    return (t-t.min())/(t.max()-t.min())
def tile_fur(n=512):
    t = nz(n, 1, (1, 4, 14), (.3, .35, .35)); r = np.random.default_rng(2)
    st = sm(r.random((n, n)), 1)                              # 잔털
    st = np.roll(st, 1, 1)*.5 + st*.5
    v = .80 + .17*t + .06*(st-.5)
    return np.stack([v*1.0, v*.97, v*.93], -1)
def tile_hair(n=T):
    r = np.random.default_rng(3); a = r.random((1, n)); a = sum(np.roll(a, i, 1) for i in range(-1, 2))/3
    a = np.repeat(a, n, 0)*.7 + sm(r.random((n, n)), 2)*.3
    v = .55+.5*(a-a.min())/(a.max()-a.min()); return np.stack([v, v*.97, v*.94], -1)
def tile_leather(n=T):
    t = nz(n, 4, (1, 3, 9), (.5, .3, .2)); v = .72+.28*t
    return np.stack([v, v*.97, v*.94], -1)
def tile_wool(n=T):
    y, x = np.mgrid[0:n, 0:n]/n; t = nz(n, 5, (1, 2, 5), (.5, .3, .2))
    red = np.array([.74, .20, .16]); cream = np.array([.95, .88, .72]); blue = np.array([.18, .30, .42])
    band = np.zeros((n, n, 3)) + red
    for c0, c1, c in ((.10, .17, cream), (.20, .23, blue), (.77, .80, blue), (.83, .90, cream)):
        m = ((y > c0) & (y < c1))[..., None]; band = np.where(m, c, band)
    return band*(.84+.2*t[..., None])
def tile_straw(n=T):
    y, x = np.mgrid[0:n, 0:n]; cells = 40; u = x/n*cells; v = y/n*cells
    a = ((np.floor(u)+np.floor(v)) % 2); ph = np.where(a == 0, (u % 1), (v % 1))
    wv = .78+.18*np.sin(ph*math.pi)*1 - .06*a
    t = nz(n, 6, (1, 3, 8), (.45, .35, .2)); g = wv*(.85+.2*t)
    return np.stack([g*.93, g*.80, g*.50], -1)*1.12
def tile_wicker(n=T):
    y, x = np.mgrid[0:n, 0:n]; cu, cv = 24, 9
    u = x/n*cu; v = y/n*cv; a = ((np.floor(u)+np.floor(v*2)) % 2)
    ph = np.where(a == 0, (u % 1), (v*2 % 1)); wv = .72+.28*np.sin(ph*math.pi)-.10*a
    t = nz(n, 7, (1, 3, 8), (.5, .3, .2)); g = wv*(.82+.25*t)
    return np.stack([g*.78, g*.56, g*.30], -1)*1.25
def tile_citrus(n=T):
    r = np.random.default_rng(8); d = np.zeros((n, n))
    for _ in range(900):
        cx, cy = r.integers(0, n, 2); rr = r.integers(2, 5)
        yy, xx = np.ogrid[-rr:rr+1, -rr:rr+1]; m = (xx*xx+yy*yy) <= rr*rr
        for i in range(-rr, rr+1):
            for j in range(-rr, rr+1):
                if m[i+rr, j+rr]: d[(cy+i) % n, (cx+j) % n] = max(d[(cy+i) % n, (cx+j) % n], 1-(i*i+j*j)/(rr*rr+1))
    v = .93-.16*d+.06*nz(n, 9, (1, 4, 12), (.4, .4, .2)); return np.stack([v, v, v*.97], -1)
ATL = {'fur': (0, 0, 2), 'hair': (2, 0, 1), 'leather': (3, 0, 1), 'wool': (2, 1, 1), 'straw': (3, 1, 1), 'wicker': (0, 2, 1), 'citrus': (1, 2, 1)}
img_a = np.ones((S, S, 3))*.6
for k, fn in (('fur', tile_fur), ('hair', tile_hair), ('leather', tile_leather), ('wool', tile_wool), ('straw', tile_straw), ('wicker', tile_wicker), ('citrus', tile_citrus)):
    cx, cy, sz = ATL[k]; px = fn(T*sz)
    img_a[cy*T:(cy+sz)*T, cx*T:(cx+sz)*T] = px             # q[행(아래=0), 열]
rgba = np.concatenate([np.clip(img_a, 0, 1), np.ones((S, S, 1))], 2)
img = bpy.data.images.new('horse', S, S, alpha=False)
img.pixels.foreach_set(rgba.astype(np.float32).ravel())
img.filepath_raw = os.path.join(OUT, 'horse_atlas.png'); img.file_format = 'PNG'; img.save(); img.colorspace_settings.name = 'sRGB'
mat = bpy.data.materials.new('horse'); mat.use_nodes = True
bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = .85
tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
mat.node_tree.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])

# ---------------- 도우미 ----------------
def B(p): p = np.asarray(p, float); return np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)
def uvrect(k, s, t, m=.012):
    cx, cy, sz = ATL[k]; s = np.clip(s, 0, 1); t = np.clip(t, 0, 1)
    return ((cx+m*sz+s*(sz-2*m*sz))*T/S, (cy+m*sz+t*(sz-2*m*sz))*T/S)
def sdf_mesh(fn, lo, hi, h):
    lo, hi = np.array(lo, float), np.array(hi, float)
    ax = [np.arange(l, u+h, h) for l, u in zip(lo, hi)]
    X, Y, Z = np.meshgrid(*ax, indexing='ij'); P = np.stack([X, Y, Z], -1)
    vol = fn(P); V, F, _, _ = marching_cubes(vol, 0.0, spacing=(h, h, h))
    return V+lo, F
def U(*ds, k=.05):
    d = ds[0]
    for e in ds[1:]: d = smin(d, e, k)
    return d
def make_obj(name, V3, F, tile, uvmode='box', color=None, ao=True, decimate=None, smooth=True, occ=None, aod=.12, aos=1.0, bbox=None):
    """V3: three 좌표 점, F: 면. 색·uv·그늘을 입혀 blender 개체로"""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in B(V3)], [], [tuple(f) for f in F]); me.update()
    ob = bpy.data.objects.new(name, me); COL.objects.link(ob)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    if decimate:
        md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = decimate; bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); me2 = bpy.data.meshes.new_from_object(ev)
        ob.modifiers.remove(md); ob.data = me2; bpy.data.meshes.remove(me); me = me2
    for p in me.polygons: p.use_smooth = smooth
    me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    V = np.array([v.co for v in me.vertices]); N = np.array([v.normal for v in me.vertices])
    # three 좌표로 되돌림(색·uv 계산용): blender (x,y,z) → three (x, z, -y)
    P3 = np.stack([V[:, 0], V[:, 2], -V[:, 1]], -1); N3 = np.stack([N[:, 0], N[:, 2], -N[:, 1]], -1)
    lo = P3.min(0) if bbox is None else np.array(bbox[0]); hi = P3.max(0) if bbox is None else np.array(bbox[1]); ext = np.maximum(hi-lo, 1e-6)
    uvl = me.uv_layers.new(name='UVMap'); ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    tr = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    A = ao_colors([v.co for v in me.vertices], [v.normal for v in me.vertices], [tr]+(occ or []), aod, aos, (.62, .52, .46), n=40) if ao else np.ones((len(V), 3))
    C = color(P3, N3) if color else np.ones((len(V), 3))
    for p in me.polygons:
        fn_ = np.mean([N3[i] for i in p.vertices], 0); axis = int(np.argmax(np.abs(fn_)))
        for l in p.loop_indices:
            vi = me.loops[l].vertex_index; q = (P3[vi]-lo)/ext
            if uvmode == 'box':
                s, t = {0: (q[2], q[1]), 1: (q[0], q[2]), 2: (q[0], q[1])}[axis]
            elif uvmode == 'cyl':   # 세로축 y(three) 둘레 각도 / 높이
                s = (math.atan2(P3[vi][0], P3[vi][2])/(2*math.pi)) % 1; t = q[1]
            else: s, t = uvmode(P3[vi], N3[vi], q)
            uvl.data[l].uv = uvrect(tile, s, t)
            ca.data[l].color = (*(A[vi]*C[vi]), 1)
    me.color_attributes.active_color = ca
    ob.data.materials.append(mat)
    return ob
def join(objs, name):
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.active_object; o.name = name; o.data.name = name
    return o
def tube(pts, r, sides=6, rs=None):
    pts = np.asarray(pts, float); V = []; F = []; n = len(pts)
    for i in range(n):
        t = pts[min(i+1, n-1)]-pts[max(i-1, 0)]; t /= np.linalg.norm(t)
        a = np.cross(t, [0, 1, 0]); a = a/np.linalg.norm(a) if np.linalg.norm(a) > 1e-4 else np.array([1, 0, 0]); b = np.cross(t, a)
        rr = r if rs is None else rs[i]
        for j in range(sides): th = 2*math.pi*j/sides; V.append(pts[i]+(a*math.cos(th)+b*math.sin(th))*rr)
    for i in range(n-1):
        for j in range(sides): F.append((i*sides+j, i*sides+(j+1) % sides, (i+1)*sides+(j+1) % sides, (i+1)*sides+j))
    return np.array(V), F
def tri(F):
    out = []
    for f in F:
        for k in range(1, len(f)-1): out.append((f[0], f[k], f[k+1]))
    return out
def sst(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)

COAT = np.array([.66, .38, .21]); CREAM = np.array([.97, .93, .84]); DARK = np.array([.16, .10, .075]); HOOF = np.array([.10, .08, .07]); MUZ = np.array([.50, .36, .32])

# ---------------- 말 몸 ----------------
def body_sdf(p):
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    d = sd_ell(p, (0, 1.17, -.55), (.30, .30, .42))
    d = smin(d, sd_ell(p, (0, 1.10, .02), (.30, .33, .55)), .12)
    d = smin(d, sd_ell(p, (0, 1.12, .50), (.28, .33, .30)), .12)
    d = smin(d, sd_cap(p, (0, 1.30, .62), (0, 1.80, 1.08), .21, .112), .10)           # 목
    d = smin(d, sd_cap(p, (0, 1.86, 1.10), (0, 1.66, 1.43), .112, .062), .05)          # 머리
    d = smin(d, sd_ell(p, (0, 1.76, 1.19), (.098, .105, .15)), .04)                    # 턱·볼
    d = smin(d, sd_ell(p, (0, 1.665, 1.455), (.062, .058, .085)), .03)                 # 주둥이
    for s in (-1, 1):
        d = smin(d, sd_ell(p, (s*.2, 1.08, -.60), (.15, .28, .28)), .10)               # 뒷다리 위쪽 살
        d = smin(d, sd_ell(p, (s*.21, 1.08, .52), (.13, .27, .20)), .10)               # 어깨
        d = smin(d, sd_cap(p, (s*.058, 1.96, 1.07), (s*.075, 2.13, 1.03), .030, .012), .02)   # 귀
        # 콧구멍
        d = np.maximum(d, -sd_ell(p, (s*.03, 1.655, 1.532), (.014, .011, .014)))
    return d
bv, bf = sdf_mesh(body_sdf, (-.5, .72, -1.12), (.5, 2.2, 1.62), .02)
def body_col(P, N):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; C = np.tile(COAT, (len(P), 1))
    # 배·가슴 안쪽은 살짝 밝게
    C = C*(1+.12*sst(1.0, .8, y))[:, None]
    # 흰 줄무늬(얼굴 앞)
    bl = sst(.034, .018, np.abs(x))*sst(1.14, 1.20, z)*sst(1.50, 1.40, z)*sst(.0, .25, N[:, 1]+.2)
    C = C*(1-bl[:, None])+CREAM*bl[:, None]
    mz = sst(1.37, 1.43, z)*(y < 1.82)                                                # 주둥이는 회갈색
    C = C*(1-mz[:, None]*.8)+MUZ*(mz[:, None]*.8)
    for s in (-1, 1):                                                                 # 콧구멍 안쪽
        dd = np.linalg.norm(P-np.array([s*.03, 1.655, 1.532]), axis=1); nn = sst(.03, .014, dd); C = C*(1-nn[:, None])+DARK*.5*nn[:, None]
    return C
body = make_obj('horse_body', bv, tri(bf), 'fur', 'box', body_col, decimate=.075, aod=.18, aos=1.2)

# 갈기·앞머리
def mane_sdf(p):
    d = np.full(p.shape[:-1], 9.0)
    n = 14
    for i in range(n):
        f = i/(n-1); a = np.array([0, 1.30, .62]) + (np.array([0, 1.80, 1.08])-np.array([0, 1.30, .62]))*f
        r = .21+(.112-.21)*f
        c = a + np.array([0, r*.82, -r*.5]) + np.array([0, .0, -.015]); sz = (.030, .075+.02*(1-f), .06)
        d = smin(d, sd_ell(p, c, sz), .03)
    d = smin(d, sd_ell(p, (0, 1.99, 1.15), (.028, .055, .045)), .03)                   # 앞머리
    d = smin(d, sd_ell(p, (0, 1.935, 1.17), (.02, .05, .03)), .03)
    return d
mv, mf = sdf_mesh(mane_sdf, (-.1, 1.5, .4), (.1, 2.15, 1.3), .012)
def hair_col(P, N): return np.tile(DARK, (len(P), 1))*(1+.25*np.sin(P[:, 1]*60)[:, None]*0)
mane = make_obj('mane', mv, tri(mf), 'hair', lambda P, N, q: (q[2]*1.0, q[1]), hair_col, decimate=.10, aod=.08)

# 눈
eyes = []
for s in (-1, 1):
    ev, ef = sdf_mesh(lambda p, s=s: sd_ell(p, (s*.083, 1.865, 1.205), (.020, .026, .026)), (s*.083-.04, 1.82, 1.16), (s*.083+.04, 1.91, 1.25), .01)
    eyes.append(make_obj('eye', ev, tri(ef), 'hair', lambda P, N, q: (.5, .5), lambda P, N: np.tile(np.array([.04, .03, .03]), (len(P), 1)), ao=False, decimate=.3))

# 안장 깔개·안장
def saddle_sdf(p):
    d = sd_ell(p, (0, 1.435, -.04), (.285, .035, .33))
    return d
sv, sf = sdf_mesh(saddle_sdf, (-.4, 1.35, -.45), (.4, 1.55, .4), .012)
blanket = make_obj('blanket', sv, tri(sf), 'wool', lambda P, N, q: (q[2], q[0]*.0+.5+.0), None, decimate=.025, aod=.06)
def seat_sdf(p):
    d = sd_ell(p, (0, 1.485, -.06), (.16, .028, .22)); d = smin(d, sd_ell(p, (0, 1.51, .15), (.05, .035, .04)), .03)
    d = smin(d, sd_ell(p, (0, 1.51, -.28), (.10, .035, .03)), .03); return d
tv, tf = sdf_mesh(seat_sdf, (-.3, 1.4, -.4), (.3, 1.6, .3), .008)
seat = make_obj('seat', tv, tri(tf), 'leather', 'box', lambda P, N: np.tile(np.array([.50, .28, .14]), (len(P), 1)), decimate=.03, aod=.05)

# 굴레(코끈·이마끈·뺨끈)와 고삐 고리
lea = lambda P, N: np.tile(np.array([.34, .20, .11]), (len(P), 1))
def ring_at(s, r):   # 머리축(턱쪽 a→주둥이 b) 위 s 지점의 원
    a = np.array([0, 1.86, 1.10]); b = np.array([0, 1.66, 1.43]); ax = (b-a)/np.linalg.norm(b-a); c = a+(b-a)*s
    u = np.array([1, 0, 0]); w = np.cross(ax, u); return np.array([c+u*math.cos(t)*r+w*math.sin(t)*r*.92 for t in np.linspace(0, 2*math.pi, 19)])
bridle = []
for name, s, r in (('noseband', .70, .083), ('browband', .12, .125)):
    v_, f_ = tube(ring_at(s, r), .0085, 5); bridle.append((v_, tri(f_)))
for sx in (-1, 1):
    v_, f_ = tube([(sx*.118, 1.90, 1.115), (sx*.108, 1.80, 1.205), (sx*.092, 1.70, 1.35)], .0085, 5); bridle.append((v_, tri(f_)))
    v_, f_ = tube([(sx*.09, 1.69, 1.37), (sx*.13, 1.69, 1.36), (sx*.13, 1.60, 1.36)], .0075, 5); bridle.append((v_, tri(f_)))   # 고삐 고리 자리
# 등자(발걸이)·등자끈·고삐: 농부 앉은 자세(gyul.js ridePose)에서 잰 발 (±.354,1.234,.008)·손 (±.274,1.803,.337)에 맞춤
mtl = lambda P, N: np.tile(np.array([.55, .55, .58]), (len(P), 1))
for sx in (-1, 1):
    ring = [(sx*.356, 1.262+.062*math.sin(t), .005+.052*math.cos(t)) for t in np.linspace(0, 2*math.pi, 17)]
    v_, f_ = tube(ring, .0085, 5); bridle.append((v_, tri(f_), mtl))
    v_, f_ = tube([(sx*.356, 1.322, .005), (sx*.30, 1.40, -.01), (sx*.19, 1.50, -.03)], .011, 5); bridle.append((v_, tri(f_), lea))
    rein = [(sx*.13, 1.66, 1.37), (sx*.19, 1.70, 1.00), (sx*.23, 1.69, .66), (sx*.26, 1.74, .46), (sx*.274, 1.79, .345)]
    v_, f_ = tube(rein, .0065, 5); bridle.append((v_, tri(f_), lea))
bridle = [b if len(b) == 3 else (b[0], b[1], lea) for b in bridle]
bobjs = []
for k, (v_, f_, cf) in enumerate(bridle): bobjs.append(make_obj('br%d' % k, v_, f_, 'leather', 'box', cf, ao=False))

print({o.name: (len(o.data.vertices), len(o.data.polygons), np.round(np.array([v.co for v in o.data.vertices]).min(0),2).tolist()) for o in bpy.data.objects})
horse_body = join([body, mane, blanket, seat]+eyes+bobjs, 'horse_body')

# ---------------- 다리 (원점 = 엉덩이 관절) ----------------
def leg(name, pts, rad, hock=False):
    def sdf(p):
        d = np.full(p.shape[:-1], 9.0)
        for (a, b, ra, rb) in zip(pts[:-1], pts[1:], rad[:-1], rad[1:]): d = smin(d, sd_cap(p, a, b, ra, rb), .02)
        return d
    lo = np.min(pts, 0)-.15; hi = np.max(pts, 0)+.15
    v, f = sdf_mesh(sdf, lo, hi, .012)
    def col(P, N):
        y = P[:, 1]; C = np.tile(COAT*.95, (len(P), 1))
        sock = sst(-.64, -.70, y)*sst(-.95, -.90, y)*0+sst(-.60, -.68, y); hf = sst(-.915, -.935, y)
        C = C*(1-sock[:, None])+CREAM*sock[:, None]; C = C*(1-hf[:, None])+HOOF*hf[:, None]; return C
    return make_obj(name, v, tri(f), 'fur', 'box', col, decimate=.05, aod=.1, bbox=((-.3, -1.05, -.3), (.3, .15, .3)))
legf = leg('leg_f', [(0, .02, 0), (0, -.45, .02), (0, -.50, .02), (0, -.88, .01), (0, -.935, .025), (0, -1.0, .035)], [.105, .066, .06, .040, .052, .062])
legh = leg('leg_h', [(0, .02, 0), (0, -.36, .07), (0, -.57, -.08), (0, -.90, -.05), (0, -.945, -.035), (0, -1.0, -.025)], [.125, .075, .058, .040, .052, .062])

# ---------------- 꼬리 (원점 = 꼬리 뿌리) ----------------
def tail_sdf(p):
    d = np.full(p.shape[:-1], 9.0)
    path = [(0, 0, 0, .05), (0, -.12, -.10, .065), (0, -.35, -.17, .07), (0, -.62, -.16, .06), (0, -.88, -.12, .035)]
    for a, b in zip(path[:-1], path[1:]): d = smin(d, sd_cap(p, a[:3], b[:3], a[3], b[3]), .03)
    return d
tv, tf = sdf_mesh(tail_sdf, (-.15, -1.0, -.35), (.15, .12, .12), .012)
tail = make_obj('tail', tv, tri(tf), 'hair', lambda P, N, q: (q[0]*0+.5*(q[2]+1)*0+q[0], q[1]), lambda P, N: np.tile(DARK, (len(P), 1)), decimate=.06, aod=.06)

# ---------------- 밀짚모자 (머리 좌표, blender z 위) ----------------
def lathe(prof, seg, col_of, ripple=None, tilt=0, pivot=(0, 0, 1.295)):
    """prof: (r, z) 점 열. 반환 three 좌표 점·면·색 (y = z)"""
    V = []; C = []
    for i, (r, z) in enumerate(prof):
        for j in range(seg):
            a = 2*math.pi*j/seg; rr = r; zz = z
            if ripple and r > .2: zz += ripple*math.sin(a*7)*(r-.2)/.2
            x = rr*math.sin(a); zf = rr*math.cos(a)                              # three: 앞 +z
            V.append((x, zz, zf)); C.append(col_of(i))
    F = []
    n = len(prof)
    for i in range(n-1):
        for j in range(seg): F.append((i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j))
    V = np.array(V)
    if tilt:   # 앞이 살짝 들리게(앞 +z 이 위로)
        c, s = math.cos(tilt), math.sin(tilt); pv = np.array([0, pivot[2], 0])
        W = V-pv; y = W[:, 1]*c - W[:, 2]*s; z = W[:, 1]*s + W[:, 2]*c; V = np.stack([W[:, 0], y, z], 1)+pv
    return V, F, np.array(C)
HAT = [(0, 1.530), (.05, 1.527), (.10, 1.516), (.145, 1.492), (.168, 1.455), (.173, 1.425), (.181, 1.423), (.181, 1.397), (.178, 1.390), (.20, 1.392), (.27, 1.397), (.33, 1.385), (.385, 1.362), (.395, 1.352), (.388, 1.345),
       (.33, 1.366), (.26, 1.376), (.19, 1.378), (.171, 1.386), (.168, 1.43), (.15, 1.49), (.08, 1.515), (0, 1.52)]
BAND = {5, 6, 7}
def hcol(i):
    return np.array([.42, .16, .12]) if i in BAND else np.array([1.0, .95, .80]) if i < 14 else np.array([.85, .78, .60])
HAT = [(r if r < .2 else .2+(r-.2)*.8, z) for r, z in HAT]
hv, hf, hc = lathe(HAT, 28, hcol, ripple=.004, tilt=-.08)
hat = make_obj('hat', hv, tri(hf), 'straw', 'cyl', lambda P, N: hc, ao=True, aod=.08, smooth=True, bbox=((-.4, 1.3, -.4), (.4, 1.55, .4)))

# ---------------- 귤 바구니 (원점 = 가운데) ----------------
BAS = [(0, -.15), (.20, -.15), (.25, -.145), (.27, -.12), (.31, 0.0), (.335, .12), (.345, .15), (.352, .165), (.335, .175), (.318, .165), (.31, .15), (.30, .12), (.285, .0), (.25, -.115), (.20, -.125), (0, -.125)]
def bcol(i): return np.array([.82, .66, .42]) if i in (6, 7, 8, 9) else np.array([1, 1, 1.]) if i < 12 else np.array([.55, .45, .30])
bv, bf, bc = lathe(BAS, 24, bcol)
bv = bv[:, [0, 1, 2]]   # three 좌표 그대로(y 위)
bas = make_obj('basket_w', bv, tri(bf), 'wicker', 'cyl', lambda P, N: bc, aod=.1, bbox=((-.4, -.2, -.4), (.4, .2, .4)))
hp = [(.31*math.cos(t), .15+.30*math.sin(t), 0) for t in np.linspace(math.pi, 0, 14)]
hv_, hf_ = tube(hp, .024, 6)
handle = make_obj('handle', hv_, tri(hf_), 'wicker', lambda P, N, q: (q[0], .5), lambda P, N: np.tile(np.array([.62, .46, .26]), (len(P), 1)), ao=False)
basket = join([bas, handle], 'basket')

# 바구니 속 귤
fr = []; rng = np.random.default_rng(11)
pos = [(-.12, .07, -.1), (.12, .06, -.08), (0, .07, .12), (-.14, .06, .1), (.13, .07, .12), (-.02, .06, -.14), (0, .17, 0), (-.1, .16, .06), (.1, .16, -.04)]
for k, (x, y, z) in enumerate(pos):
    r = .105 + .005*(k % 2)
    v_, f_ = sdf_mesh(lambda p, c=(x, y, z), r=r: sd_ell(p, c, (r, r*.92, r)), (x-r-.02, y-r-.02, z-r-.02), (x+r+.02, y+r+.02, z+r+.02), .02)
    fr.append(make_obj('f%d' % k, v_, tri(f_), 'citrus', 'box', lambda P, N: np.tile(np.array([1.0, .62, .16]), (len(P), 1)), ao=False, decimate=.10))
fruit = join(fr, 'fruit')

# ---------------- 내보내기 ----------------
for o in bpy.data.objects: o.location = (0, 0, 0)
ob = bpy.data.objects
horse_body.name = 'horse_body'
bpy.ops.object.select_all(action='SELECT')
out = os.path.join(OUT, 'horse.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='JPEG', export_image_quality=86, export_apply=False,
                          export_vertex_color='ACTIVE', export_animations=False, export_yup=True)
print('horse.glb', os.path.getsize(out)); print({o.name: len(o.data.polygons) for o in bpy.data.objects})
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'horse.blend'))
