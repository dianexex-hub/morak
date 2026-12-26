# 노곤 — 머리카락(짧은 머리)·양머리·사우나 모자·접어 올리기·목수건 (Blender 5.3). 시안 「수건디자인_3」(towel_3_*.jpg)에서 잰 크기.
# 전부 새 몸 좌표(body_shape.py, z 위·얼굴 -y)로 만든다 → 게임에서 머리 물건은 nxHeadMesh, 목수건은 몸에 바로 얹음(avatar.js).
# UV 는 실제 길이 기준(1 = TILE m) → 게임의 수건 올·펠트 결 그림이 어디서나 같은 크기로 보임.
# 정점 색 = 그늘(구석이 따뜻하게 어두움) × 줄무늬·자수 색. 게임에서 재질 색에 곱해짐.
import bpy, bmesh, math, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from body_shape import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection
TILE = .06
W1 = (1, 1, 1); BLUE = (.47, .73, .87); RED = (.70, .22, .13)

class Geo:
    """격자 조각들을 모아 메시 하나로. add(P): P[i][j] 점 격자, close_j 면 단면이 닫힌 고리"""
    def __init__(s): s.V, s.F, s.UV, s.C = [], [], [], []; s.n = 0
    def add(s, P, close_j=True, close_i=False, caps=False, color=None, flip=False):
        P = np.asarray(P, float); ni, nj = P.shape[:2]; b = s.n
        s.V.append(P.reshape(-1, 3)); s.n += ni*nj
        Q = np.concatenate([P, P[:, :1]], 1) if close_j else P
        Q = np.concatenate([Q, Q[:1]], 0) if close_i else Q
        U = np.concatenate([np.zeros((Q.shape[0], 1)), np.cumsum(np.linalg.norm(np.diff(Q, axis=1), axis=-1), 1)], 1)/TILE
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=-1).mean(1))])/TILE
        for i in range(Q.shape[0]-1):
            for j in range(Q.shape[1]-1):
                q = [(i, j), (i, j+1), (i+1, j+1), (i+1, j)]
                if flip: q = q[::-1]
                s.F.append([b + (a % ni)*nj + (c % nj) for a, c in q]); s.UV.append([(U[a, c], L[a]) for a, c in q])
                s.C.append(color(i, j) if color else W1)
        if caps:
            for i, rev in ((0, False), (ni-1, True)):
                f = [b + i*nj + j for j in range(nj)]
                if rev != flip: f = f[::-1]
                s.F.append(f); s.UV.append([(P[i, v-b-i*nj, 0]/TILE, P[i, v-b-i*nj, 2]/TILE) for v in f]); s.C.append(color(min(i, ni-2), 0) if color else W1)
    def tube(s, pts, r, color, k=5, closed=False):
        pts = np.asarray(pts, float); n = len(pts); R = []
        for i in range(n):
            t = pts[(i+1) % n]-pts[i-1] if closed else pts[min(i+1, n-1)]-pts[max(i-1, 0)]
            t = t/np.linalg.norm(t); a = np.cross(t, [0, 0, 1] if abs(t[2]) < .9 else [0, 1, 0]); a /= np.linalg.norm(a); bb = np.cross(t, a)
            R.append([pts[i] + r*(math.cos(2*math.pi*j/k)*a + math.sin(2*math.pi*j/k)*bb) for j in range(k)])
        s.add(R, close_i=closed, color=lambda i, j: color)

def thick(M, th, w_ax, cuts=None):
    """가운데 면 M[i][j](폭 방향 j, w_ax[j]=-1..1)에 두께를 줘 가장자리가 둥근 닫힌 단면으로. 돌려주는 격자는 [i][단면]"""
    M = np.asarray(M, float); du = np.gradient(M, axis=0); dv = np.gradient(M, axis=1)
    N = np.cross(du, dv); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9)
    e = .16; w = np.abs(np.asarray(w_ax)); t = np.sqrt(np.clip(1-np.maximum(0, (w-(1-e))/e)**2, 0, 1))*th
    t = np.broadcast_to(t, M.shape[:2])
    top = M + N*t[..., None]; bot = M - N*t[..., None]
    return np.concatenate([top, bot[:, 1:-1][:, ::-1]], 1), N

def build(name, g, occ=(), dist=.07, strength=1.25, shade=(.58, .52, .47), smooth=True, only=None):
    V = np.concatenate(g.V); me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in V], [], g.F); me.update()
    for p in me.polygons: p.use_smooth = smooth
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()   # 바깥을 보게(그늘 계산 전에)
    uv = me.uv_layers.new(name='UVMap')
    for p, f, q in zip(me.polygons, g.F, g.UV):
        at = dict(zip(f, q))
        for l in p.loop_indices: uv.data[l].uv = at[me.loops[l].vertex_index]
    tree = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
    if any(c == RED for c in g.C): tree = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(p.vertices) for p, c in zip(me.polygons, g.C) if c != RED])   # 자수·바늘땀은 그늘을 만들지 않음
    ao = ao_colors([v.co for v in me.vertices], [v.normal for v in me.vertices], [tree, *occ], dist, strength, shade, n=48)
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for p, c in zip(me.polygons, g.C):
        for l in p.loop_indices: ca.data[l].color = (*((1 if c == RED else ao[me.loops[l].vertex_index])*np.array(c)), 1)
    me.color_attributes.active_color = ca
    ob = bpy.data.objects.new(name, me); col.objects.link(ob); ob.data.materials.append(bpy.data.materials.new(name))
    print(name, 'tris', sum(len(p.vertices)-2 for p in me.polygons), 'size', np.round(np.ptp(V, axis=0), 3), 'ao', np.round(ao.min(0), 2))
    return tree

def sst(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def head_pt(az, el, off):                          # 방위각 az(0 = 얼굴 앞, + = three +x), 높이각 el → 머리 겉에서 off 만큼 바깥
    d = np.array([math.sin(az)*math.cos(el), -math.cos(az)*math.cos(el), math.sin(el)])
    p = HEAD_C + HEAD_R*d; n = d/HEAD_R; return p + n/np.linalg.norm(n)*off

# 가려서 그늘을 만드는 머리(살)
def ell_tree(c, r, nu=32, nv=16):
    V = [c + r*np.array([math.sin(b)*math.cos(a), math.sin(b)*math.sin(a), math.cos(b)]) for b in np.linspace(.01, math.pi-.01, nv) for a in np.linspace(0, 2*math.pi, nu, endpoint=False)]
    F = [(i*nu+j, i*nu+(j+1) % nu, (i+1)*nu+(j+1) % nu, (i+1)*nu+j) for i in range(nv-1) for j in range(nu)]
    return BVHTree.FromPolygons([Vector(v) for v in V], F)
skin = ell_tree(HEAD_C, HEAD_R)

# ---------- 짧은 머리: 정수리에서 내려오는 결, 이마 위 물결 앞머리, 볼까지 옆머리, 목덜미까지 뒷머리 ----------
def hem_z(az, side=1.236, back=1.188):
    a = abs(math.degrees(az)); s = math.degrees(az)
    fringe = 1.383 - .017*abs(math.sin(math.radians(s*2.6+38)))**1.4        # 이마 물결(넓은 물결 몇 개)
    side = side + .003*math.cos(math.radians(a*9))
    back = back + .010*abs(math.sin(math.radians(s*3.0+15)))
    z = fringe + (side-fringe)*sst(44, 60, a)
    return z + (back-z)*sst(92, 122, a)
def hair(name='hair_short', side=1.236, back=1.188, puff=0):
    g = Geo(); na, G = 80, 20; rows = []
    ts = [.02, .12, .23, .35, .48, .62, .78, .93, .98, 1.0, .985]; offs = [1, 1, 1, 1, 1, 1, 1, .92, .62, .25, -.25]
    for t, o in zip(ts, offs):
        row = []
        for i in range(na):
            az = -math.pi + 2*math.pi*i/na; el1 = math.asin(np.clip((hem_z(az)-HEAD_C[2])/HEAD_R[2], -1, 1)) if not puff else 0
            el = math.pi/2 + (el1-math.pi/2)*t
            groove = abs(math.cos(G*az/2 + .35*math.sin(3*az)))**.8 - 1
            if puff:                                             # 단발: 귀 높이부터는 머리를 따라 오므라들지 않고 곧게 내려와 끝만 안으로 말림
                zt, a_ = hem_z(az, side, back), abs(math.degrees(az)); L = HEAD_C[2]-zt; z = HEAD_C[2]+HEAD_R[2] - (HEAD_R[2]+L)*math.sin(min(t, 1)*math.pi/2)**1.15
                h = (z-HEAD_C[2])/HEAD_R[2]; k_ = math.sqrt(max(1-h*h, 0)) if h > 0 else 1 - .10*sst(.35, 1.1, -h)
                g_ = 1 + (.10*o + .025*(abs(math.cos(G*az/2 + .35*math.sin(3*az)))**.8 - 1)*sst(.05, .5, t)*max(o, 0))*(.35 + .65*sst(30, 70, a_))
                row.append((math.sin(az)*HEAD_R[0]*k_*g_, -math.cos(az)*HEAD_R[1]*k_*g_, z + (.0135*o if h > .6 else 0))); continue
            row.append(head_pt(az, el, .0135*o + .0020*groove*sst(.05, .5, t)*max(o, 0)))
        rows.append(row)
    top = [[head_pt(0, math.pi/2, .0135)]*na]
    g.add(np.array(top + rows), color=None)
    # 결 골을 조금 어둡게(그늘 계산이 못 잡는 얕은 골)
    k = 0
    for i in range(len(rows)):
        for j in range(na):
            az = -math.pi + 2*math.pi*(j+.5)/na; c = 1 - .22*(1-abs(math.cos(G*az/2 + .35*math.sin(3*az)))**.8)*sst(1, 5, i); g.C[k] = (c, c, c); k += 1
    return build(name, g, [skin], .05, 1.0, (.62, .55, .52))

# ---------- 양머리: 이마 바로 위까지 푹 덮는 두툼한 수건 + 양옆에 앞뒤로 긴 돌돌 말이(앞에서 소용돌이가 보임) ----------
def yang():
    g = Geo(); na = 44; rows = []
    prof = [(1.0, .0), (.985, .36), (.93, .58), (.82, .765), (.66, .885), (.45, .96), (.22, .992), (.001, 1.0)][::-1]      # (가로 배율, 높이 비율) 정수리 → 테두리
    R = np.array([.178, .172]); z0, z1 = 1.334, 1.494
    def pt(rr, h, az, o=0):
        a = math.degrees(az); fold = .0045*math.sin(az*9+.8)*sst(.25, .8, rr) + .003*math.sin(az*17)*sst(.5, .9, rr)
        zz = z0 + (z1-z0)*h + .004*math.sin(az*5)*(1-rr) - .010*sst(120, 170, abs(a))*(1-h)
        return (math.sin(az)*(R[0]*rr+fold+o), -math.cos(az)*(R[1]*rr+fold+o), zz)
    A_ = [-math.pi + 2*math.pi*i/na for i in range(na)]
    for rr, h in prof[:-1]: rows.append([pt(rr, h, a) for a in A_])
    for rr, h, o in ((.995, .20, 0), (1.0, .07, .002), (1.0, .0, .0), (1.0, -.035, -.007), (.985, .0, -.014), (.95, .3, -.014)): rows.append([pt(rr, h, a, o) for a in A_])   # 둥근 단
    g.add(rows)
    ws = [-1, -.95, -.84, 0, .84, .95, 1]
    for s in (-1, 1):
        M = []; n = 40; turns = 2.55
        for i in range(n):
            t = i/(n-1); th = t*turns*2*math.pi; r = .010 + .058*t
            a = math.pi*.30 + turns*2*math.pi - th                                  # 바깥 끝이 머리 위쪽 수건으로 이어지게
            M.append([(s*(.177 - math.cos(a)*r), w*.088 - .012, 1.356 + math.sin(a)*r) for w in ws])
        P, _ = thick(M, .0088, ws); g.add(P, caps=True, flip=(s > 0))
    return build('hat_yang', g, [skin], .06, 1.35)

# ---------- 사우나 모자: 옆이 통통한 종 모양 펠트, 끝이 살짝 기울고, 얇은 챙에 빨간 바늘땀·♨ 자수·고리 ----------
def sauna():
    g = Geo(); seg = 40; zb, H = 1.316, .262
    prof = [(.0005, 1.0), (.018, .994), (.034, .972), (.053, .92), (.078, .83), (.103, .70), (.126, .54), (.144, .37), (.157, .21), (.165, .09), (.169, .035), (.180, .016), (.193, .011), (.1985, .004), (.1985, -.006), (.192, -.012), (.176, -.008), (.160, .03)]
    lean = lambda h: .042*max(0, h)**2.2
    def pt(r, h, a): return (math.sin(a)*r + lean(h), -math.cos(a)*r, zb + H*h + (.004*math.sin(a*2+.6)*sst(.15, .2, r)))
    g.add([[pt(r, h, -math.pi + 2*math.pi*k/seg) for k in range(seg)] for r, h in prof])
    for k in range(38):                                                         # 챙 끝 바늘땀
        a0 = k/38*2*math.pi; g.tube([pt(.1945, .0135, a0+t) for t in (0, .045, .09)], .0021, RED, 4)
    hs = np.array([p[1] for p in prof[:11]])[::-1]; rs = np.array([p[0] for p in prof[:11]])[::-1]
    def surf(u, z):                                                             # 앞면 위의 점(u = 옆으로 간 거리)
        h = (z-zb)/H; r = np.interp(h, hs, rs) + .0012; return pt(r, h, u/r)
    cx, cz, k = .010, 1.400, 1.18
    bowl = [(math.cos(t)*.034, -math.sin(t)*.023) for t in np.linspace(0, math.pi, 13)] + [(-math.cos(t)*.034, -math.sin(t)*.007) for t in np.linspace(0, math.pi, 11)[1:-1]]
    g.tube([surf(cx+k*x, cz+k*z) for x, z in bowl], .0021, RED, 5, closed=True)
    for x0, z0, L in ((-.017, .006, .026), (0, .006, .034), (.017, .006, .026)):
        g.tube([surf(cx + k*(x0 + .0045*math.sin(t*2*math.pi)), cz + k*(z0 + L*t)) for t in np.linspace(0, 1, 9)], .0021, RED, 5)
    tx = lean(1); g.tube([(tx + math.sin(a)*.0095, 0, zb + H + .010 + math.cos(a)*.0135) for a in np.linspace(0, 2*math.pi, 14, endpoint=False)], .0026, RED, 5, closed=True)
    return build('hat_sauna', g, [skin], .05, 1.1)

# ---------- 접어 올리기: 앞뒤로 네 번 접은 수건(앞뒤에서 둥근 접힌 자리가 보임), 정수리를 따라 살짝 휨, 한쪽 끝에 파란 줄 ----------
def fold():
    g = Geo(); th, gap, D = .0088, .0205, .078
    path = []                                                                  # 단면(앞뒤 y, 높이): 지그재그
    for k in range(4):
        d = 1 if k % 2 == 0 else -1; z = k*gap; L = D - .004*(k % 2)
        for u in (-.96, -.5, 0, .5, .96): path.append((d*u*L, z + .0015*math.sin(u*5+k)))
        if k < 3:
            for a in (-55, 0, 55): path.append((d*(L*.96 + math.cos(math.radians(a))*gap*.52), z + gap/2 + math.sin(math.radians(a))*gap*.5))
    path = np.array(path); t = np.gradient(path, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); n = np.stack([-t[:, 1], t[:, 0]], 1)
    ring = np.concatenate([path + n*th, (path[-1:] + t[-1:]*th*.9), (path - n*th)[::-1], (path[:1] - t[:1]*th*.9)])
    W = .120; stripes = [(.072, .085), (.092, .097)]
    xs = sorted(set([-W, -W*.985, -.10, -.075, -.05, -.025, 0, .025, .05] + [v for s in stripes for v in s] + [.108, W*.985, W]))
    def pt(x, y, z, sc=1):
        bend = .042*(x/W)**2; rr = 1 + .03*(x/W)**2
        return (x*(1 - .02*z/.06) + .003*math.sin(z*90), y*rr*sc + .006 + .003*math.sin(z*70+x*12), 1.464 + z*(1+.10*(x/W)**2) - bend - .10*y**2/.08)
    P = []
    for x in xs:
        shr = .55 if abs(x) >= W else 1
        c = np.concatenate([path + n*th*shr, (path[-1:] + t[-1:]*th*.9*shr), (path - n*th*shr)[::-1], (path[:1] - t[:1]*th*.9*shr)])
        P.append([pt(x, y, z) for y, z in c])
    mid = [(a+b)/2 for a, b in zip(xs[:-1], xs[1:])]
    g.add(P, color=lambda i, j: BLUE if any(a < mid[i] < b for a, b in stripes) else W1)
    m = len(path); b0 = 0; nj = len(ring)
    for i, rev in ((0, False), (len(xs)-1, True)):                                # 양 끝 막기: 띠를 따라 사각형으로
        for a in range(m-1):
            q = [i*nj+a, i*nj+a+1, i*nj+(2*m-1-a), i*nj+(2*m-a)]
            q = q if rev else q[::-1]; g.F.append(q); g.UV.append([(0, 0), (.1, 0), (.1, .1), (0, .1)]); g.C.append(W1)
    return build('hat_fold', g, [skin], .045, 1.3)

# ---------- 목수건: 뒷목을 숄처럼 감싸고 어깨를 넘어 가슴으로 내려온 두 가닥(세로 주름, 물결 밑단, 길이 다름) ----------
def neck():
    g = Geo()
    ZL, ZR = .762, .792                                                          # 두 가닥 끝 높이(three -x 쪽이 더 길다)
    STR = [(.024, .040), (.047, .053)]
    S = np.array(sorted(set(np.round(np.concatenate([[0, .012], [v for q in STR for v in q], np.linspace(.07, .30, 7), np.linspace(.33, .5, 9)]), 4))))
    W = np.array([-1, -.95, -.84, -.66, -.5, -.33, -.16, 0, .16, .33, .5, .66, .84, .95, 1])
    def half(sd, zend):
        rows = []
        for s in S:
            f = min(1, s/.33)
            zc = zend + (1.07-zend)*f
            if s <= .33:
                inn = np.array([sd*(.038 + .010*f), -.20, zc]); out = np.array([sd*(.146 - .002*f), -.17, zc])
            else:                                                                # 어깨 위 → 뒷목
                a = (s-.33)/.17*math.pi/2 + 0; k = (s-.33)/.17
                ang = -math.pi/2*(1-k)*.98 + math.pi/2*k                         # 앞 → 옆 → 뒤
                inn = np.array([sd*math.cos(ang)*.074, math.sin(ang)*.074, 1.144]); out = np.array([sd*math.cos(ang)*.134, math.sin(ang)*.122, 1.082 + .003*k])
                b = sst(0, .55, k); f_in = np.array([sd*.048, -.115, 1.09]); f_out = np.array([sd*.144, -.10, 1.055])
                inn = f_in + (inn-f_in)*b; out = f_out + (out-f_out)*b
            rows.append([inn + (out-inn)*(w+1)/2 for w in W])
        return np.array(rows)
    A1 = half(-1, ZL); B1 = half(1, ZR)[::-1][1:]
    M = np.concatenate([A1, B1]); ni = len(M); sfull = np.concatenate([S, S[::-1][1:]])
    base = body_field
    for _ in range(5): M[7:-7] = (M[6:-8] + 2*M[7:-7] + M[8:-6])/4                # 어깨에서 꺾인 자리를 둥글게
    th = .0085
    for _ in range(14):                                                          # 몸 겉에서 살짝 띄운 면에 붙이기
        d = base(M) - (th + .003); M = M - grad(base, M)*np.clip(d, -.02, .02)[..., None]
    # 주름: 가닥에서는 세로 골, 목 뒤로 갈수록 얕게
    N = grad(base, M); up = sst(.0, .3, sfull)[:, None]
    ple = np.abs(np.sin((W[None]*1.55 + .25 + .10*np.sin(sfull[:, None]*22))*math.pi))**.8
    M = M + N*((.0075*(1-.55*sst(.3, .45, sfull))[:, None])*ple)[..., None]
    bulge = np.exp(-((sfull-.36)/.05)**2)[:, None]; M = M + N*(.013*bulge*(1-W[None]**2))[..., None]   # 어깨 넘는 자리가 도톰하게
    tail = np.exp(-(sfull/.02)**2)[:, None]; M[..., 2] += .003*np.sin(W[None]*7.5)*tail
    P, _ = thick(M, th, W)
    mid = [(sfull[i]+sfull[i+1])/2 for i in range(ni-1)]
    g.add(P, caps=False, color=lambda i, j: BLUE if any(a < mid[i] < b for a, b in STR) else W1)
    nj = P.shape[1]; m = len(W)
    for i, rev in ((0, False), (ni-1, True)):
        for a in range(m-1):
            q = [i*nj+a, i*nj+a+1, i*nj+(nj-a-1), i*nj+(nj-a) % nj]
            if a == m-2: q = [i*nj+a, i*nj+a+1, i*nj+(nj-a) % nj]
            if a == 0: q = [i*nj, i*nj+1, i*nj+nj-1]
            q = q if rev else q[::-1]; g.F.append(q); g.UV.append([(0, 0), (.1, 0), (.1, .1), (0, .1)][:len(q)]); g.C.append(W1)
    return build('neck_towel', g, [skin], .05, 1.15)

hair(); hair('hair_bob', 1.165, 1.150, 1); yang(); sauna(); fold(); neck()
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/hats.blend')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT + '/hats.glb', export_format='GLB', use_selection=True, export_animations=False, export_yup=True,
                          export_texcoords=True, export_normals=True, export_materials='PLACEHOLDER', export_vertex_color='ACTIVE')
print('done')
