# 노곤 슬라이드 2개 (Blender 5.3) → next/assets/slides.glb
#  · wslide : 워터 슬라이드 (유리섬유 미끄럼 + 이음 플랜지 + 흰 기둥 + 파란 탑·참나무 발판·붉은 기와 지붕·사다리)
#  · gslide : 귤 슬라이드 (줄무늬 나선 미끄럼 + 크림색 기둥탑 + 귤껍질 지붕·잎·사다리·받침 팔)
# 좌표는 코드(newbaths.js)에 적힌 「재배치 전」 좌표 그대로. 게임이 불러올 때 재배치로 옮겨진 만큼 밀어 줌.
# 미끄럼 곡선은 게임에서 뽑은 점(--curves 파일, 재배치 후 좌표)을 재배치 전으로 되돌려 씀. 안 주면 코드와 같은 점으로 직접 계산.
# 물 리본(wfMat)은 게임에 그대로 남음. 한 장짜리 그림 아틀라스 + 슬라이드마다 한 덩어리(그리기 1번).
# 실행: python next/tools/slides.py -- /경로/out [curves.json]
import bpy, bmesh, sys, os, math, json
import numpy as np
from mathutils import Vector
argv = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/out'
CURVES = argv[1] if len(argv) > 1 else None
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

# ================= 그림 아틀라스 (4×4칸, 칸 256px) =================
S = 1024; CS = 256
rng = np.random.default_rng(11)
def smooth(a, k):
    for ax in (0, 1):
        a = sum(np.roll(a, i, ax) for i in range(-k, k+1))/(2*k+1)
    return a
def nz(k, seed, shape=(CS, CS)):
    r = np.random.default_rng(seed); a = smooth(r.random(shape), k) if k else r.random(shape)
    return (a-a.min())/(a.max()-a.min()+1e-9)
def col(c, t): return np.array(c)[None, None, :]*t[..., None]
def mix(a, b, t): return a*(1-t[..., None])+b*t[..., None]
Y, X = np.mgrid[0:CS, 0:CS]/CS            # Y: 칸 안 아래→위(v), X: 왼→오(u)
def paint_fib_out():
    t = .93+.07*nz(30, 1)+.05*nz(3, 2)+.03*nz(0, 3)
    c = col((1.0, .66, .14), t); c += (nz(0, 4) > .985)[..., None]*.18          # 반짝 알갱이
    c *= (1-.10*np.exp(-((Y-.5)/.3)**2))[..., None]*0+1
    return c
def paint_fib_in():
    t = .94+.06*nz(2, 5)+.05*smooth(np.random.default_rng(6).random((CS, 1))*np.ones((1, CS)), 6)  # 물 흐른 세로 결(길이 방향=v)
    c = col((1.0, .70, .20), t); c = mix(c, col((1., .86, .5), np.ones((CS, CS))), .22*nz(12, 7)); return c
def paint_white():
    t = .92+.06*nz(2, 8)+.05*nz(0, 9); c = col((.94, .95, .95), t)
    rust = np.clip(nz(10, 10)-.78, 0, 1)*3*(Y < .5)                           # 아래쪽 연한 물때
    return mix(c, col((.62, .56, .46), np.ones((CS, CS))), rust*.45)
def paint_blue():
    t = .92+.08*nz(3, 11)+.04*nz(0, 12); return col((.13, .43, .76), t)
def paint_oak():
    r = np.random.default_rng(13); c = np.zeros((CS, CS, 3)); n = 5
    for i in range(n):
        y0, y1 = int(i*CS/n), int((i+1)*CS/n)
        sh = .85+.2*r.random(); g = nz(1, 20+i, (y1-y0, CS)); ring = np.sin((np.arange(y1-y0)[:, None]/9+g*2.2)*math.pi*2)*.5+.5
        t = .6*ring+.4*g
        c[y0:y1] = np.array((.78, .58, .34))[None, None]*(sh*(.82+.3*t[..., None]))
        c[y0:y0+2] = (.22, .15, .08); c[y1-2:y1] = (.2, .13, .07)           # 판자 틈
        for nx in (14, CS-15): c[y0+(y1-y0)//2-2:y0+(y1-y0)//2+2, nx-2:nx+2] = (.25, .2, .16)  # 못
    return c
def paint_roof():
    c = np.zeros((CS, CS, 3)); rows = 8; cols = 8; r = np.random.default_rng(14)
    for i in range(rows):
        for j in range(cols):
            y0, y1 = int(i*CS/rows), int((i+1)*CS/rows); off = (CS//cols)//2*(i % 2)
            x0 = (int(j*CS/cols)+off) % CS; w = CS//cols
            sh = .85+.3*r.random(); t = np.linspace(.78, 1.08, y1-y0)[:, None]  # 기와 한 장: 아래쪽이 밝게 말림
            xs = (np.arange(w)[None, :]/w); curve = .88+.14*np.sin(xs*math.pi)
            tile = np.array((.86, .30, .22))[None, None]*(sh*t*curve)[..., None]
            for dx in range(w): c[y0:y1, (x0+dx) % CS] = tile[:, dx]
            c[y0:y0+2, :] *= .6
    return c*(.93+.07*nz(0, 15)[..., None])
def paint_peel():
    t = .92+.08*nz(8, 16); c = col((1.0, .60, .12), t)
    d = nz(0, 17) > .93; d = smooth(d.astype(float), 1) > .25                  # 껍질 구멍
    c = mix(c, col((.86, .42, .05), np.ones((CS, CS))), d*.4)
    return c*(.96+.06*nz(1, 18)[..., None])
def paint_gyul():                                                              # 미끄럼: 주황 바탕 + 노란 띠(이음 한 칸마다)
    c = paint_peel()*.98; band = (Y > .70) & (Y < .90)
    yel = col((1., .83, .22), .94+.06*nz(4, 19)); c[band] = yel[band]; c[(Y >= .90)|(Y <= .70)] *= 1
    return c
def paint_cream():
    t = .95+.04*nz(4, 21)+.02*nz(0, 22); c = col((.97, .94, .88), t)
    pores = nz(0, 23) > .985; c[pores] *= .88; return c
def paint_leaf():
    c = col((.26, .55, .16), .9+.12*nz(6, 24)); c[:, CS//2-3:CS//2+3] = (.62, .8, .38); return c
def paint_stem(): return col((.36, .24, .12), .85+.2*nz(2, 25)+.05*nz(0, 26))
def paint_steel(): return col((.20, .21, .24), .85+.25*nz(1, 27))
def paint_conc():
    t = .85+.12*nz(3, 28)+.06*nz(0, 29); return col((.74, .73, .70), t)
CELLS = {'fib_out': paint_fib_out, 'fib_in': paint_fib_in, 'white': paint_white, 'blue': paint_blue, 'oak': paint_oak,
         'roof': paint_roof, 'peel': paint_peel, 'gyul': paint_gyul, 'cream': paint_cream, 'leaf': paint_leaf,
         'stem': paint_stem, 'steel': paint_steel, 'conc': paint_conc}
CELL_ID = {k: i for i, k in enumerate(CELLS)}
atlas = np.full((S, S, 3), .5)
for k, fn in CELLS.items():
    i = CELL_ID[k]; cx, cy = i % 4, i//4
    atlas[cy*CS:(cy+1)*CS, cx*CS:(cx+1)*CS] = np.clip(fn(), 0, 1)       # row0 = 아래(v=0)
img = bpy.data.images.new('slides', S, S, alpha=False)
img.pixels.foreach_set(np.concatenate([atlas, np.ones((S, S, 1))], axis=2).astype(np.float32).ravel())
img.filepath_raw = os.path.join(OUT, 'slides_atlas.png'); img.file_format = 'PNG'; img.save()
img.colorspace_settings.name = 'sRGB'
mat = bpy.data.materials.new('slides'); mat.use_nodes = True
bsdf = mat.node_tree.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = .6
tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
mat.node_tree.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])

# ================= 메시 모으기 (three 좌표로 쓰고 마지막에 blender로 바꿈) =================
class Mesh:
    def __init__(s): s.v = []; s.f = []; s.uv = []; s.sm = []
    def vert(s, p): s.v.append(tuple(float(x) for x in p)); return len(s.v)-1
    def face(s, idx, uvs, smooth, out=None):
        """idx: 꼭짓점 번호들, uvs: 같은 개수의 (u,v) 아틀라스 좌표, out: 바깥 방향(없으면 그대로)"""
        P = [np.array(s.v[i]) for i in idx]
        if out is not None:
            n = np.zeros(3)
            for k in range(len(P)): n += np.cross(P[k], P[(k+1) % len(P)])
            if np.dot(n, out) < 0: idx = idx[::-1]; uvs = uvs[::-1]
        s.f.append(tuple(idx)); s.uv.append(uvs); s.sm.append(smooth)
M = {}
def cuv(cell, u, v):
    i = CELL_ID[cell]; cx, cy = i % 4, i//4
    return ((cx+.03+u*.94)/4, (cy+.03+v*.94)/4)
def win(dim, k=.45): return min(1., dim*k)         # 칸 안에서 쓰는 폭: 2m면 칸 전체, 짧으면 일부만(그림 크기 일정)

def box(m, c, size, cell, yaw=0, smooth=False):
    sx, sy, sz = size; cy_, sn = math.cos(yaw), math.sin(yaw)
    pts = {}
    for i, (a, b, d) in enumerate([(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]):
        px, pz = a*sx/2, d*sz/2
        pts[(a, b, d)] = m.vert((c[0]+px*cy_+pz*sn, c[1]+b*sy/2, c[2]-px*sn+pz*cy_))
    ctr = np.array(c)
    def F(keys, d1, d2):
        w1, w2 = win(d1), win(d2); u0 = (1-w1)/2; v0 = (1-w2)/2
        uv = [cuv(cell, u0, v0), cuv(cell, u0+w1, v0), cuv(cell, u0+w1, v0+w2), cuv(cell, u0, v0+w2)]
        m.face([pts[k] for k in keys], uv, smooth, out=np.mean([m.v[pts[k]] for k in keys], 0)-ctr)
    F([(-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1)], sx, sy); F([(-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)], sx, sy)
    F([(-1, -1, -1), (-1, -1, 1), (-1, 1, 1), (-1, 1, -1)], sz, sy); F([(1, -1, -1), (1, -1, 1), (1, 1, 1), (1, 1, -1)], sz, sy)
    F([(-1, 1, -1), (1, 1, -1), (1, 1, 1), (-1, 1, 1)], sx, sz); F([(-1, -1, -1), (1, -1, -1), (1, -1, 1), (-1, -1, 1)], sx, sz)
def cyl(m, p0, p1, r0, r1, cell, sides=10, caps=True, smooth=True):
    p0 = np.array(p0, float); p1 = np.array(p1, float); ax = p1-p0; L = np.linalg.norm(ax); ax /= L
    ref = np.array([0, 1, 0.]) if abs(ax[1]) < .9 else np.array([1, 0, 0.])
    e1 = np.cross(ax, ref); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    A = [m.vert(p0+(e1*math.cos(2*math.pi*i/sides)+e2*math.sin(2*math.pi*i/sides))*r0) for i in range(sides)]
    B = [m.vert(p1+(e1*math.cos(2*math.pi*i/sides)+e2*math.sin(2*math.pi*i/sides))*r1) for i in range(sides)]
    wv = win(L)
    # 옆면은 꼭짓점을 따로 만들어(이음새 uv) 둥글게 보이게
    A2 = [m.vert(m.v[a]) for a in A]; B2 = [m.vert(m.v[b]) for b in B]
    for i in range(sides):
        j = (i+1) % sides; u0 = i/sides*.9+.05; u1 = (i+1)/sides*.9+.05
        a, b, c2, d = A2[i], A2[j], B2[j], B2[i]
        mid = (np.array(m.v[a])+np.array(m.v[c2]))/2; axp = p0+ax*np.dot(mid-p0, ax)
        m.face([a, b, c2, d], [cuv(cell, u0, .5-wv/2), cuv(cell, u1, .5-wv/2), cuv(cell, u1, .5+wv/2), cuv(cell, u0, .5+wv/2)], smooth, out=mid-axp)
    if caps:
        for ring, pc, sgn in ((A, p0, -1), (B, p1, 1)):
            r = r0 if sgn < 0 else r1
            if r < 1e-4: continue
            idx = [m.vert(m.v[k]) for k in ring]
            m.face(idx, [cuv(cell, .5+.4*math.cos(2*math.pi*i/sides), .5+.4*math.sin(2*math.pi*i/sides)) for i in range(sides)], False, out=ax*sgn)
def dome(m, c, r, hgt, cell, seg=24, rings=8, groove=0, gdepth=.06, base_y=None):
    """위가 볼록한 돔(반구를 높이 hgt로 늘임). groove>0이면 귤 조각처럼 세로 홈."""
    c = np.array(c, float); V = []
    for i in range(rings+1):
        th = (i/rings)*math.pi/2; row = []
        for j in range(seg):
            ph = j/seg*2*math.pi; g = 1-gdepth*(.5+.5*math.cos(groove*ph))*math.sin(th)**.6 if groove else 1
            row.append(m.vert(c+np.array([r*g*math.sin(th)*math.cos(ph), hgt*math.cos(th), r*g*math.sin(th)*math.sin(ph)])))
        V.append(row)
    for i in range(rings):
        for j in range(seg):
            k = (j+1) % seg
            q = [V[i][j], V[i][k], V[i+1][k], V[i+1][j]]
            if i == 0: q = [V[0][j], V[1][k], V[1][j]] if False else q
            u0 = j/seg; u1 = (j+1)/seg; v0 = i/rings; v1 = (i+1)/rings
            uvs = [cuv(cell, u0*.9+.05, v0*.9+.05), cuv(cell, u1*.9+.05, v0*.9+.05), cuv(cell, u1*.9+.05, v1*.9+.05), cuv(cell, u0*.9+.05, v1*.9+.05)]
            ctr = np.array(c)+np.array([0, -hgt*.3, 0])
            fv = np.mean([m.v[x] for x in q], 0)
            if i == 0:   # 꼭대기 삼각형: 겹치는 점 제거
                m.face([V[0][j], V[1][k], V[1][j]], [uvs[0], uvs[2], uvs[3]], True, out=fv-ctr)
            else:
                m.face(q, uvs, True, out=fv-ctr)
def pyramid_roof(m, c, half, y0, y1, over, cell, ridge_cell):
    """네 방향 붉은 기와 지붕(처마 over 만큼 나옴, 두께 있는 처마 끝) + 모서리 용마루"""
    cx, cz = c; h = half+over
    base = [(-h, -h), (h, -h), (h, h), (-h, h)]
    top = m.vert((cx, y1, cz)); bs = [m.vert((cx+a, y0, cz+b)) for a, b in base]
    for i in range(4):
        j = (i+1) % 4; mid = np.array([cx+(base[i][0]+base[j][0])/2, y0+(y1-y0)/3, cz+(base[i][1]+base[j][1])/2])
        w = 1.0
        m.face([bs[i], bs[j], top], [cuv(cell, .05, .05), cuv(cell, .95, .05), cuv(cell, .5, .95)], False, out=mid-np.array([cx, y0, cz]))
        # 처마 끝 두께(아래 판)
        b0 = m.vert(m.v[bs[i]]); b1 = m.vert(m.v[bs[j]])
        d0 = m.vert((m.v[bs[i]][0], y0-.1, m.v[bs[i]][2])); d1 = m.vert((m.v[bs[j]][0], y0-.1, m.v[bs[j]][2]))
        m.face([b0, b1, d1, d0], [cuv('oak', .1, .4), cuv('oak', .9, .4), cuv('oak', .9, .6), cuv('oak', .1, .6)], False, out=mid-np.array([cx, y0, cz])+np.array([0, -1, 0]) * 0)
    # 용마루(네 모서리 위로 가는 막대)
    for a, b in base:
        cyl(m, (cx+a, y0, cz+b), (cx+a*.04, y1, cz+b*.04), .05, .035, ridge_cell, 6, caps=False)
    return top
def ball(m, c, r, cell, seg=10, rings=6, scale=(1, 1, 1)):
    c = np.array(c, float); V = []
    for i in range(rings+1):
        th = i/rings*math.pi; row = []
        for j in range(seg):
            ph = j/seg*2*math.pi
            row.append(m.vert(c+np.array([r*scale[0]*math.sin(th)*math.cos(ph), r*scale[1]*math.cos(th), r*scale[2]*math.sin(th)*math.sin(ph)])))
        V.append(row)
    for i in range(rings):
        for j in range(seg):
            k = (j+1) % seg; q = [V[i][j], V[i][k], V[i+1][k], V[i+1][j]]
            if i == 0: q = [V[0][j], V[1][k], V[1][j]]
            elif i == rings-1: q = [V[i][j], V[i][k], V[i+1][j]]
            fv = np.mean([m.v[x] for x in q], 0)
            m.face(q, [cuv(cell, .1+.8*(j/seg), .1+.8*(i/rings)) if t == 0 else cuv(cell, .1+.8*((j+1)/seg), .1+.8*(i/rings)) if t == 1 else cuv(cell, .1+.8*((j+1)/seg), .1+.8*((i+1)/rings)) if t == 2 else cuv(cell, .1+.8*(j/seg), .1+.8*((i+1)/rings)) for t in range(len(q))], True, out=fv-c)

# ================= 미끄럼 관 (곡선을 따라 반관 + 두께 + 가장자리 말림 + 이음 플랜지) =================
UP = np.array([0, 1, 0.])
class Curve:
    def __init__(s, pts):                       # pts: (n,6) 위치+접선, 호 길이 고르게
        s.P = np.array([p[:3] for p in pts]); s.T = np.array([p[3:] for p in pts])
        d = np.linalg.norm(np.diff(s.P, axis=0), axis=1); s.s = np.concatenate([[0], np.cumsum(d)]); s.L = s.s[-1]
    def at(s, sv):
        sv = min(max(sv, 0), s.L); i = min(np.searchsorted(s.s, sv, side='right')-1, len(s.s)-2)
        f = (sv-s.s[i])/max(s.s[i+1]-s.s[i], 1e-9)
        p = s.P[i]*(1-f)+s.P[i+1]*f; t = s.T[i]*(1-f)+s.T[i+1]*f; t /= np.linalg.norm(t); return p, t
def tube(m, cv, R, M, segL, cell_out, cell_in, th=.05, lip=.03, ds=.14):
    a0, a1 = -.45, math.pi+.45
    angs = [a0+(a1-a0)*j/M for j in range(M+1)]
    def lipf(j): return lip*max(0, 1-min(j, M-j)/1.5)          # 끝 두 칸을 굵게(말린 가장자리)
    # 고리 목록
    bnd = [segL*k for k in range(1, int(cv.L/segL)+(0 if cv.L % segL > .3 else 0)) if segL*k < cv.L-.25]
    ss = [x for x in np.arange(0, cv.L, ds) if all(abs(x-b) > .09 for b in bnd)]+[cv.L]
    rings = [(x, 0., None) for x in ss]
    for b in bnd:
        rings += [(b-.07, 0., 'a'), (b-.05, 1., 'a'), (b, 1., 'a1'), (b, 1., 'b0'), (b+.05, 1., 'b'), (b+.07, 0., 'b')]
    rings.sort(key=lambda r: (r[0], 0 if r[2] != 'b0' else 1))
    FL = .045
    segidx = lambda x: int(min(max(x, 0), cv.L-1e-6)//segL)
    vin = []; vout = []; vcap0 = []; vcap1 = []; ctrs = []; vs = []
    for (x, bump, tag) in rings:
        p, t = cv.at(x); Sx = np.cross(t, UP); Sx /= np.linalg.norm(Sx); Nn = np.cross(Sx, t); Nn /= np.linalg.norm(Nn)
        k = segidx(x if tag != 'a1' else x-1e-4)
        if tag == 'b0': k = segidx(x+1e-4)
        v = (x-k*segL)/segL if tag != 'a1' else 1.0
        if tag == 'b0': v = 0.0
        v = min(max(v, 0), 1)
        d = lambda a, r: p+(Sx*math.cos(a)-Nn*math.sin(a))*r
        vin.append([m.vert(d(a, R)) for a in angs]); vout.append([m.vert(d(a, R+th+bump*FL+lipf(j))) for j, a in enumerate(angs)])
        ctrs.append(p); vs.append(v)
    # 안쪽·바깥쪽 면, 가장자리 윗면
    def uvq(cell, ja, jb, v0, v1, fx=1.0):
        return [cuv(cell, ja/M, v0), cuv(cell, jb/M, v0), cuv(cell, jb/M, v1), cuv(cell, ja/M, v1)]
    for i in range(len(rings)-1):
        if rings[i][0] == rings[i+1][0]: continue
        v0, v1 = vs[i], vs[i+1]
        for j in range(M):
            # 안
            a, b, c2, d2 = vin[i][j], vin[i][j+1], vin[i+1][j+1], vin[i+1][j]
            ctr = (ctrs[i]+ctrs[i+1])/2; fv = np.mean([m.v[x] for x in (a, b, c2, d2)], 0)
            m.face([a, b, c2, d2], uvq(cell_in, j, j+1, v0, v1), True, out=ctr-fv)
            a, b, c2, d2 = vout[i][j], vout[i][j+1], vout[i+1][j+1], vout[i+1][j]
            fv = np.mean([m.v[x] for x in (a, b, c2, d2)], 0)
            m.face([a, b, c2, d2], uvq(cell_out, j, j+1, v0, v1), True, out=fv-ctr)
        # 양쪽 가장자리 윗면
        for j in (0, M):
            a, b, c2, d2 = vin[i][j], vout[i][j], vout[i+1][j], vin[i+1][j]
            a, b, c2, d2 = [m.vert(m.v[x]) for x in (a, b, c2, d2)]
            fv = np.mean([m.v[x] for x in (a, b, c2, d2)], 0)
            tdir = cv.at((rings[i][0]+rings[i+1][0])/2)[1]
            Sx = np.cross(tdir, UP); Sx /= np.linalg.norm(Sx); sgn = 1 if j == 0 else -1
            ang = angs[j]; outdir = (Sx*math.cos(ang)-np.cross(Sx, tdir)*math.sin(ang))*0+UP*1 + (Sx*sgn*.3)
            m.face([a, b, c2, d2], [cuv(cell_out, .02, v0), cuv(cell_out, .08, v0), cuv(cell_out, .08, v1), cuv(cell_out, .02, v1)], False, out=outdir)
        # 플랜지 옆면(바깥 반지름이 다른 두 고리 사이는 위 바깥면이 이미 비스듬히 이어 줌)
    # 양 끝 마구리
    for i, sgn in ((0, -1), (len(rings)-1, 1)):
        p, t = cv.at(rings[i][0])
        idx = [m.vert(m.v[x]) for x in vin[i]]+[m.vert(m.v[x]) for x in vout[i]][::-1]
        n = len(idx)
        for j in range(M):
            a, b = vin[i][j], vin[i][j+1]; c2, d2 = vout[i][j+1], vout[i][j]
            q = [m.vert(m.v[x]) for x in (a, b, c2, d2)]
            m.face(q, [cuv(cell_out, .1, .1), cuv(cell_out, .3, .1), cuv(cell_out, .3, .3), cuv(cell_out, .1, .3)], False, out=t*sgn)
    return bnd

# ================= 곡선 =================
def centripetal_catmull(points, n):          # three의 CatmullRomCurve3(기본 centripetal)과 같게 — 점 파일이 없을 때만 씀
    P = [np.array(p, float) for p in points]; ext0 = 2*P[0]-P[1]; ext1 = 2*P[-1]-P[-2]; Q = [ext0]+P+[ext1]
    out = []
    def seg(p0, p1, p2, p3, t):
        def tj(ti, a, b): return ti+max(np.linalg.norm(b-a), 1e-6)**.5
        t0 = 0; t1 = tj(t0, p0, p1); t2 = tj(t1, p1, p2); t3 = tj(t2, p2, p3); tt = t1+(t2-t1)*t
        A1 = (t1-tt)/(t1-t0)*p0+(tt-t0)/(t1-t0)*p1; A2 = (t2-tt)/(t2-t1)*p1+(tt-t1)/(t2-t1)*p2; A3 = (t3-tt)/(t3-t2)*p2+(tt-t2)/(t3-t2)*p3
        B1 = (t2-tt)/(t2-t0)*A1+(tt-t0)/(t2-t0)*A2; B2 = (t3-tt)/(t3-t1)*A2+(tt-t1)/(t3-t1)*A3
        return (t2-tt)/(t2-t1)*B1+(tt-t1)/(t2-t1)*B2
    for i in range(len(P)-1):
        for k in range(n): out.append(seg(Q[i], Q[i+1], Q[i+2], Q[i+3], k/n))
    out.append(P[-1]); pts = np.array(out)
    T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    return np.concatenate([pts, T], axis=1)
W_ORIG = [[31.5, 6.4, 8.2], [32.6, 5.7, 5.4], [32.2, 4.7, 2.0], [30.2, 3.7, -.8], [27.2, 2.7, -1.6], [24.4, 1.8, -.5], [23.4, 1.05, 2.2], [24.7, .5, 3.8]]
G_C = (30, -27.5); G_TOP = 10.4; G_ST = 2.75
def gyul_pts():
    pts = []; N = 72; turns = 3; ph1 = math.pi/2; ph0 = ph1-turns*2*math.pi
    for i in range(N+1):
        f = i/N; a = ph0+(ph1-ph0)*f; rr = 1.3+(3.1-1.3)*f/.07 if f < .07 else 3.1; y = G_TOP-.1-(G_TOP-.1-G_ST)*f
        pts.append([G_C[0]+math.cos(a)*rr, y, G_C[1]+math.sin(a)*rr])
    pts += [[G_C[0]-1.8, 2.5, G_C[1]+3.5], [G_C[0]-3.7, 1.45, G_C[1]+4.3], [G_C[0]-5.4, .55, G_C[1]+5.0]]
    return pts
if CURVES:
    d = json.load(open(CURVES)); wl = d['wlad']; gc = d['gc']
    wd = np.array([wl['x']-29.75, 0, wl['z']-9.5]); gd = np.array([gc['x']-G_C[0], 0, gc['z']-G_C[1]])
    def back(arr, dd): a = np.array(arr); a[:, :3] -= dd; return a
    CW = Curve(back(d['w'], wd)); CG = Curve(back(d['g'], gd))
else:
    CW = Curve(centripetal_catmull(W_ORIG, 60)); CG = Curve(centripetal_catmull(gyul_pts(), 8))
print('curve length', CW.L, CG.L)

# ================= 워터 슬라이드 =================
def build_water():
    m = Mesh(); R = .5
    bnd = tube(m, CW, R, 12, 2.0, 'fib_out', 'fib_in', th=.05, lip=.035, ds=.3)
    # 기둥(흰 쇠) — 탕 위가 아닌 곳, 코드와 같은 위치 (코드가 물 위 위치는 건너뜀: 게임 좌표라 여기선 탕 반경으로 같은 판정)
    for u in (.16, .33, .5, .66, .8):
        p, t = CW.at(u*CW.L); h = p[1]-R
        if math.hypot(p[0]-26, p[2]-4) < 3.4+.4: continue          # 슬라이드탕(x26 z4 r3.4) 물 위에는 기둥 없음
        cyl(m, (p[0], 0.03, p[2]), (p[0], h-.06, p[2]), .13, .11, 'white', 12)
        box(m, (p[0], .015, p[2]), (.5, .03, .5), 'conc')
        cyl(m, (p[0], h-.08, p[2]), (p[0], h-.02, p[2]), .17, .17, 'steel', 12)                                  # 관 받침 테
        Sx = np.cross(t, UP); Sx /= np.linalg.norm(Sx)
        for k in (-1, 1): cyl(m, (p[0], h-.02, p[2]), tuple(np.array([p[0], p[1]-math.sqrt((R+.05)**2-.4**2)+.02, p[2]])+Sx*k*.40), .035, .03, 'steel', 6)   # 받침 팔
    # 탑
    X0, X1, Z0, Z1, TOP = 30.3, 32.7, 8.3, 10.7, 6.1
    cx, cz = (X0+X1)/2, (Z0+Z1)/2
    for (x, z) in [(X0, Z0), (X1, Z0), (X0, Z1), (X1, Z1)]:
        box(m, (x, (TOP+1.7)/2, z), (.18, TOP+1.7, .18), 'blue')
        box(m, (x, .02, z), (.34, .04, .34), 'conc')
        box(m, (x, .12, z), (.24, .16, .24), 'white')
    # 가새(X자) 두 단: 네 면
    for (ya, yb) in ((0.4, 3.1), (3.2, TOP-.25)):
        for (xa, za, xb, zb) in [(X0, Z0, X1, Z0), (X0, Z1, X1, Z1), (X0, Z0, X0, Z1), (X1, Z0, X1, Z1)]:
            for (p, q) in (((xa, ya, za), (xb, yb, zb)), ((xb, ya, zb), (xa, yb, za))):
                cyl(m, p, q, .035, .035, 'white', 6)
            for y in (ya, yb): cyl(m, (xa, y, za), (xb, y, zb), .04, .04, 'blue', 6)
    # 발판: 참나무 판 + 테두리 보
    box(m, (cx, TOP-.075, cz), (X1-X0+.06, .15, Z1-Z0+.06), 'oak')
    for (a, b, c2, d2) in [(X0-.03, Z0-.03, X1+.03, Z0+.0), (X0-.03, Z1, X1+.03, Z1+.03)]:
        box(m, ((a+c2)/2, TOP-.2, (b+d2)/2), (c2-a, .14, d2-b+.04), 'blue')
    for (a, b, c2, d2) in [(X0-.03, Z0, X0+.04, Z1), (X1-.04, Z0, X1+.03, Z1)]:
        box(m, ((a+c2)/2, TOP-.2, (b+d2)/2), (c2-a+.04, .14, d2-b), 'blue')
    # 난간(남쪽·동쪽·서쪽 일부; 서쪽 사다리 쪽은 열림, 북쪽(미끄럼 출발 쪽)은 열림)
    def rail_x(z, xa, xb):
        box(m, ((xa+xb)/2, TOP+.95, z), (xb-xa, .05, .06), 'white'); box(m, ((xa+xb)/2, TOP+.45, z), (xb-xa, .03, .04), 'white')
        n = max(2, int((xb-xa)/.28)); [cyl(m, ((xa+(xb-xa)*k/n), TOP, z), ((xa+(xb-xa)*k/n), TOP+.95, z), .02, .02, 'white', 6) for k in range(n+1)]
    def rail_z(x, za, zb):
        box(m, (x, TOP+.95, (za+zb)/2), (.06, .05, zb-za), 'white'); box(m, (x, TOP+.45, (za+zb)/2), (.04, .03, zb-za), 'white')
        n = max(2, int((zb-za)/.28)); [cyl(m, (x, TOP, za+(zb-za)*k/n), (x, TOP+.95, za+(zb-za)*k/n), .02, .02, 'white', 6) for k in range(n+1)]
    rail_x(Z1-.03, X0, X1); rail_z(X1-.03, Z0, Z1); rail_z(X0+.03, Z0, 9.1)
    # 지붕: 붉은 기와 사각뿔(원래 크기 그대로) + 용마루 + 꼭대기 장식
    top = pyramid_roof(m, (cx, cz), 1.414, TOP+1.7, TOP+2.9, .0, 'roof', 'stem')
    ball(m, (cx, TOP+2.95, cz), .09, 'steel', 8, 5)
    # 사다리(서쪽): 옆틀 + 가로대 + 안전 고리
    for z in (9.15, 9.85): cyl(m, (X0-.12, 0, z), (X0-.12, TOP+.9, z), .03, .03, 'white', 8)
    y = .35
    while y < TOP: cyl(m, (X0-.12, y, 9.15), (X0-.12, y, 9.85), .028, .028, 'white', 6); y += .38
    return m
# ================= 귤 슬라이드 =================
def build_gyul():
    m = Mesh(); R = .55; C = G_C; TOP = G_TOP
    tube(m, CG, R, 12, 2.9, 'gyul', 'fib_in', th=.05, lip=.035, ds=.42)
    # 기둥(크림) — 두께 띠 + 밑 받침
    cyl(m, (C[0], 0, C[1]), (C[0], TOP, C[1]), .62, .5, 'cream', 20)
    for y in np.arange(1.2, TOP-.5, 1.9):
        r = .62-(.12*y/TOP)+.03; cyl(m, (C[0], y-.05, C[1]), (C[0], y+.05, C[1]), r, r, 'steel', 20, caps=False)
    cyl(m, (C[0], 0, C[1]), (C[0], .25, C[1]), .85, .7, 'conc', 20)
    # 꼭대기 발판(파란 원판) + 아래 테두리 + 난간(고리+기둥)
    cyl(m, (C[0], TOP-.05, C[1]), (C[0], TOP+.05, C[1]), 1.75, 1.75, 'blue', 28)
    cyl(m, (C[0], TOP-.25, C[1]), (C[0], TOP-.05, C[1]), 1.6, 1.75, 'white', 28)
    for k in range(8):
        a = k/8*math.pi*2
        if abs(a-math.pi*1.5) < .4: continue
        cyl(m, (C[0]+math.cos(a)*1.72, TOP+.05, C[1]+math.sin(a)*1.72), (C[0]+math.cos(a)*1.72, TOP+.95, C[1]+math.sin(a)*1.72), .03, .03, 'white', 6)
    # 난간 고리: 열린 부분(사다리 쪽) 빼고 짧은 막대 이어 붙임
    n = 28
    for k in range(n):
        a0 = k/n*math.pi*2; a1 = (k+1)/n*math.pi*2
        if abs((a0+a1)/2-math.pi*1.5) < .42: continue
        pa = (C[0]+math.cos(a0)*1.72, TOP+.95, C[1]+math.sin(a0)*1.72); pb = (C[0]+math.cos(a1)*1.72, TOP+.95, C[1]+math.sin(a1)*1.72)
        cyl(m, pa, pb, .03, .03, 'white', 6)
    # 귤 지붕 받침 기둥 2개 + 돔(껍질 홈 10조각) + 꼭지·잎
    for k in (-1, 1): cyl(m, (C[0]+k*1.1, TOP+.05, C[1]+k*.5), (C[0]+k*1.1, TOP+2.55, C[1]+k*.5), .06, .05, 'peel', 8)
    dome(m, (C[0], TOP+2.5, C[1]), 1.45, 1.45*.6, 'peel', seg=30, rings=8, groove=10, gdepth=.07)
    cyl(m, (C[0], TOP+2.5+.87-.05, C[1]), (C[0], TOP+3.5+.05, C[1]), .06, .045, 'stem', 8)
    ball(m, (C[0]+.3, TOP+3.55, C[1]), .4, 'leaf', 10, 6, scale=(1, .22, .5))
    # 사다리(남쪽 -z 쪽 GSL.lad.z-.06) + 가로대
    lz = C[1]-.75-.06
    for k in (-1, 1): cyl(m, (C[0]+k*.28, 0, lz), (C[0]+k*.28, TOP, lz), .03, .03, 'white', 8)
    y = .4
    while y < TOP: cyl(m, (C[0]-.28, y, lz), (C[0]+.28, y, lz), .02, .02, 'white', 6); y += .45
    for k in (-1, 1): [cyl(m, (C[0]+k*.28, y, lz), (C[0]+k*.28, y, C[1]-.5), .02, .02, 'white', 5) for y in np.arange(1.0, TOP, 2.0)]   # 사다리 받침 팔
    # 나선을 받치는 팔(기둥에서 관 아래로)
    for i in range(1, 13):
        p, t = CG.at(i/13*.9*CG.L); dx, dz = p[0]-C[0], p[2]-C[1]; L = math.hypot(dx, dz)
        if L < 1: continue
        ang = math.atan2(dz, dx)
        box(m, (C[0]+dx/2, p[1]-R-.05, C[1]+dz/2), (L-.4, .1, .1), 'cream', yaw=-ang)
        cyl(m, (p[0], p[1]-R-.1, p[2]), (p[0], p[1]-R, p[2]), .12, .12, 'steel', 8)
    return m

# ================= blender 오브젝트로 =================
def to_obj(m, name):
    me = bpy.data.meshes.new(name)
    V = [(x, -z, y) for (x, y, z) in m.v]               # three(x,y,z) → blender(x,-z,y)
    me.from_pydata(V, [], m.f); me.update()
    uvl = me.uv_layers.new(name='UVMap')
    for pi, poly in enumerate(me.polygons):
        for k, li in enumerate(poly.loop_indices): uvl.data[li].uv = m.uv[pi][k]
        poly.use_smooth = bool(m.sm[pi])
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(mat)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    print(name,'before bevel tris',sum(len(p.vertices)-2 for p in me.polygons))
    # 모서리 둥글림 (각진 곳만)
    b = o.modifiers.new('bev', 'BEVEL'); b.width = .012; b.segments = 1; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40)
    bpy.ops.object.modifier_apply(modifier='bev')
    return o
ow = to_obj(build_water(), 'wslide'); og = to_obj(build_gyul(), 'gslide')
for o in (ow, og):
    print(o.name, 'verts', len(o.data.vertices), 'tris', sum(len(p.vertices)-2 for p in o.data.polygons))
bpy.ops.object.select_all(action='SELECT')
out = os.path.join(OUT, 'slides.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='JPEG', export_image_quality=85, export_apply=False)
print('slides.glb', os.path.getsize(out))
