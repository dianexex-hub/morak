# 노곤 식당 음식 모형 (Blender 5.3) → next/assets/food.glb  (+ 메뉴판용 사진 dine_menu.jpg)
# 쟁반 위 음식을 그릇·건더기까지 하나하나 만든다. 한 장짜리 그림 없이 정점 색(한 재질)만 써서 가볍다.
# 좌표는 three(x,y,z) 그대로 쓰고 마지막에 blender(x,-z,y)로 바꿈. 쟁반 중심이 원점, 쟁반 윗면 y=.025, 쟁반 .62(x) × .42(z).
# 한 덩어리 이름: tray(쟁반) · cutlery(수저·젓가락) · d_<메뉴키>(그 메뉴의 그릇+음식+반찬) · d_ramyeon_egg/cheese · d_naengmyeon_bibim
#   각 d_ 덩어리의 extras: sx,sz = 김이 오르는 자리, cold = 1이면 김 없음
# 실행: python next/tools/food.py -- /경로/out [--no-render] [--only=메뉴키] [--res=640 --ortho=.5]
# 만들어지는 것: food.glb, shots/*.png(메뉴별 사진), dine_menu.png(메뉴판 아틀라스 8칸×3줄 160px → JPG로 줄여 next/assets/dine_menu.jpg)
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Matrix, noise
argv = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/out'
RENDER = '--no-render' not in argv
ONLY = [a[7:] for a in argv if a.startswith('--only=')]
RES = int(([a[6:] for a in argv if a.startswith('--res=')] or ['256'])[0])
ORTHO = float(([a[8:] for a in argv if a.startswith('--ortho=')] or ['.74'])[0])
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
Y0 = .025                                       # 쟁반 윗면

def G(x, y, z): return Vector((x, -z, y))       # three → blender
def U(v): return (v.x, v.z, -v.y)                # blender → three
def cl(x): return max(0., min(1., x))

class B:
    """한 덩어리: bmesh 하나에 도형을 계속 붙이고 정점 색을 칠함"""
    def __init__(s, name, **extra):
        s.name = name; s.bm = bmesh.new(); s.lay = s.bm.loops.layers.float_color.new('Col'); s.extra = extra; s.parts = []
    def use(s, part, x, z, yaw=0.):
        s.parts.append((part, x, z, yaw)); NEED.add(part)
    def paint(s, verts, col, var=.10, fq=38, ao=.16, seed=0, alpha=1.0):
        fs = set()
        for v in verts: fs.update(v.link_faces)
        for f in fs:
            f.normal_update()
            ny = f.normal.z                                   # three y(위) = blender z
            for l in f.loops:
                p = l.vert.co; gp = U(p)
                c = col(gp, ny) if callable(col) else col
                m = 1 + var*noise.noise(Vector((p.x*fq+seed*3.1, p.y*fq, p.z*fq+seed)))
                a = 1 - ao*(.5 - .5*ny)
                l[s.lay] = (cl(c[0]*m*a), cl(c[1]*m*a), cl(c[2]*m*a), alpha)
    # ----- 도형 -----
    def sphere(s, c, r, col, sub=1, nz=0., fq=9., flat=None, top=None, **kw):
        rx, ry, rz = r if isinstance(r, (tuple, list)) else (r, r, r)
        vs = bmesh.ops.create_icosphere(s.bm, subdivisions=sub, radius=1.0)['verts']
        off = Vector((c[0]*7.3, c[1]*5.1, c[2]*9.7))
        for v in vs:
            p = v.co.copy(); d = 1 + nz*noise.noise(p*fq + off)
            q = Vector((p.x*rx*d, p.y*rz*d, p.z*ry*d))
            if flat is not None and q.z < -flat*ry: q.z = -flat*ry
            if top is not None and q.z > top*ry: q.z = top*ry
            v.co = q + G(*c)
        s.paint(vs, col, **kw); return vs
    def cyl(s, c, r1, r2, h, col, segs=14, caps=True, axis='y', yaw=0., **kw):
        m = Matrix.Translation(G(*c)) @ Matrix.Rotation(yaw, 4, 'Z')
        if axis == 'x': m = m @ Matrix.Rotation(math.pi/2, 4, 'Y')
        elif axis == 'z': m = m @ Matrix.Rotation(math.pi/2, 4, 'X')
        vs = bmesh.ops.create_cone(s.bm, cap_ends=caps, cap_tris=False, segments=segs, radius1=r1, radius2=r2, depth=h, matrix=m)['verts']
        s.paint(vs, col, **kw); return vs
    def box(s, c, size, col, yaw=0., **kw):
        sx, sy, sz = size
        m = Matrix.Translation(G(*c)) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Diagonal((sx, sz, sy, 1))
        vs = bmesh.ops.create_cube(s.bm, size=1.0, matrix=m)['verts']
        s.paint(vs, col, **kw); return vs
    def lathe(s, c, prof, col, segs=18, nz=0., fq=30., **kw):
        """prof=[(반지름, 높이)…]  진행 방향의 오른쪽이 바깥(겉면). 바닥 가운데서 시작해 겉→테두리→안쪽 순서."""
        bm = s.bm; rings = []; off = c[0]*11 + c[2]*17
        for (r, y) in prof:
            if r < 1e-5:
                v = bm.verts.new(G(c[0], c[1]+y, c[2])); rings.append([v]*segs)
            else:
                ring = []
                for j in range(segs):
                    a = j/segs*math.tau
                    yy = y + (nz*noise.noise(Vector((math.cos(a)*r*fq, math.sin(a)*r*fq, y*fq+off))) if nz else 0)
                    ring.append(bm.verts.new(G(c[0]+r*math.cos(a), c[1]+yy, c[2]+r*math.sin(a))))
                rings.append(ring)
        fl = []; flip = None
        for i in range(len(prof)-1):
            (r0, y0), (r1, y1) = prof[i], prof[i+1]
            if abs(r0-r1) < 1e-6 and abs(y0-y1) < 1e-6: continue
            nr, ny = (y1-y0), -(r1-r0)                          # 기대하는 겉면 방향 (반지름, 위)
            for j in range(segs):
                j2 = (j+1) % segs
                vs = [rings[i][j], rings[i][j2], rings[i+1][j2], rings[i+1][j]]
                u = []
                for v in vs:
                    if not u or u[-1] is not v: u.append(v)
                if len(u) > 1 and u[0] is u[-1]: u.pop()
                if len(u) < 3: continue
                if flip is None:
                    f0 = bm.faces.new(u); f0.normal_update(); a = (j+.5)/segs*math.tau
                    exp = G(math.cos(a)*nr, ny, math.sin(a)*nr)
                    exp = Vector((math.cos(a)*nr, -math.sin(a)*nr, ny))
                    flip = f0.normal.dot(exp) < 0
                    bm.faces.remove(f0)
                fl.append(bm.faces.new(u[::-1] if flip else u))
        vs = list({v for f in fl for v in f.verts})
        s.paint(vs, col, **kw); return vs
    def prism(s, pts, y0, y1, col, **kw):
        """다각형(xz) 위로 쭉 뽑은 판"""
        bm = s.bm
        vb = [bm.verts.new(G(x, y0, z)) for x, z in pts]
        f = bm.faces.new(vb); f.normal_update()
        if f.normal.z > 0: f.normal_flip()
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        vs = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
        for v in vs: v.co.z += (y1-y0)
        bmesh.ops.recalc_face_normals(bm, faces=[e for e in r['geom'] if isinstance(e, bmesh.types.BMFace)] + [f])
        s.paint(vb + vs, col, **kw); return vb + vs
    def tube(s, pts, r, col, segs=5, taper=None, **kw):
        bm = s.bm; rings = []; n = len(pts)
        P = [Vector(p) for p in pts]
        for i, p in enumerate(P):
            t = (P[min(i+1, n-1)] - P[max(i-1, 0)]).normalized()
            up = Vector((0, 1, 0)) if abs(t.y) < .9 else Vector((1, 0, 0))
            a = t.cross(up).normalized(); b = t.cross(a).normalized()
            rr = r*(1 if not taper else taper(i/(n-1)))
            rings.append([bm.verts.new(G(*(p + (a*math.cos(k/segs*math.tau) + b*math.sin(k/segs*math.tau))*rr))) for k in range(segs)])
        fl = []
        for i in range(n-1):
            for k in range(segs):
                k2 = (k+1) % segs
                f = bm.faces.new([rings[i][k], rings[i][k2], rings[i+1][k2], rings[i+1][k]]); fl.append(f)
        for f in fl:
            f.normal_update(); c0 = sum((v.co for v in f.verts), Vector())/4
            ax = (sum((v.co for v in rings[0]), Vector())/segs)
        # 바깥을 보도록: 각 면 법선과 (면 중심 - 가까운 고리 중심)
        for i, f in enumerate(fl):
            ring = rings[i//segs]; cen = sum((v.co for v in ring), Vector())/segs
            c0 = sum((v.co for v in f.verts), Vector())/4
            if f.normal.dot(c0-cen) < 0: f.normal_flip()
        vs = list({v for f in fl for v in f.verts})
        for ring in (rings[0], rings[-1]):
            try:
                cf = bm.faces.new(ring); cf.normal_update(); vs += []
            except ValueError: pass
        s.paint(vs, col, **kw); return vs
    def bake(s):
        for f in s.bm.faces: f.smooth = True
        s.bm.normal_update()

# ================= 공용 재료 색 =================
C = dict(
    porc=(.95, .94, .89), porc2=(.86, .84, .78), black=(.09, .09, .10), stone=(.27, .16, .11), stone2=(.38, .25, .17),
    steel=(.74, .76, .78), steel2=(.55, .57, .60), alum=(.78, .78, .76), rice=(.98, .97, .93), tray=(.40, .26, .17), tray2=(.52, .35, .22),
    wood=(.62, .42, .24), kim=(.80, .20, .10), kim2=(.93, .74, .30), green=(.30, .55, .18), green2=(.58, .75, .30),
    egg=(.99, .80, .20), eggw=(.98, .97, .94), brown=(.45, .26, .13), red=(.78, .15, .08), gochu=(.72, .13, .07),
    nori=(.07, .09, .07), carrot=(.95, .50, .12), pork=(.88, .52, .40), tofu=(.97, .95, .88), cream=(.92, .87, .70),
)
rnd = random.Random(5)

def scatter(cx, cz, rad, n, mind=0., ang=None):
    out = []; tries = 0
    while len(out) < n and tries < 400:
        tries += 1; a = rnd.random()*math.tau; r = rad*math.sqrt(rnd.random())
        x, z = cx+r*math.cos(a), cz+r*math.sin(a)
        if all((x-px)**2+(z-pz)**2 >= mind*mind for px, pz in out): out.append((x, z))
    return out

# ---------- 그릇 ----------
def bowl_rf(r, h, foot=.42, fat=.95):
    return lambda y: r*.98 - (h-y)/h*r*.45 if y < h else r
def bowl(b, c, r, h, out, inn, foot=.42, lip=None, fat=.95):
    """공기·대접. c=(x,y,z) 바닥 중심."""
    fr = r*foot; t = .0045
    prof_o = [(0, 0), (fr, 0), (fr*1.08, .01), (r*.72*fat+r*.2, h*.38), (r, h*.92), (r*.995, h)]
    sg = 28 if r > .1 else 20
    b.lathe(c, prof_o, out, segs=sg, var=.04, ao=.10)
    b.lathe(c, [(r*.995, h), (r-t*.6, h+.0012), (r-t*1.4, h*.99)], lip or out, segs=sg, var=.03, ao=0)
    prof_i = [(r-t*1.4, h*.99), (r*.74*fat+r*.2-t, h*.38+.002), (fr*.9, .016), (0, .016)]
    b.lathe(c, prof_i, inn, segs=sg, var=.04, ao=.12)
    return bowl_rf(r, h, foot, fat)

def plate(b, c, r, col=None, rim=None):
    col = col or C['porc']
    prof = [(0, 0), (r*.64, 0), (r*.92, .013), (r, .0225), (r*.9, .0165), (r*.62, .0105), (0, .0105)]
    b.lathe(c, prof, col, segs=28 if r > .12 else 20, var=.025, ao=.06)

def dome_rice(b, c, r, h, grains=True, col=None, seed=1):
    col = col or C['rice']
    b.sphere((c[0], c[1], c[2]), (r, h, r), col, sub=2, nz=.05, fq=26, flat=.0, var=.05, ao=.10, seed=seed)
    if grains:
        for x, z in scatter(c[0], c[2], r*.7, 9, .02):
            yy = c[1] + h*math.sqrt(max(0, 1-((x-c[0])**2+(z-c[2])**2)/r**2))
            b.sphere((x, yy-.002, z), (.011, .005, .008), (.99, .98, .95), sub=1, var=.02, ao=.04)

# ---------- 반찬 ----------
def side(b, x, z, kind):
    plate(b, (x, Y0, z), .052, C['porc'])
    y = Y0 + .0105
    if kind == 'kimchi':
        for px, pz in scatter(x, z, .026, 4, .022):
            b.sphere((px, y+.006, pz), (.021, .0075, .014), C['kim'], sub=1, nz=.30, fq=7, flat=.1, var=.14, seed=px*80)
            b.sphere((px+.004, y+.011, pz), (.012, .003, .008), C['kim2'], sub=1, var=.08)
    elif kind == 'kkakdugi':
        for k, (px, pz) in enumerate(scatter(x, z, .03, 11, .013)):
            b.box((px, y+.007+(k % 3)*.0075, pz), (.0125, .0125, .0125), (.84, .26, .13), yaw=rnd.random(), var=.12, seed=k)
    elif kind == 'namul':
        for k in range(15):
            a = rnd.random()*math.tau; ox, oz = x+rnd.uniform(-.02, .02), z+rnd.uniform(-.02, .02)
            L = rnd.uniform(.03, .042); dx, dz = math.cos(a)*L/2, math.sin(a)*L/2
            hh = y+.004+(k % 3)*.0035
            b.tube([(ox-dx, hh, oz-dz), (ox, hh+.003, oz), (ox+dx, hh, oz+dz)], .0017, (.93, .88, .62), segs=4, var=.05)
            b.sphere((ox-dx, hh, oz-dz), .0036, (.95, .83, .30), sub=1, var=.05, ao=0)
        for px, pz in scatter(x, z, .03, 6, .012):
            b.sphere((px, y+.012, pz), (.004, .001, .002), (.95, .92, .85), sub=0, var=0, ao=0)
    elif kind == 'danmuji':
        for k in range(6):
            a = k/6*math.tau; b.cyl((x+math.cos(a)*.018, y+.003+(k % 2)*.003, z+math.sin(a)*.018), .015, .015, .0042, (.97, .86, .13), segs=12, var=.05, ao=.05)
    elif kind == 'gyeran':
        for k in range(4):
            b.box((x-.027+k*.018, y+.0075, z), (.016, .015, .026), (.99, .83, .24), var=.06)
            b.box((x-.027+k*.018, y+.0153, z), (.011, .0012, .02), (.95, .55, .12), var=.05)
    elif kind == 'eomuk':
        for k, (px, pz) in enumerate(scatter(x, z, .026, 8, .012)):
            b.box((px, y+.004+(k % 2)*.003, pz), (.036, .005, .007), (.64, .36, .15), yaw=rnd.random()*3, var=.12, seed=k)
        for px, pz in scatter(x, z, .02, 3, .012): b.sphere((px, y+.011, pz), .0042, (.7, .12, .06), sub=1)
    elif kind == 'gim':
        for k in range(3):
            b.box((x, y+.003+k*.003, z+(k-1)*.004), (.04, .003, .03), (.06, .10, .06), yaw=.3*k, var=.1)
    elif kind == 'yeolmu':
        for k in range(8):
            a = rnd.random()*math.tau; L = rnd.uniform(.03, .05)
            b.tube([(x-math.cos(a)*L/2, y+.005+k*.0015, z-math.sin(a)*L/2), (x, y+.012+k*.0015, z), (x+math.cos(a)*L/2, y+.005+k*.0015, z+math.sin(a)*L/2)], .0042, (.40, .62, .22), segs=5, var=.12, seed=k)

def sides(b, kinds, z=.15, xs=None):
    xs = xs or [(-.2 + i*.4/max(1, len(kinds)-1)) if len(kinds) > 1 else 0 for i in range(len(kinds))]
    for k, x in zip(kinds, xs): b.use('side_'+k, x, z)

# ---------- 국물·건더기 ----------
def soup_bowl(b, c, r, h, part, broth, level, contents):
    """그릇(공용 부품) 위에 국물 면 + 건더기만 이 덩어리에 만든다"""
    b.use(part, c[0], c[2])
    rf = bowl_rf(r, h)
    y = Y0 + h*level; ri = rf(h*level)-.004
    b.lathe((c[0], y, c[2]), [(ri, 0), (ri*.5, .0012), (0, .0016)], broth, segs=16, nz=.0012, fq=14, var=.06, ao=0)
    if contents: contents(b, c[0], c[2], y+.0014, ri*.9)
    return y, ri

def leaf_pile(b, cx, cz, y, ri, n, col, size=(.02, .002, .008), spread=.8, tall=.003):
    for k, (x, z) in enumerate(scatter(cx, cz, ri*spread, n, size[0]*.6)):
        b.sphere((x, y+tall, z), size, col, sub=1, nz=.2, fq=7, var=.12, seed=k, ao=.05)
    return

def scallion(b, cx, cz, y, ri, n=10, spread=.8):
    for k, (x, z) in enumerate(scatter(cx, cz, ri*spread, n, .012)):
        b.cyl((x, y+.003, z), .0055, .0055, .0038, (.42, .72, .22) if k % 2 else (.80, .90, .60), segs=5, var=.08, ao=0)

def sesame(b, cx, cz, y, ri, n=10):
    for x, z in scatter(cx, cz, ri*.8, n, .01):
        b.sphere((x, y+.002, z), (.003, .0012, .0018), (.92, .88, .75), sub=0, var=0, ao=0)

def egg_half(b, c, r, col_w=None, col_y=None, yaw=0.):
    b.sphere(c, (r, r*.55, r*.78), col_w or C['eggw'], sub=1, flat=.05, var=.02, ao=.05)
    b.sphere((c[0], c[1]+r*.12, c[2]), (r*.58, r*.40, r*.45), col_y or (.99, .78, .15), sub=1, flat=.05, var=.03, ao=.04)

def spoon_set(b, x=.17, z=-.165):
    # 쇠 숟가락(오목한 머리 + 긴 자루) + 젓가락 한 쌍
    b.sphere((x+.052, Y0+.0035, z), (.021, .006, .0155), C['steel'], sub=1, flat=.0, top=.5, var=.03, ao=.1)
    b.tube([(x+.034, Y0+.005, z), (x-.05, Y0+.0055, z), (x-.12, Y0+.0065, z)], .0033, C['steel2'], segs=5, taper=lambda t: 1-.15*t, var=.02)
    b.sphere((x-.12, Y0+.0065, z), (.008, .0032, .0052), C['steel2'], sub=1, var=.02)
    for dz in (-.0165, -.0295):
        b.tube([(x+.06, Y0+.0034, z+dz), (x-.07, Y0+.0034, z+dz*1.02), (x-.13, Y0+.0034, z+dz*1.03)], .0028, (.88, .86, .80), segs=4, taper=lambda t: 1-.35*t)

def make_tray():
    b = B('tray')
    def rr(w, d, rad, n=5):
        pts = []
        for (cx, cz, a0) in [(w/2-rad, d/2-rad, 0), (-w/2+rad, d/2-rad, 90), (-w/2+rad, -d/2+rad, 180), (w/2-rad, -d/2+rad, 270)]:
            for k in range(n+1):
                a = math.radians(a0 + 90*k/n); pts.append((cx+rad*math.cos(a), cz+rad*math.sin(a)))
        return pts
    b.prism(rr(.62, .42, .04), 0, .019, C['tray'], var=.05, ao=.12)
    b.prism(rr(.585, .385, .03), .019, .0245, C['tray2'], var=.07, ao=.05, fq=60)
    # 미끄럼 방지 점
    for k in range(3):
        b.box((-.27+k*.27, .0, .185), (.07, .004, .012), (.30, .19, .12), var=.03, ao=0)
    b.bake(); return b
def make_cutlery():
    b = B('cutlery'); spoon_set(b); b.bake(); return b

# ================= 공용 부품 (여러 메뉴가 같이 씀 → 파일이 가벼움) =================
NEED = set(); PARTS = {}
def part(name):
    def deco(fn): PARTS[name] = fn; return fn
    return deco
@part('rice_bowl')
def _(b):
    bowl(b, (0, Y0, 0), .074, .062, C['porc'], C['porc2']); dome_rice(b, (0, Y0+.04, 0), .066, .042, seed=2)
@part('bowl_black')
def _(b): bowl(b, (0, Y0, 0), .092, .085, C['black'], C['black'], lip=(.16, .16, .17))
@part('bowl_stone')
def _(b): bowl(b, (0, Y0, 0), .092, .085, C['stone'], (.20, .11, .08), lip=C['stone2'])
for _k in ('kimchi', 'kkakdugi', 'namul', 'danmuji', 'gyeran', 'eomuk', 'gim', 'yeolmu'):
    PARTS['side_'+_k] = (lambda k: (lambda b: side(b, 0, 0, k)))(_k)

def lid_knob(b, c, r, col):
    b.lathe(c, [(0, 0), (r, 0), (r, .004), (r*.55, .012), (0, .013)], col, segs=16, var=.03)
@part('bowl_wide')
def _(b): bowl(b, (0, Y0, 0), .135, .09, C['porc'], C['porc2'], foot=.4)
@part('bowl_mid')
def _(b): bowl(b, (0, Y0, 0), .095, .07, C['porc'], C['porc2'])
@part('bowl_steel')
def _(b): bowl(b, (0, Y0, 0), .135, .085, (.80, .82, .84), (.86, .88, .90), foot=.36, lip=(.9, .92, .94))
@part('pot_alum')
def _(b):
    col = (.66, .67, .68); r = .115; h = .075
    b.lathe((0, Y0, 0), [(0, 0), (r*.9, 0), (r, h*.4), (r, h), (r-.004, h+.0012), (r-.009, h*.97), (r*.86, .006), (0, .006)], col, segs=24, var=.05)
    for sgn in (-1, 1):
        b.box((sgn*(r+.026), Y0+h*.82, 0), (.05, .006, .026), (.36, .36, .38), var=.04)
@part('lid_alum')
def _(b):
    lid_knob(b, (0, Y0+.0045, 0), .105, (.70, .71, .72)); b.sphere((0, Y0+.0185, 0), (.014, .008, .014), (.25, .25, .27), sub=1, var=.02)
@part('ttuk')
def _(b):
    r = .115; h = .1
    bowl(b, (0, Y0, 0), r, h, C['stone'], (.20, .11, .08), foot=.5, lip=C['stone2'], fat=1.0)
    for sgn in (-1, 1): b.box((sgn*(r+.016), Y0+h*.86, 0), (.04, .018, .03), C['stone'], var=.05)
@part('dolsot')
def _(b):
    r = .118; h = .088
    b.cyl((0, Y0+.008, 0), .13, .13, .016, C['wood'], segs=16, var=.1, fq=50)
    bowl(b, (0, Y0+.016, 0), r, h, (.14, .13, .13), (.10, .09, .09), foot=.5, lip=(.2, .19, .19), fat=1.0)
@part('plate_big')
def _(b): plate(b, (0, Y0, 0), .165)
@part('plate_mid')
def _(b): plate(b, (0, Y0, 0), .1)
@part('dip_dish')
def _(b): bowl(b, (0, Y0, 0), .034, .02, C['porc'], C['porc2'], foot=.5)
@part('cup_soup')
def _(b): bowl(b, (0, Y0, 0), .042, .05, C['steel'], (.8, .82, .84), foot=.7, fat=.9)

# ================= 메뉴 =================
DISHES = {}
def dish(key, **extra):
    def deco(fn):
        DISHES[key] = (fn, extra); return fn
    return deco

def stew_set(b, x, broth, level, contents, part='bowl_black', sd=('kimchi', 'namul', 'danmuji')):
    # 공깃밥(왼쪽) + 국그릇(오른쪽) + 반찬 셋
    b.use('rice_bowl', -.145, -.03)
    soup_bowl(b, (x, 0, -.02), .092, .085, part, broth, level, contents)
    sides(b, list(sd), z=.152)

@dish('miyeok', sx=.13, sz=-.02)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k in range(14):
            a = rnd.random()*math.tau; r0 = rnd.uniform(0, ri*.75); L = rnd.uniform(.02, .04)
            x, z = cx+r0*math.cos(a), cz+r0*math.sin(a); d = rnd.random()*math.tau
            b.tube([(x-math.cos(d)*L, y+.0015, z-math.sin(d)*L), (x, y+.007, z), (x+math.cos(d)*L, y+.002, z+math.sin(d)*L)], .0035, (.10, .22, .08), segs=4, var=.15, seed=k)
        for x, z in scatter(cx, cz, ri*.6, 5, .02): b.sphere((x, y+.0035, z), (.014, .004, .009), (.52, .30, .20), sub=1, nz=.2, var=.12)
        scallion(b, cx, cz, y, ri, 5)
    stew_set(b, .13, (.62, .48, .24), .82, cont, sd=('kimchi', 'namul', 'danmuji'))

@dish('doenjang', sx=.13, sz=-.02)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.7, 5, .03)):
            b.box((x, y+.006, z), (.026, .022, .026), C['tofu'], yaw=rnd.random()*2, var=.04, seed=k)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.8, 6, .026)):
            b.cyl((x, y+.004, z), .014, .014, .005, (.55, .70, .30), segs=10, var=.12, ao=0)
            b.cyl((x, y+.0065, z), .0105, .0105, .002, (.92, .95, .72), segs=10, var=.05, ao=0)
        for x, z in scatter(cx, cz, ri*.8, 3, .03): b.sphere((x, y+.005, z), (.018, .003, .007), (.18, .50, .16), sub=1, var=.1)
        for x, z in scatter(cx, cz, ri*.8, 2, .03): b.sphere((x, y+.004, z), (.009, .004, .009), (.82, .13, .08), sub=1)
        scallion(b, cx, cz, y, ri, 5)
    stew_set(b, .13, (.50, .33, .16), .76, cont, part='bowl_stone', sd=('kimchi', 'gyeran', 'danmuji'))

@dish('kimchi', sx=.13, sz=-.02)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.7, 4, .036)):
            b.sphere((x, y+.006, z), (.028, .008, .02), (.88, .30, .15), sub=1, nz=.3, fq=6, flat=.1, var=.14, seed=k)
            b.sphere((x+.006, y+.012, z), (.017, .003, .01), (.96, .86, .52), sub=1, var=.05)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.8, 3, .035)):
            b.box((x, y+.006, z), (.032, .012, .022), C['tofu'], yaw=rnd.random()*3, var=.04, seed=k)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.8, 3, .035)):
            b.box((x, y+.005, z), (.028, .005, .018), (.95, .70, .62), yaw=rnd.random()*3, var=.06, seed=k)
            b.box((x+.002, y+.0085, z), (.026, .0025, .007), (.98, .93, .88), yaw=0, var=.05)
        scallion(b, cx, cz, y, ri, 6)
    stew_set(b, .13, (.74, .22, .08), .80, cont, part='bowl_stone', sd=('kkakdugi', 'namul', 'gyeran'))

@dish('yukgae', sx=.13, sz=-.02)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k in range(16):
            a = rnd.random()*math.tau; r0 = rnd.uniform(0, ri*.75); L = rnd.uniform(.025, .045); d = rnd.random()*math.tau
            x, z = cx+r0*math.cos(a), cz+r0*math.sin(a)
            b.tube([(x-math.cos(d)*L, y+.002, z-math.sin(d)*L), (x, y+.006, z), (x+math.cos(d)*L, y+.002, z+math.sin(d)*L)], .0032, (.46, .20, .10) if k % 3 else (.86, .30, .14), segs=4, var=.15, seed=k)
        for x, z in scatter(cx, cz, ri*.6, 4, .025):
            b.sphere((x, y+.004, z), (.018, .003, .01), (.98, .85, .30), sub=1, nz=.25, var=.1)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.75, 3, .03)):
            b.tube([(x-.03, y+.003, z), (x, y+.006, z+.004), (x+.03, y+.003, z)], .0055, (.40, .66, .22), segs=5, var=.1, seed=k)
        for x, z in scatter(cx, cz, ri*.8, 6, .02): b.sphere((x, y+.0016, z), (.012, .0008, .008), (.95, .35, .10), sub=1, var=.08, ao=0)
    stew_set(b, .13, (.64, .12, .05), .83, cont, sd=('kimchi', 'kkakdugi', 'namul'))

@dish('hwangtae', sx=.13, sz=-.02)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.7, 5, .03)):
            b.box((x, y+.0035, z), (.045, .005, .012), (.87, .78, .55), yaw=rnd.random()*3, var=.1, seed=k)
        for x, z in scatter(cx, cz, ri*.6, 3, .03): b.sphere((x, y+.004, z), (.02, .004, .012), (.99, .93, .70), sub=1, nz=.3, var=.05)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.75, 3, .03)): b.sphere((x, y+.004, z), (.015, .003, .008), (.95, .97, .90), sub=1, var=.04)
        scallion(b, cx, cz, y, ri, 7)
    stew_set(b, .13, (.93, .91, .82), .82, cont, sd=('kimchi', 'kkakdugi', 'gim'))



# ---------- 공통 재료 ----------
def noodles(b, cx, cz, y, rad, col, n=8, h=.02, seed=0):
    b.sphere((cx, y, cz), (rad, h, rad), col, sub=1, nz=.12, fq=8, flat=.0, var=.10, seed=seed)
    for k in range(n):
        a0 = rnd.random()*math.tau; rr = rad*rnd.uniform(.35, .85); pts = []
        for i in range(8):
            a = a0 + i*.5; r2 = rr*(1+.1*math.sin(i*2.1+k))
            pts.append((cx+r2*math.cos(a), y+h*math.sqrt(max(.05, 1-(r2/rad)**2))+.002, cz+r2*math.sin(a)))
        b.tube(pts, .0028, col, segs=4, var=.07, seed=k)

def cuke(b, x, y, z, n=4, r=.016):
    for k in range(n):
        b.cyl((x+k*.012, y+k*.0035, z+(k%2)*.006), r, r, .004, (.38, .62, .24), segs=10, var=.1, ao=0)
        b.cyl((x+k*.012, y+k*.0035+.0021, z+(k%2)*.006), r*.8, r*.8, .0012, (.78, .88, .62), segs=10, var=.06, ao=0)

def cont_noodle_bowl(b, cx, cz, y, ri, col, scal=True, topping=None):
    noodles(b, cx, cz, y-.004, ri*.66, col, n=9, h=.022, seed=3)
    if topping: topping(b, cx, cz, y, ri)
    if scal: scallion(b, cx, cz, y+.014, ri*.7, 6, spread=.8)

def egg_boiled_half(b, x, y, z): egg_half(b, (x, y, z), .021)

# ---------- 밥 ----------
@dish('dolsot', sx=0, sz=.03)
def _(b):
    b.use('dolsot', 0, .02)
    yb = Y0+.016+.07
    b.lathe((0, yb, .02), [(.09, 0), (.045, .004), (0, .006)], (.97, .95, .88), segs=16, nz=.001, var=.04, ao=0)
    for i, (col, nm) in enumerate([((.30, .62, .20), 'sp'), ((.96, .52, .12), 'ca'), ((.95, .88, .62), 'bs'), ((.36, .22, .12), 'sh'), ((.74, .86, .50), 'zu'), ((.50, .32, .18), 'go')]):
        a = i/6*math.tau; cx, cz = .06*math.cos(a), .02+.06*math.sin(a)
        for k in range(5 if nm in ('ca', 'bs', 'sp') else 2):
            x, z = cx+rnd.uniform(-.014, .014), cz+rnd.uniform(-.014, .014)
            if nm == 'sh': b.cyl((x, yb+.008, z), .014, .014, .005, col, segs=8, var=.1, ao=0)
            elif nm == 'zu': b.cyl((x, yb+.007, z), .012, .012, .004, col, segs=8, var=.1, ao=0)
            else:
                d = rnd.random()*3; L = .03
                b.tube([(x-math.cos(d)*L/2, yb+.01+k*.002, z-math.sin(d)*L/2), (x, yb+.014+k*.002, z), (x+math.cos(d)*L/2, yb+.01+k*.002, z+math.sin(d)*L/2)], .0025, col, segs=4, var=.1, seed=k)
    b.lathe((0, yb+.004, .02), [(.032, 0), (.02, .001), (0, .0015)], (.99, .98, .95), segs=14, var=.02, ao=0)
    b.sphere((0, yb+.011, .02), (.014, .008, .014), (.99, .72, .08), sub=1, var=.03, ao=0)
    b.sphere((.028, yb+.014, .035), (.014, .008, .012), (.78, .12, .06), sub=1, var=.06, ao=0)
    sesame(b, 0, .02, yb+.012, .06, 8)
    b.use('cup_soup', -.235, .02) if False else None
    sides(b, ['kimchi', 'namul', 'gim'], z=.162, xs=[-.21, .0, .21])

@dish('bori', sx=.12, sz=-.02)
def _(b):
    b.use('bowl_mid', -.14, -.03)
    b.sphere((-.14, Y0+.045, -.03), (.082, .032, .082), (.86, .80, .66), sub=2, nz=.08, fq=24, flat=.0, var=.14, ao=.08, seed=5)
    for x, z in scatter(-.14, -.03, .06, 10, .018):
        b.sphere((x, Y0+.07, z), (.006, .003, .004), (.6, .5, .38), sub=0, var=.1, ao=0)
    def cont(b, cx, cz, y, ri):
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.7, 4, .034)): b.box((x, y+.006, z), (.026, .02, .026), C['tofu'], yaw=rnd.random()*2, var=.04, seed=k)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.8, 4, .03)):
            b.cyl((x, y+.004, z), .013, .013, .005, (.55, .70, .30), segs=8, var=.1, ao=0)
        scallion(b, cx, cz, y, ri, 4)
    soup_bowl(b, (.13, 0, -.02), .092, .085, 'bowl_stone', (.46, .30, .15), .74, cont)
    b.use('dip_dish', -.04, .0)
    b.lathe((-.04, Y0+.0125, .0), [(.028, 0), (.014, .002), (0, .0035)], (.72, .10, .05), segs=12, var=.05, ao=0)
    sides(b, ['yeolmu', 'namul'], z=.152, xs=[-.2, .0])
    b.use('side_gim', .2, .152)

@dish('jeyuk', sx=0, sz=.03)
def _(b):
    b.use('bowl_wide', -.03, .0)
    y = Y0+.09*.65
    b.sphere((-.03, y, .0), (.108, .042, .108), (.97, .96, .92), sub=2, nz=.04, fq=20, flat=.0, var=.04, seed=2)
    for k, (x, z) in enumerate(scatter(-.03, .0, .07, 8, .035)):
        b.sphere((x, y+.036, z), (.036, .007, .024), (.74, .30, .12), sub=1, nz=.2, fq=7, var=.14, seed=k)
        b.sphere((x, y+.040, z), (.026, .003, .016), (.88, .50, .22), sub=1, var=.10, ao=0)
    for k, (x, z) in enumerate(scatter(-.03, .0, .07, 5, .03)): b.sphere((x, y+.043, z), (.022, .003, .008), (.95, .86, .68), sub=1, var=.1)
    for k, (x, z) in enumerate(scatter(-.03, .0, .08, 5, .03)): b.sphere((x, y+.044, z), (.02, .002, .005), (.82, .12, .06), sub=1, var=.1)
    scallion(b, -.03, .0, y+.045, .09, 9); sesame(b, -.03, .0, y+.047, .09, 12)
    b.lathe((-.03+.045, y+.03, .015), [(.026, .006), (.016, .009), (0, .01)], (.99, .98, .95), segs=12, var=.02, ao=0)
    b.sphere((-.03+.045, y+.047, .015), (.011, .006, .011), (.99, .74, .1), sub=1, var=.03, ao=0)
    b.use('cup_soup', .22, -.04)
    b.lathe((.22, Y0+.04, -.04), [(.039, 0), (.02, .0012), (0, .002)], (.78, .60, .30), segs=12, var=.04, ao=0)
    sides(b, ['kimchi', 'danmuji'], z=.162, xs=[.12, .24]) if False else None
    b.use('side_kimchi', -.23, .16); b.use('side_danmuji', .1, .17); b.use('side_kkakdugi', .23, .1)

@dish('omu', sx=-.02, sz=.02)
def _(b):
    b.use('plate_big', -.03, .0)
    y = Y0+.0105
    b.sphere((-.03, y+.004, .0), (.115, .05, .08), (.99, .80, .22), sub=2, nz=.03, fq=14, flat=.0, var=.03, ao=.05)
    b.sphere((-.03, y+.004, .0), (.118, .008, .084), (.95, .70, .16), sub=1, flat=.0, top=.2, var=.04, ao=0)
    kc = (.84, .10, .05)
    for i in range(3):
        x0 = -.075 + i*.044
        b.tube([(x0, y+.046-.0005, -.032), (x0+.012, y+.047, -.012), (x0-.012, y+.047, .008), (x0+.012, y+.046, .028)], .0034, kc, segs=4, var=.04, ao=0)
    b.tube([(-.1, y+.043, .035), (-.03, y+.047, .042), (.03, y+.043, .035)], .0034, kc, segs=4, var=.04, ao=0)
    for x, z in scatter(-.03, .0, .06, 6, .02): b.sphere((x, y+.045, z), (.004, .0012, .003), (.30, .55, .20), sub=0, var=.05, ao=0)
    for k in range(3):
        a = .4+k*.9
        b.sphere((.07+.012*k, y+.012, -.085+.03*k), (.018, .006, .012), (.58, .76, .32), sub=1, nz=.2, var=.1, seed=k)
    b.use('side_danmuji', .24, .12); b.use('side_kimchi', .21, -.11)

@dish('donkatsu', sx=.06, sz=.0)
def _(b):
    b.use('plate_big', .06, .0); b.use('rice_bowl', -.215, -.03)
    y = Y0+.0105
    for k in range(5):
        x = -.035 + k*.0345
        b.box((x, y+.015, -.005), (.0285, .024, .095), (.80, .52, .20), yaw=.07*(k-2), var=.09, seed=k)
        b.box((x-.0145, y+.015, -.005), (.0012, .021, .088), (.96, .88, .72), yaw=.07*(k-2), var=.03, ao=0)
        b.box((x, y+.0275, -.005), (.021, .002, .08), (.62, .35, .14), yaw=.07*(k-2), var=.14, ao=0)
        b.sphere((x, y+.0255, -.005), (.016, .003, .045), (.34, .14, .07), sub=1, var=.12, ao=0) if k % 2 == 0 else None
    for k in range(6):
        b.sphere((.09+rnd.uniform(-.02, .02), y+.012+k*.004, .075+rnd.uniform(-.025, .02)), (.026, .01, .014), (.86, .94, .62), sub=1, nz=.3, fq=8, var=.1, seed=k)
    b.sphere((.17, y+.012, -.05), (.028, .022, .028), (.97, .90, .72), sub=1, nz=.06, var=.07)
    for x, z in scatter(.15, .075, .025, 5, .01): b.sphere((x, y+.006, z), .0065, (.99, .82, .18), sub=0, var=.05)
    b.use('side_kimchi', -.22, .16); b.use('side_kkakdugi', -.06, .17)

# ---------- 면 ----------
def ramyeon_dish(b, egg=False, cheese=False):
    b.use('pot_alum', -.1, .02); b.use('lid_alum', .185, -.07)
    y = Y0+.062
    b.lathe((-.1, y, .02), [(.098, 0), (.05, .0014), (0, .002)], (.90, .40, .12), segs=16, nz=.001, var=.08, ao=0)
    noodles(b, -.1, .02, y-.002, .075, (.97, .82, .38), n=10, h=.022, seed=1)
    for x, z in scatter(-.1, .02, .08, 8, .02): b.sphere((x, y+.0012, z), (.012, .0007, .008), (.82, .12, .05), sub=0, var=.05, ao=0)
    scallion(b, -.1, .02, y+.016, .06, 8)
    if egg:
        b.sphere((-.09, y+.016, .01), (.03, .007, .026), (.99, .98, .95), sub=1, nz=.06, var=.02, ao=0)
        b.sphere((-.09, y+.022, .01), (.015, .012, .015), (.99, .70, .06), sub=1, var=.03, ao=0)
    if cheese:
        b.box((-.105, y+.018, .035), (.055, .003, .05), (.98, .80, .22), yaw=.3, var=.04, ao=0)
        b.box((-.075, y+.014, .0), (.055, .003, .05), (.98, .80, .22), yaw=-.4, var=.04, ao=0)
    b.use('side_kimchi', .1, .152); b.use('side_danmuji', .24, .12)
@dish('ramyeon', sx=-.1, sz=.02)
def _(b): ramyeon_dish(b)
@dish('ramyeon_egg', sx=-.1, sz=.02)
def _(b): ramyeon_dish(b, egg=True)
@dish('ramyeon_cheese', sx=-.1, sz=.02)
def _(b): ramyeon_dish(b, cheese=True)
@dish('ramyeon_both', sx=-.1, sz=.02)
def _(b): ramyeon_dish(b, egg=True, cheese=True)

@dish('tteokmandu', sx=0, sz=.0)
def _(b):
    def cont(b, cx, cz, y, ri):
        noodles(b, cx, cz, y-.003, ri*.62, (.97, .82, .40), n=7, h=.02, seed=2)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.55, 6, .028)):
            b.sphere((x, y+.016, z), (.022, .005, .012), (.97, .95, .90), sub=1, var=.04, yaw=0) if False else b.sphere((x, y+.016, z), (.022, .005, .012), (.97, .95, .90), sub=1, var=.04)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.6, 3, .05)):
            b.sphere((x, y+.02, z), (.03, .012, .02), (.96, .93, .84), sub=1, flat=.2, var=.04)
            b.tube([(x-.026, y+.018, z), (x, y+.036, z), (x+.026, y+.018, z)], .0022, (.88, .84, .72), segs=4, var=.04, ao=0)
        egg_boiled_half(b, cx+.05, y+.012, cz-.06)
        scallion(b, cx, cz, y+.02, ri*.7, 6)
    soup_bowl(b, (0, 0, .0), .135, .09, 'bowl_wide', (.88, .42, .20), .78, cont)
    sides(b, ['kimchi', 'danmuji'], z=.16, xs=[-.24, .24]) if False else None
    b.use('side_kimchi', -.235, .13); b.use('side_danmuji', .235, .13)

@dish('kalguksu', sx=0, sz=.0)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k in range(18):
            a = rnd.random()*math.tau; r0 = rnd.uniform(0, ri*.6)
            b.box((cx+r0*math.cos(a), y+.004+(k % 3)*.0025, cz+r0*math.sin(a)), (.062, .0025, .0075), (.94, .88, .70), yaw=rnd.random()*3.1, var=.05, ao=0)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.55, 4, .04)):
            b.sphere((x, y+.012, z), (.025, .008, .019), (.46, .42, .40), sub=1, nz=.1, var=.1, flat=.2, seed=k)
            b.sphere((x+.004, y+.016, z), (.014, .003, .011), (.99, .90, .76), sub=1, var=.03, ao=0)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.6, 5, .04)):
            b.cyl((x, y+.008, z), .011, .011, .004, (.50, .72, .28), segs=8, var=.1, ao=0)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.7, 3, .035)): b.box((x, y+.006, z), (.012, .01, .012), (.98, .93, .72), yaw=rnd.random(), var=.05)
        b.box((cx+.06, y+.012, cz-.03), (.036, .002, .03), (.06, .09, .06), yaw=.5, var=.08)
        scallion(b, cx, cz, y+.01, ri*.7, 8)
    soup_bowl(b, (0, 0, .0), .135, .09, 'bowl_wide', (.90, .83, .66), .8, cont)
    b.use('side_kimchi', -.235, .13); b.use('side_kkakdugi', .235, .13)

def naeng_dish(b, bibim):
    b.use('bowl_steel', 0, .0)
    y = Y0+.085*(.74 if not bibim else .5)
    if not bibim:
        b.lathe((0, y, 0), [(.12, 0), (.06, .0014), (0, .002)], (.86, .88, .80), segs=16, nz=.001, var=.06, ao=0)
        for x, z in scatter(0, 0, .1, 6, .02): b.box((x, y+.004, z), (.012, .008, .012), (.92, .96, .97), yaw=rnd.random(), var=.03, ao=0)
    nc = (.66, .60, .50) if not bibim else (.74, .36, .20)
    noodles(b, 0, 0, y-.004, .08, nc, n=9, h=.03, seed=4)
    if bibim:
        b.sphere((0, y+.03, 0), (.04, .014, .04), (.80, .13, .06), sub=1, nz=.15, var=.08)
        sesame(b, 0, 0, y+.036, .06, 14)
    cuke(b, -.05, y+.026, .03, 4); cuke(b, .02, y+.026, -.06, 4)
    for k in range(3): b.box((.045+k*.011, y+.024+k*.003, .04), (.03, .004, .022), (.94, .90, .70), yaw=.3*k, var=.05)
    for k in range(3): b.box((-.07+k*.011, y+.024+k*.003, -.03), (.024, .004, .024), (.92, .52, .58), yaw=.5*k, var=.08)
    for k in range(3): b.box((.02+k*.012, y+.026+k*.003, .0), (.04, .004, .022), (.45, .25, .18), yaw=.4*k, var=.12)
    egg_half(b, (-.01, y+.03, .05), .022)
    b.use('dip_dish', .235, .13); b.lathe((.235, Y0+.0125, .13), [(.028, 0), (.014, .002), (0, .0035)], (.95, .80, .20), segs=12, var=.05, ao=0)
    b.use('side_danmuji', -.235, .13)
@dish('naengmyeon', cold=1)
def _(b): naeng_dish(b, False)
@dish('naengmyeon_bibim', cold=1)
def _(b): naeng_dish(b, True)

@dish('kongguksu', cold=1)
def _(b):
    def cont(b, cx, cz, y, ri):
        noodles(b, cx, cz, y-.005, ri*.6, (.97, .95, .88), n=8, h=.018, seed=6)
        for k in range(9):
            a = k/9*math.tau; b.tube([(cx+.015*math.cos(a), y+.012, cz+.015*math.sin(a)), (cx+.035*math.cos(a+.3), y+.02, cz+.035*math.sin(a+.3)), (cx+.05*math.cos(a+.7), y+.012, cz+.05*math.sin(a+.7))], .0018, (.40, .66, .26), segs=4, var=.1, ao=0)
        for k in range(2):
            a = k*3.0; b.sphere((cx+.05*math.cos(a), y+.02, cz+.05*math.sin(a)), (.022, .009, .014), (.88, .22, .12), sub=1, var=.07)
        for x, z in scatter(cx, cz, ri*.6, 8, .012): b.sphere((x, y+.022, z), (.003, .0012, .002), (.07, .06, .06), sub=0, var=0, ao=0)
        for x, z in scatter(cx, cz, ri*.8, 4, .03): b.box((x, y+.006, z), (.02, .02, .02), (.88, .95, .96), yaw=rnd.random(), var=.03, ao=0)
    soup_bowl(b, (0, 0, .0), .135, .09, 'bowl_wide', (.96, .95, .89), .82, cont)
    b.use('side_kimchi', -.235, .13); b.use('side_kkakdugi', .235, .13)

# ---------- 분식·곁들이 ----------
def polar_top(b, c, r, h, colfn, segs=20):
    rings = [(r*.96, h), (r*.75, h), (r*.5, h), (r*.25, h), (0, h)]
    b.lathe(c, rings, lambda gp, ny: colfn(math.hypot(gp[0]-c[0], gp[2]-c[2])/r, math.atan2(gp[2]-c[2], gp[0]-c[0])), segs=segs, var=.04, ao=0)

@dish('gimbap', cold=1)
def _(b):
    b.use('plate_big', -.02, .0)
    y = Y0+.0105
    fill = [(.99, .83, .24), (.96, .50, .12), (.90, .52, .55), (.30, .60, .22), (.97, .86, .13)]
    k = 0
    for row, (n, zz) in enumerate([(5, -.03), (4, .045)]):
        for i in range(n):
            x = -.02 + (i-(n-1)/2)*.062; z = zz + .0; c = (x, y+.014, z)
            b.cyl(c, .0295, .0295, .026, C['nori'], segs=16, caps=False, var=.06, ao=.05)
            off = k*1.3
            def cf(rr, ang, off=off):
                if rr > .86: return (.06, .09, .06)
                if rr > .52: return (.97, .96, .92)
                if rr < .06: return (.97, .96, .92)
                return fill[int(((ang+off) % math.tau)/math.tau*5)]
            polar_top(b, (x, y+.014+.013, z), .028, 0, cf)
            k += 1
    sesame(b, -.02, .0, y+.03, .05, 0)
    b.use('cup_soup', .22, .1); b.lathe((.22, Y0+.04, .1), [(.039, 0), (.02, .0012), (0, .002)], (.82, .66, .36), segs=12, var=.04, ao=0)
    b.use('side_danmuji', .22, -.1); b.use('side_kimchi', -.22, .15)

@dish('tteokbokki', sx=0, sz=.0)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.8, 14, .03)):
            b.cyl((x, y+.009, z), .0115, .0115, .052, (.92, .34, .20), segs=7, axis='x', yaw=rnd.random()*3.1, var=.12, ao=.05, seed=k)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.7, 3, .05)):
            yaw = rnd.random()*6
            pts = [(x+.022*math.cos(yaw+a), z+.022*math.sin(yaw+a)) for a in (0, 2.1, 4.2)]
            b.prism(pts, y+.003, y+.011, (.90, .74, .44), var=.08)
        egg_boiled_half(b, cx-.02, y+.01, cz+.05)
        scallion(b, cx, cz, y+.01, ri*.8, 8); sesame(b, cx, cz, y+.02, ri*.8, 10)
    soup_bowl(b, (0, 0, .0), .135, .09, 'bowl_wide', (.80, .14, .06), .62, cont)
    b.use('cup_soup', .235, -.1); b.lathe((.235, Y0+.04, -.1), [(.039, 0), (.02, .0012), (0, .002)], (.62, .42, .22), segs=12, var=.05, ao=0)
    b.use('side_danmuji', .235, .12); b.use('side_kimchi', -.235, .13)

@dish('mandu', sx=-.02, sz=.0)
def _(b):
    b.use('plate_big', -.03, .0)
    y = Y0+.0105
    for k, (x, z) in enumerate([(-.1, -.05), (-.04, -.07), (.02, -.05), (-.115, .015), (-.06, .0), (0, .02), (-.1, .075), (-.04, .06), (.02, .08)][:8]):
        yaw = rnd.random()*3.1
        b.sphere((x, y+.012, z), (.04, .019, .026), (.93, .68, .26), sub=1, nz=.06, fq=10, flat=.15, var=.08, seed=k)
        b.sphere((x, y+.016, z), (.036, .008, .022), (.97, .78, .38), sub=1, flat=.0, var=.06, ao=0)
        b.tube([(x-.034, y+.018, z), (x-.01, y+.03, z-.002), (x+.01, y+.03, z+.002), (x+.034, y+.018, z)], .0032, (.82, .54, .18), segs=4, var=.1)
    b.use('dip_dish', .175, .0); b.lathe((.175, Y0+.0125, 0), [(.028, 0), (.014, .002), (0, .0035)], (.20, .10, .06), segs=12, var=.04, ao=0)
    for x, z in scatter(.175, 0, .02, 5, .008): b.sphere((x, Y0+.0132, z), (.003, .0012, .002), (.85, .15, .05), sub=0, var=0, ao=0)
    b.use('side_kimchi', .23, .15); b.use('side_danmuji', -.23, .15)

@dish('gamjajeon', sx=-.02, sz=.0)
def _(b):
    b.use('plate_big', -.03, .0)
    y = Y0+.0105
    b.lathe((-.03, y, 0), [(.128, 0), (.13, .006), (.126, .013), (.1, .0155), (0, .0155)], lambda gp, ny: (.93, .74, .30) if math.hypot(gp[0]+.03, gp[2]) < .118 else (.74, .46, .14), segs=22, nz=.0018, fq=55, var=.22, ao=.06)
    for k in range(3):
        b.box((-.03, y+.0158, 0), (.27, .0006, .0035), (.96, .95, .90), yaw=k*math.pi/3, var=0, ao=0)
    for x, z in scatter(-.03, 0, .09, 14, .02): b.sphere((x, y+.0165, z), (.012, .0012, .006), (.64, .36, .10), sub=0, var=.2, ao=0)
    b.use('dip_dish', .195, -.03); b.lathe((.195, Y0+.0125, -.03), [(.028, 0), (.014, .002), (0, .0035)], (.30, .15, .07), segs=12, var=.04, ao=0)
    scallion(b, .195, -.03, Y0+.014, .02, 3); b.sphere((.195, Y0+.016, -.025), (.008, .002, .004), (.85, .13, .06), sub=0, ao=0)
    b.use('side_kimchi', .22, .14); b.use('side_danmuji', .19, .0) if False else None

# ---------- 계절 ----------
@dish('tteokguk', sx=0, sz=.0)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.75, 12, .028)):
            b.cyl((x, y+.0035, z), .0165, .0165, .0058, (.98, .97, .93), segs=9, var=.03, yaw=0, ao=0) if False else b.sphere((x, y+.0045, z), (.019, .0045, .012), (.98, .97, .93), sub=1, var=.03, ao=0)
        for k in range(7):
            a = rnd.random()*math.tau; r0 = rnd.uniform(0, ri*.4)
            b.box((cx+r0*math.cos(a), y+.011, cz+r0*math.sin(a)), (.03, .0012, .004), (.99, .82, .22) if k % 2 else (.99, .98, .94), yaw=rnd.random()*3.1, var=.04, ao=0)
        for k in range(5):
            a = rnd.random()*math.tau; r0 = rnd.uniform(0, ri*.45)
            b.box((cx+r0*math.cos(a), y+.0125, cz+r0*math.sin(a)), (.018, .0012, .004), (.05, .08, .05), yaw=rnd.random()*3.1, var=.1, ao=0)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.5, 3, .035)):
            b.sphere((x, y+.012, z), (.026, .006, .014), (.46, .30, .20), sub=1, var=.1)
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.55, 2, .06)):
            b.sphere((x, y+.012, z), (.03, .012, .018), (.96, .93, .84), sub=1, flat=.2, var=.04)
        scallion(b, cx, cz, y+.008, ri*.7, 7)
    soup_bowl(b, (0, 0, 0), .135, .09, 'bowl_wide', (.93, .92, .86), .8, cont)
    b.use('side_kimchi', -.235, .13); b.use('side_kkakdugi', .235, .13)

@dish('patjuk', sx=0, sz=.0)
def _(b):
    def cont(b, cx, cz, y, ri):
        for k, (x, z) in enumerate(scatter(cx, cz, ri*.75, 14, .026)):
            b.sphere((x, y+.006, z), (.0105, .0092, .0105), (.99, .96, .90), sub=1, var=.03, ao=0)
        for x, z in scatter(cx, cz, ri*.8, 6, .02): b.sphere((x, y+.0014, z), (.003, .0008, .002), (.20, .05, .04), sub=0, var=0, ao=0)
    soup_bowl(b, (0, 0, 0), .135, .09, 'bowl_wide', (.52, .20, .15), .76, cont)
    b.use('side_kkakdugi', -.235, .13); b.use('side_kimchi', .235, .13)

@dish('samgye', sx=0, sz=.0)
def _(b):
    b.use('ttuk', 0, .0)
    y = Y0+.1*.8
    b.lathe((0, y, 0), [(.098, 0), (.05, .0014), (0, .002)], (.94, .90, .76), segs=16, nz=.0008, var=.05, ao=0)
    b.sphere((0, y+.004, .0), (.07, .035, .045), (.96, .86, .66), sub=2, nz=.05, fq=12, flat=.2, var=.06, seed=4)
    for sgn in (-1, 1):
        b.sphere((sgn*.065, y+.012, .03), (.022, .014, .014), (.94, .82, .60), sub=1, var=.06)
        b.tube([(sgn*.05, y+.016, -.03), (sgn*.062, y+.01, -.05), (sgn*.07, y+.005, -.065)], .0075, (.92, .78, .56), segs=5, var=.05)
    for k, (x, z) in enumerate(scatter(0, 0, .07, 3, .05)): b.sphere((x, y+.012, z), (.012, .006, .008), (.58, .12, .08), sub=1, var=.1)
    b.tube([(-.02, y+.03, .0), (.0, y+.036, .01), (.02, y+.03, .03), (.04, y+.028, .036)], .0065, (.80, .64, .42), segs=5, var=.1)
    for k in range(4): b.sphere((.04+k*.008, y+.03, -.02+k*.012), (.008, .005, .006), (.95, .90, .75), sub=1, var=.05)
    scallion(b, 0, 0, y+.03, .07, 7)
    b.use('dip_dish', .235, -.02); b.lathe((.235, Y0+.0125, -.02), [(.028, 0), (.014, .002), (0, .0035)], (.97, .96, .93), segs=12, var=.06, ao=0)
    b.use('side_kimchi', -.235, .13); b.use('side_kkakdugi', .235, .13)


# ================= 스낵바·음료 사진 (--items) → next/assets/snack_items.webp =================
# 투명 배경 24칸(6열×4줄, 192px). 정점 색 알파로 유리·비닐을 반투명하게. 게임: ui.js `NXI`가 칸을 잘라 마시기·먹기 그림과 메뉴 아이콘으로 씀.
ITEM_ORDER = ['sikhye', 'banana', 'coffee', 'berry', 'ion', 'misu', 'greentea', 'ssang', 'daechu', 'yuja', 'sujeong', 'soda',
              'beer', 'makgeolli', 'potato', 'goguma', 'hotbar', 'ttbk', 'squid', 'egg', 'monaka', 'jjujju', 'bingsu', 'ramen']
ITEMS_B = {}
def item(k):
    def deco(fn): ITEMS_B[k] = fn; return fn
    return deco
GL = dict(alpha=.30, var=.02, ao=.04)
def straw(b, x, z, h, col=(.86, .12, .10), lean=.02):
    b.tube([(x, 0.004, z), (x+lean*.5, h*.5, z), (x+lean, h+.03, z)], .0035, col, segs=5, var=.03)
def glass_cup(b, r, h, liq, level, ice=0, grains=False, rim=1.12):
    # 유리컵: 반투명 겉 + 불투명 음료 + 얼음
    b.lathe((0, 0, 0), [(0, 0), (r*.8, 0), (r, .004), (r*rim, h), (r*rim-.002, h), (r-.002, .006), (0, .0045)], (.85, .93, .96), segs=20, **GL)
    ly = h*level
    b.lathe((0, 0, 0), [(r-.002, ly), (r*.5, ly+.001), (0, ly+.0015)], liq, segs=18, var=.03, ao=0)
    b.lathe((0, 0, 0), [(0, .006), (r*.8-.002, .006), (r-.003, .01), (r*(1+(rim-1)*ly/h)-.003, ly)], liq, segs=18, var=.04, ao=.05)
    for i in range(ice):
        a = i*2.4; b.box((math.cos(a)*r*.4, ly-.004-(i % 2)*.006, math.sin(a)*r*.4), (r*.55, r*.5, r*.5), (.92, .97, 1.0), yaw=a, alpha=.55, var=.02, ao=0)
    if grains:
        for x, z in scatter(0, 0, r*.7, 16, .008): b.sphere((x, ly*rnd.uniform(.35, .95), z), (.0035, .0018, .0025), (.98, .96, .90), sub=0, var=0, ao=0)
@item('sikhye')
def _(b): glass_cup(b, .036, .105, (.93, .90, .76), .82, ice=3, grains=True); straw(b, .01, .0, .12)
@item('misu')
def _(b): glass_cup(b, .036, .11, (.84, .70, .46), .85, ice=4); straw(b, -.01, .01, .13, (.95, .95, .92))
def jar(b, liq, lab, cap=(.97, .97, .95)):
    pr = [(0, 0), (.03, 0), (.042, .018), (.046, .055), (.04, .085), (.03, .098), (.027, .104), (.027, .108)]
    b.lathe((0, 0, 0), pr, liq, segs=22, var=.03, ao=.08)
    b.lathe((0, 0, 0), [(.027, .108), (.0, .108)], cap, segs=16, var=.02, ao=0)
    b.lathe((0, 0, 0), [(.0448, .035), (.0462, .05), (.0462, .07), (.0448, .075)], lab, segs=22, var=.02, ao=0)
@item('banana')
def _(b): jar(b, (.99, .88, .42), (.98, .96, .90)); b.sphere((0, .112, 0), (.012, .006, .012), (.85, .85, .85), sub=0); straw(b, .005, 0, .10, (.95, .8, .1))
@item('berry')
def _(b): jar(b, (.98, .70, .78), (.99, .96, .95)); straw(b, .005, 0, .10, (.9, .3, .4))
def pet_bottle(b, liq, lab, cap, h=.2, r=.032):
    pr = [(0, 0), (r*.8, 0), (r, .01), (r, h*.62), (r*.9, h*.72), (r*.45, h*.88), (r*.36, h*.92), (r*.36, h)]
    b.lathe((0, 0, 0), pr, liq, segs=20, var=.03, ao=.08, alpha=.9)
    b.lathe((0, 0, 0), [(r*1.01, h*.25), (r*1.015, h*.5), (r*1.01, h*.5), (r*1.0, h*.25)][::1], lab, segs=20, var=.02, ao=0)
    b.cyl((0, h+.008, 0), r*.4, r*.4, .016, cap, segs=12, var=.02)
@item('coffee')
def _(b): pet_bottle(b, (.52, .34, .22), (.96, .92, .82), (.4, .2, .1), h=.17)
@item('ion')
def _(b): pet_bottle(b, (.78, .90, .97), (.2, .5, .85), (.2, .5, .85), h=.2)
def tea_cup(b, liq, extra=None, cup=(.95, .94, .90), r=.04):
    b.lathe((0, 0, 0), [(0, 0), (r*.5, 0), (r*.55, .006), (r, .05), (r*1.05, .06), (r*1.03, .062), (r*.95, .05), (r*.5, .014), (0, .012)], cup, segs=20, var=.03, ao=.08)
    b.lathe((0, 0, 0), [(r*.96, .05), (r*.5, .0505), (0, .051)], liq, segs=18, nz=.0006, var=.04, ao=0)
    b.lathe((-0, -0.0, 0), [(r*1.9, -.0), (r*1.9, .004), (r*.7, .006)][::-1], (.93, .92, .88), segs=22, var=.02) if False else None
    b.lathe((0, 0, 0), [(0, -.001), (r*1.7, -.001), (r*1.75, .004), (r*.6, .004)], (.92, .91, .86), segs=22, var=.02, ao=.04)
    if extra: extra(b, r)
@item('greentea')
def _(b): tea_cup(b, (.55, .68, .28)); b.sphere((.01, .052, .008), (.012, .002, .006), (.30, .50, .18), sub=0)
@item('ssang')
def _(b): tea_cup(b, (.36, .20, .10), lambda b, r: (b.sphere((0, .054, 0), .0125, (.99, .78, .15), sub=1, var=.03, ao=0), [b.sphere((x, .052, z), (.004, .002, .002), (.95, .9, .75), sub=0) for x, z in scatter(0, 0, .025, 6, .008)]))
@item('daechu')
def _(b): tea_cup(b, (.46, .16, .10), lambda b, r: ([b.sphere((x, .052, z), (.008, .003, .005), (.62, .13, .09), sub=1, var=.1) for x, z in scatter(0, 0, .02, 3, .014)], [b.sphere((x, .052, z), (.004, .002, .002), (.95, .9, .75), sub=0) for x, z in scatter(0, 0, .025, 5, .008)]))
@item('yuja')
def _(b): tea_cup(b, (.98, .78, .22), lambda b, r: [b.tube([(x-.008, .052, z), (x, .054, z+.004), (x+.008, .052, z)], .0018, (.98, .62, .12), segs=4, ao=0) for x, z in scatter(0, 0, .022, 7, .008)])
@item('sujeong')
def _(b):
    tea_cup(b, (.52, .27, .14), cup=(.72, .74, .76), r=.042)
    b.tube([(-.02, .055, -.01), (.0, .062, .0), (.025, .05, .02)], .0045, (.48, .26, .14), segs=5, var=.1)
    for x, z in scatter(0, 0, .022, 4, .01): b.sphere((x, .053, z), (.004, .002, .002), (.95, .9, .75), sub=0, ao=0)
@item('soda')
def _(b):
    b.cyl((0, .0615, 0), .033, .033, .123, (.80, .10, .08), segs=18, var=.03); b.cyl((0, .1255, 0), .028, .031, .005, (.85, .86, .88), segs=18)
    b.cyl((0, .1275, 0), .028, .028, .0015, (.72, .73, .75), segs=18, var=.02); b.cyl((0, .06, 0), .0335, .0335, .04, (.98, .96, .92), segs=18, var=.02, ao=0)
@item('beer')
def _(b):
    b.cyl((0, .0615, 0), .033, .033, .123, (.95, .76, .18), segs=18, var=.03); b.cyl((0, .1255, 0), .028, .031, .005, (.85, .86, .88), segs=18)
    b.cyl((0, .1275, 0), .028, .028, .0015, (.72, .73, .75), segs=18, var=.02); b.cyl((0, .055, 0), .0335, .0335, .03, (.75, .1, .08), segs=18, var=.02, ao=0)
@item('makgeolli')
def _(b):
    pet_bottle(b, (.30, .52, .38), (.98, .97, .93), (.97, .97, .95), h=.2, r=.034)
    bowl(b, (.085, 0, .0), .05, .04, (.82, .80, .74), (.96, .95, .90), foot=.5)
    b.lathe((.085, 0, 0), [(.046, .03), (.02, .0305), (0, .031)], (.96, .95, .88), segs=16, var=.03, ao=0)
@item('potato')
def _(b):
    b.sphere((0, .035, 0), (.062, .035, .04), (.74, .55, .32), sub=2, nz=.08, fq=9, flat=.1, var=.12, seed=2)
    b.sphere((0, .056, 0), (.05, .012, .026), (.99, .90, .55), sub=1, flat=.0, var=.04, ao=0)
    b.box((0, .066, 0), (.02, .012, .014), (.99, .86, .30), var=.03, ao=0)
    b.box((.01, .006, .0), (.15, .002, .1), (.78, .78, .8), var=.05)
@item('goguma')
def _(b):
    b.sphere((0, .03, 0), (.08, .027, .03), (.45, .20, .24), sub=2, nz=.08, fq=9, flat=.1, var=.1, seed=3)
    b.sphere((0, .045, 0), (.062, .008, .018), (.98, .62, .22), sub=1, var=.05, ao=0)
    b.tube([(.075, .03, 0), (.095, .034, .005)], .004, (.45, .20, .24), segs=5)
@item('hotbar')
def _(b):
    b.tube([(0, .0, 0), (0, .2, 0)], .0028, (.82, .68, .45), segs=5)
    b.cyl((0, .115, 0), .018, .018, .11, (.82, .46, .24), segs=14, var=.08)
    b.sphere((0, .17, 0), (.018, .008, .018), (.80, .44, .22), sub=1)
    b.tube([(.018, .075, 0), (.0, .09, .018), (-.018, .08, 0), (0, .1, -.018), (.018, .11, 0)], .0035, (.84, .12, .08), segs=4, ao=0)
    b.tube([(.017, .13, .003), (-.003, .14, .017), (-.017, .135, 0), (0, .15, -.017)], .0032, (.96, .78, .12), segs=4, ao=0)
@item('ttbk')
def _(b):
    b.lathe((0, 0, 0), [(0, 0), (.03, 0), (.045, .09), (.048, .095), (.044, .095), (.028, .004), (0, .004)][::1], (.97, .96, .93), segs=20, var=.02, ao=.1)
    b.lathe((0, 0, 0), [(.0, .0), (.03, 0), (.0395, .04), (.0285, .04)], (.85, .12, .1), segs=20, var=.02, ao=0)
    b.lathe((0, 0, 0), [(.043, .092), (.03, .08), (0, .078)], (.78, .14, .06), segs=18, var=.06, ao=0)
    for k, (x, z) in enumerate(scatter(0, 0, .033, 7, .02)): b.cyl((x, .088, z), .0105, .0105, .042, (.9, .32, .18), segs=7, axis='x', yaw=rnd.random()*3.1, var=.1, seed=k)
    b.tube([(.01, .09, 0), (.02, .13, .0), (.025, .16, 0)], .0015, (.85, .7, .45), segs=4)
@item('squid')
def _(b):
    b.box((0, .004, 0), (.12, .008, .09), (.97, .93, .84), var=.03)
    for k in range(5):
        a = (k-2)*.28; x = (k-2)*.016
        b.tube([(x, .012, -.04), (x+math.sin(a)*.02, .02, -.0), (x+math.sin(a)*.04, .014, .04)], .0095, (.82, .50, .22), segs=5, taper=lambda t: 1-.25*t, var=.1, seed=k)
    b.sphere((.045, .016, .02), (.014, .008, .014), (.99, .93, .70), sub=1, var=.05)
@item('egg')
def _(b):
    for k, (x, z, yw) in enumerate([(-.026, 0, 0), (.026, .004, 0), (0, -.03, 0)]):
        b.sphere((x, .033, z), (.025, .033, .025), (.60, .36, .20), sub=2, nz=.02, fq=15, var=.14, seed=k)
    b.sphere((.0, .016, .03), (.022, .028, .022), (.98, .97, .94), sub=1, var=.02, ao=0)      # 깐 계란
    b.lathe((.07, 0, .0), [(0, 0), (.022, 0), (.026, .008), (.02, .01)], (.95, .94, .9), segs=14, var=.02)
    b.sphere((.07, .01, 0), (.016, .008, .016), (.98, .98, .98), sub=1, nz=.1, var=.05, ao=0)
@item('monaka')
def _(b):
    for y in (.012, .052):
        b.box((0, y, 0), (.1, .008, .062), (.93, .78, .50), var=.05)
    b.box((0, .032, 0), (.093, .034, .055), (.99, .96, .88), var=.03)
    b.box((0, .0285, 0), (.099, .004, .061), (.98, .93, .80), var=.03)
@item('jjujju')
def _(b):
    b.cyl((0, .09, 0), .0175, .0175, .17, (.96, .52, .62), segs=14, var=.04)
    b.cyl((0, .09, 0), .021, .021, .18, (.9, .95, .97), segs=14, var=.02, alpha=.25, ao=0)
    b.sphere((0, .182, 0), (.016, .012, .016), (.9, .95, .97), sub=1, alpha=.4, ao=0)
    b.sphere((0, .182, 0), (.012, .01, .012), (.96, .52, .62), sub=1, var=.03, ao=0)
@item('bingsu')
def _(b):
    bowl(b, (0, 0, 0), .075, .06, (.80, .86, .90), (.88, .94, .97), foot=.4)
    b.sphere((0, .06, 0), (.07, .055, .07), (.99, .99, .99), sub=2, nz=.05, fq=14, flat=.35, var=.04, seed=1)
    for k, (x, z) in enumerate(scatter(0, 0, .045, 10, .02)): b.sphere((x, .095+.0, z), (.012, .007, .012), (.34, .10, .10), sub=1, var=.12, seed=k)
    for k, (x, z) in enumerate(scatter(0, 0, .04, 5, .025)): b.box((x, .105, z), (.012, .012, .012), (.99, .95, .88), yaw=k, var=.03, ao=0)
    b.tube([(-.04, .09, -.01), (-.01, .115, .01), (.02, .12, -.01), (.04, .09, .02)], .004, (.99, .98, .92), segs=4, ao=0)
    b.sphere((.0, .116, .0), (.014, .012, .014), (.9, .15, .2), sub=1, var=.06)
@item('ramen')
def _(b):
    b.lathe((0, 0, 0), [(0, 0), (.032, 0), (.048, .09), (.052, .098)], (.96, .96, .94), segs=22, var=.02, ao=.1)
    b.lathe((0, 0, 0), [(.0, .0), (.0325, 0), (.0495, .09), (.0414, .09)], (.85, .15, .1), segs=22, var=.02, ao=0)
    b.lathe((0, 0, 0), [(.052, .098), (.052, .104), (.0, .104)], (.95, .95, .92), segs=22, var=.02, ao=0)
    b.lathe((.0, .0, 0), [(0, .1042), (.05, .1042), (.052, .104)][::-1], (.88, .2, .12), segs=22, var=.02, ao=0)
    b.box((.0, .112, -.045), (.04, .003, .03), (.95, .95, .92), var=.02)

def render_items():
    import numpy as np
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'
    IC = 192; sc.render.resolution_x = sc.render.resolution_y = IC
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bgn = w.node_tree.nodes['Background']; bgn.inputs['Color'].default_value = (.8, .8, .8, 1); bgn.inputs['Strength'].default_value = .55
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; sun.angle = .3
    so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(50), math.radians(-10), math.radians(35))
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    tiles = []
    for k in ITEM_ORDER:
        b = B('i_'+k); ITEMS_B[k](b); b.bake()
        me = bpy.data.meshes.new(k); b.bm.to_mesh(me)
        o = bpy.data.objects.new(k, me); sc.collection.objects.link(o); me.color_attributes.active_color = me.color_attributes['Col']; me.materials.append(MAT)
        bpy.context.view_layer.update()
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        mn = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb))); mx = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
        ctr = (mn+mx)/2; ext = max(mx.x-mn.x, mx.y-mn.y, mx.z-mn.z)
        cam.ortho_scale = ext*1.5
        d = Vector((0, -.8, .55)).normalized()                       # 약간 위에서 앞으로
        co.location = ctr + d*1.0; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = OUT + f'/shots/item_{k}.png'; bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(sc.render.filepath); tiles.append(np.array(im.pixels[:]).reshape(IC, IC, 4)); bpy.data.images.remove(im)
        bpy.data.objects.remove(o)
    cols = 6; rows = (len(tiles)+cols-1)//cols
    at = np.zeros((rows*IC, cols*IC, 4), dtype=np.float32)
    for i, t in enumerate(tiles):
        r_, c_ = i//cols, i % cols; at[(rows-1-r_)*IC:(rows-r_)*IC, c_*IC:(c_+1)*IC] = t
    img = bpy.data.images.new('items', cols*IC, rows*IC, alpha=True); img.pixels.foreach_set(at.ravel())
    img.filepath_raw = OUT + '/snack_items.png'; img.file_format = 'PNG'; img.save()   # → WEBP: PIL로 변환 (스크립트 머리말)
    print('items', len(tiles))

if '--items' in argv:
    MAT = bpy.data.materials.new('food'); MAT.use_nodes = True
    _n = MAT.node_tree.nodes; _l = MAT.node_tree.links; _bs = _n['Principled BSDF']; _bs.inputs['Roughness'].default_value = .55
    _ca = _n.new('ShaderNodeVertexColor'); _ca.layer_name = 'Col'; _gm = _n.new('ShaderNodeGamma'); _gm.inputs['Gamma'].default_value = 2.2
    _l.new(_ca.outputs['Alpha'], _bs.inputs['Alpha']); _l.new(_ca.outputs['Color'], _gm.inputs['Color']); _l.new(_gm.outputs['Color'], _bs.inputs['Base Color'])
    os.makedirs(OUT + '/shots', exist_ok=True)
    render_items(); sys.exit(0)


# ================= 식당 앞 음식 견본 진열장 (--showcase) → next/assets/showcase.glb =================
# 일본·한국 식당 입구의 「식품 샘플」 유리 진열장 틀. 폭 2.4 · 높이 1.95 · 깊이 .5, 가운데 바닥이 원점, 앞쪽이 +z.
# 아랫칸 장(문짝 셋) + 선반 셋(y .62 / 1.08 / 1.54, 윗면 +.0125) + 기둥 넷 + 처마 + 불 띠(밝은 색, 게임에서 약하게 빛냄) + 뒤판.
# 유리·음식 견본·가격표는 게임(next/src/showcase.js)이 올림.
if '--showcase' in argv:
    W, D, H = 2.4, .5, 1.95
    b = B('case'); WA = (.36, .22, .13); WB = (.46, .30, .18); LT = (.74, .54, .33); BR = (.82, .62, .22)
    b.box((0, .04, 0), (W-.08, .08, D-.06), (.14, .09, .06), var=.05)
    b.box((0, .34, 0), (W, .52, D), WA, var=.08, fq=50)
    for x in (-.8, 0, .8):
        b.box((x, .34, D/2+.004), (.74, .4, .012), WB, var=.08, fq=50); b.box((x, .34, D/2+.011), (.62, .28, .006), WA, var=.06)
        b.sphere((x+.28 if x >= 0 else x-.28, .34, D/2+.03), .02, BR, sub=1, var=.05)
    for y in (.62, 1.08, 1.54):
        b.box((0, y, 0), (W-.06, .025, D-.04), LT, var=.07, fq=60)
        b.box((0, y+.0125+.012, D/2-.03), (W-.08, .024, .012), (.2, .13, .08), var=.04)      # 앞 턱(가격표 자리)
    for sx in (-1, 1):
        for sz in (-1, 1): b.box((sx*(W/2-.025), 1.275, sz*(D/2-.025)), (.05, 1.35, .05), WA, var=.06)
    b.box((0, 1.93, 0), (W+.05, .1, D+.05), WA, var=.07, fq=50); b.box((0, 1.985, 0), (W+.02, .02, D+.02), WB, var=.05)
    b.box((0, 1.275, -D/2+.012), (W-.06, 1.35, .02), (.94, .90, .80), var=.05, fq=22)
    for y in (1.0725, 1.5325, 1.885):
        b.box((0, y, D/2-.09), (W-.22, .012, .04), (.99, .93, .76), var=0, ao=0)
    b.bake(); me = bpy.data.meshes.new('case'); b.bm.to_mesh(me); b.bm.free()
    o = bpy.data.objects.new('case', me); bpy.context.scene.collection.objects.link(o); me.color_attributes.active_color = me.color_attributes['Col']
    MAT = bpy.data.materials.new('food'); me.materials.append(MAT)
    o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT + '/showcase.glb', export_format='GLB', use_selection=True, export_vertex_color='ACTIVE', export_materials='NONE', export_texcoords=False, export_apply=False, export_yup=True)
    print('showcase.glb', os.path.getsize(OUT + '/showcase.glb')); sys.exit(0)


# ================= 장터 노점 음식 (--market) → next/assets/market.glb =================
# 노점 8칸(zones.js STALLS: 어묵·호떡·군고구마·붕어빵·떡볶이·물떡·달고나·식혜)의 음식. 노점마다 한 덩어리 m0~m7.
# 로컬 좌표: 노점 가운데 바닥(스테인리스 쟁반 윗면)이 원점 y=0, 손님 쪽이 +x, 쟁반 셋이 z -1.1 / 0 / 1.1 (쟁반 .7×.9). 게임이 y 1.06에 올림, 오른쪽 줄 노점은 180도 돌림.
if '--market' in argv:
    SK = (.80, .62, .36); ST = [-1.1, 0.0, 1.1]
    def pot(b, x, z, r, h, col=C['steel'], liq=None, handles=True):
        b.lathe((x, 0, z), [(0, 0), (r*.85, 0), (r, h*.3), (r, h), (r-.006, h+.001), (r-.014, h*.95), (r*.8, .01), (0, .01)], col, segs=22, var=.04)
        if liq: b.lathe((x, h*.8, z), [(r-.016, 0), (r*.5, .001), (0, .0015)], liq, segs=18, nz=.001, var=.06, ao=0)
        if handles:
            for sg in (-1, 1): b.box((x, h*.85, z+sg*(r+.03)), (.05, .012, .05), (.3, .3, .32), var=.03)
    def stick(b, x, z, h=.3, lean=.0, y0=0.):
        b.tube([(x, y0, z), (x+lean*.5, y0+h*.5, z), (x+lean, y0+h, z)], .0028, (.82, .68, .45), segs=4, var=.05)
    def fishcake(b, x, z, y0, lean=.0, col=(.90, .74, .48)):
        pts = [(x+lean*(y/.3), y0+.04+y, z+.011*math.sin(y*38)) for y in [i*.022 for i in range(10)]]
        b.tube(pts, .0105, col, segs=5, var=.07, taper=lambda t: 1-.35*abs(t-.5))
    def cup_paper(b, x, z, r=.04, h=.075, col=(.97, .96, .92)):
        b.lathe((x, 0, z), [(0, 0), (r*.7, 0), (r, h), (r*.93, h), (r*.65, .003), (0, .003)], col, segs=14, var=.02, ao=.08)
        b.lathe((x, 0, z), [(r*.995, h*.55), (r*1.0, h*.7), (r*1.0, h*.2)][::-1][:0] or [(r*.84, h*.3), (r*.9, h*.5), (r*.9, h*.5)], (.85, .2, .12), segs=14, var=.02, ao=0)
    MARKET = {}
    def market_item(i):
        def deco(fn): MARKET[i] = fn; return fn
        return deco
    @market_item(0)
    def _(b):    # 어묵
        pot(b, 0, 0, .28, .22, liq=(.84, .58, .26))
        for k, (x, z) in enumerate(scatter(0, 0, .17, 9, .08)):
            stick(b, x, z, .34, rnd.uniform(-.04, .04), .01); fishcake(b, x, z, .005+.0, rnd.uniform(-.04, .04), (.93, .80, .55) if k % 3 else (.76, .55, .32))
        for zz in (-1.1, 1.1):
            b.box((0, .006, zz), (.6, .012, .8), (.86, .86, .88), var=.03, ao=.02)
            for k in range(5):
                x = -.2+k*.1; stick(b, x, zz-.1, .3, .02, .012); fishcake(b, x, zz-.1, .012, .02, (.93, .80, .55) if k % 2 else (.80, .60, .36))
            for k in range(3): cup_paper(b, -.15+k*.15, zz+.28)
    @market_item(1)
    def _(b):    # 호떡
        for k in range(6):
            b.sphere((0+(k % 2)*.012, .02+k*.032, -1.1), (.1, .018, .1), (.86, .56, .24) if k else (.66, .36, .14), sub=1, nz=.04, fq=9, flat=.4, var=.12, seed=k)
        b.lathe((0, .0, 0), [(0, 0), (.3, 0), (.32, .02), (.3, .035), (0, .035)], (.12, .12, .13), segs=22, var=.03)
        for k, (x, z) in enumerate([(-.1, -.12), (.12, .06), (-.08, .18)]):
            b.sphere((x, .05, z), (.085, .016, .085), (.93, .75, .42), sub=1, nz=.05, fq=10, flat=.3, var=.08, seed=k)
        b.lathe((.2, .036, -.18), [(.07, 0), (.07, .01), (.0, .02)][::-1], (.7, .45, .2), segs=12, var=.05)   # 누름판
        b.cyl((.2, .06, -.18), .012, .012, .05, (.62, .42, .24), segs=8)
        for k in range(3):
            x = -.15+k*.15; b.lathe((x, 0, 1.1), [(0, 0), (.03, 0), (.05, .12), (.0, .0)][::1][:3]+[(.05, .12), (.04, .12), (.028, .004), (0, .004)], (.82, .66, .4), segs=12, var=.04, ao=.05)
            b.sphere((x, .115, 1.1), (.04, .02, .035), (.62, .34, .12), sub=1, nz=.1, var=.1)
        b.lathe((.1, 0, 1.45), [(0, 0), (.04, 0), (.04, .14), (.03, .14), (.03, .005), (0, .005)], (.22, .1, .06), segs=12, var=.03)
    @market_item(2)
    def _(b):    # 군고구마
        for k, (x, z) in enumerate([(-.16, -1.35), (.0, -1.35), (.16, -1.35), (-.16, -1.2), (.0, -1.2), (.16, -1.2), (-.16, -1.05), (.0, -1.05), (.16, -1.05), (-.16, -.9), (.0, -.9), (.16, -.9)]):
            b.sphere((x, .04+(k > 3)*.05, z), (.12, .035, .045), (.44, .20, .22), sub=1, nz=.1, fq=7, flat=.3, var=.12, seed=k)
        b.box((0, .006, 0), (.5, .008, .7), (.93, .9, .82), var=.06, ao=0)
        for k, (x, z, y) in enumerate([(-.12, -.28, .035), (.1, -.22, .035), (-.1, 0, .035), (.12, .04, .035), (-.12, .27, .035), (.1, .3, .035), (0, -.1, .08), (.0, .17, .08), (.02, .02, .125)]):
            b.sphere((x, y, z), (.05, .034, .12), (.45, .2, .22), sub=1, nz=.08, flat=.3, var=.1, seed=7+k)
        b.sphere((.12, .06, .04), (.03, .01, .1), (.98, .66, .22), sub=1, var=.05, ao=0)        # 갈라진 속살
        b.sphere((-.1, .06, 0), (.03, .01, .1), (.98, .66, .22), sub=1, var=.05, ao=0)
        b.lathe((0, 0, 1.1), [(0, 0), (.15, 0), (.19, .06), (.2, .1)], (.62, .44, .26), segs=18, var=.1, fq=70)
        b.lathe((0, 0, 1.1), [(.2, .1), (.17, .1), (.14, .04), (0, .02)], (.38, .24, .13), segs=18, var=.08)
        for k, (x, z) in enumerate(scatter(0, 1.1, .12, 9, .075)): b.sphere((x, .06+(k > 4)*.05, z), (.1, .03, .04), (.44, .20, .22), sub=1, nz=.1, flat=.3, var=.12, seed=k+9)
    @market_item(3)
    def _(b):    # 붕어빵
        def fish(x, z, yaw=0., col=(.86, .58, .24)):
            b.sphere((x, .03, z), (.075, .03, .04), col, sub=1, nz=.03, fq=12, flat=.25, var=.1, seed=x*30)
            b.sphere((x-.065, .026, z), (.03, .02, .028), col, sub=1, var=.1)
            b.prism([(x-.09, z-.003), (x-.145, z+.035), (x-.145, z-.035)], .005, .026, (.78, .48, .18), var=.1)
            b.sphere((x+.04, .052, z+.015), .006, (.1, .06, .04), sub=0, ao=0)
            for g in range(3): b.box((x-.01+g*.012, .058, z), (.003, .003, .05), (.66, .38, .12), var=0, ao=0)
        for r in range(3):
            for k in range(8): fish(-.2+r*.2+(k % 2)*.02, -1.45+k*.08, 0)
        b.box((0, .006, 0), (.64, .012, .84), (.86, .86, .88), var=.03, ao=.02)
        for r in range(4):
            for k in range(6): fish(-.22+r*.15, -.34+k*.13, 0, (.9, .64, .28) if (r+k) % 3 else (.8, .5, .2))
        b.lathe((0, 0, 1.1), [(0, 0), (.1, 0), (.14, .11), (.11, .14)][:3], (.88, .78, .58), segs=12, var=.05)
        b.lathe((0, 0, 1.1), [(.14, .11), (.0, .11)], (.9, .8, .6), segs=12, var=.03, ao=0)
        for k in range(7): b.sphere((-.06+(k % 3)*.05, .13+(k//3)*.03, 1.1+((k % 3)-1)*.04), (.06, .022, .03), (.88, .6, .26), sub=1, var=.08, seed=k)
        b.box((.1, .02, 1.4), (.2, .04, .14), (.82, .72, .5), var=.08)
    @market_item(4)
    def _(b):    # 떡볶이
        pot(b, 0, 0, .33, .08, col=(.72, .73, .76), liq=(.78, .12, .05), handles=True)
        for k, (x, z) in enumerate(scatter(0, 0, .24, 16, .045)):
            b.cyl((x, .06, z), .0125, .0125, .06, (.92, .34, .18), segs=7, axis='x', yaw=rnd.random()*3.1, var=.12, ao=.05, seed=k)
        for k, (x, z) in enumerate(scatter(0, 0, .22, 4, .1)):
            yaw = rnd.random()*6; pts = [(x+.03*math.cos(yaw+a), z+.03*math.sin(yaw+a)) for a in (0, 2.1, 4.2)]
            b.prism(pts, .06, .068, (.88, .7, .4), var=.08)
        for x, z in scatter(0, 0, .2, 2, .1): b.sphere((x, .066, z), (.026, .014, .022), (.98, .96, .9), sub=1, var=.04)
        b.tube([(.28, .08, .05), (.36, .26, .06), (.4, .22, .06)], .007, (.7, .7, .72), segs=5); b.lathe((.4, .2, .06), [(.0, .0), (.03, .02), (0, .035)][::-1], (.7, .7, .72), segs=10)
        for zz in (-1.1, 1.1):
            for k in range(5): cup_paper(b, -.2+(k % 3)*.14, zz-.1+(k//3)*.14, h=.08)
            if zz > 0:
                for k in range(3): stick(b, -.15+k*.15, zz+.3, .22, 0, .0)
    @market_item(5)
    def _(b):    # 물떡
        pot(b, 0, 0, .3, .2, liq=(.78, .62, .36))
        for k, (x, z) in enumerate(scatter(0, 0, .2, 8, .09)):
            stick(b, x, z, .34, rnd.uniform(-.03, .03), .01)
            for g in range(3): b.cyl((x+.002*g, .08+g*.07, z), .013, .013, .06, (.95, .93, .88), segs=7, var=.05, ao=.05, alpha=1.0)
        b.cyl((.0, .06, -1.1), .028, .028, .12, (.18, .1, .07), segs=10, var=.03)
        b.cyl((.0, .135, -1.1), .012, .012, .03, (.85, .85, .85), segs=8)
        b.lathe((0, 0, -.8), [(0, 0), (.06, 0), (.075, .03), (.0, .03)][:3], (.9, .9, .92), segs=12, var=.03)
        b.lathe((0, 0, -.8), [(.075, .03), (.0, .03)], (.2, .1, .06), segs=12, var=.04, ao=0)
        b.tube([(.1, .02, -.8), (.16, .1, -.8), (.2, .08, -.8)], .004, (.7, .55, .3), segs=4); b.box((.2, .075, -.8), (.05, .02, .03), (.88, .85, .8), var=.05)
        for zz in (1.1,):
            for k in range(6):
                x = -.22+(k % 3)*.2; stick(b, x, zz-.2+(k//3)*.35, .3, .0, .0)
                for g in range(3): b.cyl((x, .09+g*.07, zz-.2+(k//3)*.35), .013, .013, .06, (.95, .93, .88), segs=7, var=.05)
    @market_item(6)
    def _(b):    # 달고나
        for zz in (-1.1, 0, 1.1):
            b.box((0, .006, zz), (.64, .012, .84), (.86, .86, .88), var=.03, ao=.02)
        for r in range(3):
            for c in range(4):
                x = -.2+(r)*.2; z = -1.5+c*.2; k = r*4+c
                b.cyl((x, .02, z), .052, .052, .014, (.76, .46, .15), segs=14, var=.1, seed=k)
                b.cyl((x, .029, z), .05, .05, .003, (.86, .56, .2), segs=14, var=.06, ao=0)
                if k % 3 == 0: b.sphere((x, .031, z), (.026, .002, .026), (.62, .34, .1), sub=1, var=.0, ao=0)      # 찍은 모양
                elif k % 3 == 1:
                    for a in range(5): b.box((x+.018*math.cos(a*1.257), .031, z+.018*math.sin(a*1.257)), (.012, .002, .012), (.62, .34, .1), yaw=a, var=0, ao=0)
                else: b.box((x, .031, z), (.034, .002, .034), (.62, .34, .1), var=0, ao=0)
                stick(b, x+.05, z+.02, .09, .03, .026) if k % 4 == 0 else None
        for k in range(5):
            b.lathe((-.15+(k % 3)*.15, 0, .1+(k//3)*.22), [(0, 0), (.035, 0), (.04, .016), (0, .016)], (.7, .7, .74), segs=12, var=.04)
            b.cyl((-.15+(k % 3)*.15, .02, .1+(k//3)*.22), .03, .03, .006, (.9, .66, .3), segs=10, var=.1)
        pot(b, .0, 1.1, .11, .06, col=(.68, .69, .72), liq=(.95, .7, .22), handles=False)
        b.cyl((.2, .015, 1.1+.3), .05, .05, .02, (.9, .66, .3), segs=10)
        b.tube([(.0, .06, 1.1-.3), (.1, .1, 1.1-.38), (.2, .11, 1.1-.4)], .005, (.62, .42, .24), segs=4)
    @market_item(7)
    def _(b):    # 식혜
        b.lathe((0, 0, 0), [(0, 0), (.12, 0), (.17, .12), (.18, .25), (.14, .35), (.1, .39), (.1, .41)], (.9, .93, .96), segs=22, alpha=.3, var=.02, ao=.05)
        b.lathe((0, 0, 0), [(.17, .01), (.172, .27), (.0, .27)], (.93, .90, .76), segs=18, var=.04, ao=0)
        b.lathe((0, 0, 0), [(0, .01), (.11, .01), (.168, .12), (.172, .26)], (.93, .90, .76), segs=18, var=.04, ao=.08)
        for x, z in scatter(0, 0, .12, 22, .03): b.sphere((x, rnd.uniform(.05, .26), z), (.007, .003, .005), (.98, .96, .9), sub=0, var=0, ao=0)
        b.cyl((0, .43, 0), .11, .12, .04, (.42, .26, .15), segs=14, var=.08); b.sphere((0, .47, 0), .02, (.3, .18, .1), sub=1)
        b.tube([(.17, .1, 0), (.22, .09, 0), (.24, .06, 0)], .008, (.8, .8, .82), segs=5)
        for zz in (-1.1, 1.1):
            b.box((0, .006, zz), (.62, .012, .82), (.86, .86, .88), var=.03, ao=.02)
            for k in range(6):
                x = -.2+(k % 3)*.2; z = zz-.18+(k//3)*.3
                b.lathe((x, 0, z), [(0, .006), (.034, .006), (.04, .09), (.036, .09), (.032, .01), (0, .01)], (.9, .95, .97), segs=12, alpha=.35, var=.02, ao=.04)
                b.lathe((x, 0, z), [(.032, .07), (.0, .07)], (.93, .90, .76), segs=10, var=.03, ao=0)
                b.lathe((x, 0, z), [(0, .008), (.032, .01), (.034, .06), (.0, .06)][:3], (.93, .9, .76), segs=10, var=.03, ao=0)
                b.box((x+.012, .092, z), (.012, .012, .012), (.94, .98, 1.0), yaw=k, alpha=.6, var=0, ao=0)
    os.makedirs(OUT, exist_ok=True)
    objs = []
    for i in range(8):
        b = B(f'm{i}'); MARKET[i](b); b.bake()
        me = bpy.data.meshes.new(f'm{i}'); b.bm.to_mesh(me); b.bm.free()
        o = bpy.data.objects.new(f'm{i}', me); bpy.context.scene.collection.objects.link(o); me.color_attributes.active_color = me.color_attributes['Col']
        MAT = bpy.data.materials.get('food') or bpy.data.materials.new('food'); me.materials.append(MAT); objs.append(o)
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT + '/market.glb', export_format='GLB', use_selection=True, export_vertex_color='ACTIVE', export_materials='NONE', export_texcoords=False, export_apply=False, export_yup=True)
    print('market.glb', os.path.getsize(OUT + '/market.glb'))
    if RENDER:
        sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
        sc.render.resolution_x = 520; sc.render.resolution_y = 300; sc.view_settings.view_transform = 'Standard'
        sc.render.film_transparent = False
        MAT.use_nodes = True; _n = MAT.node_tree.nodes; _l = MAT.node_tree.links; _bs = _n['Principled BSDF']; _bs.inputs['Roughness'].default_value = .6
        _ca = _n.new('ShaderNodeVertexColor'); _ca.layer_name = 'Col'; _gm = _n.new('ShaderNodeGamma'); _gm.inputs['Gamma'].default_value = 2.2
        _l.new(_ca.outputs['Alpha'], _bs.inputs['Alpha']); _l.new(_ca.outputs['Color'], _gm.inputs['Color']); _l.new(_gm.outputs['Color'], _bs.inputs['Base Color'])
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.25, .2, .15, 1)
        sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.2; so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(50), 0, math.radians(30))
        cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 3.7; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
        # 위에서 비스듬히, 손님 쪽(+x)에서: three(+x) = blender(+x)
        co.location = G(2.2, 2.0, 0); tgt = G(0, .0, 0); co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()
        os.makedirs(OUT + '/shots', exist_ok=True)
        for i, o in enumerate(objs):
            for oo in objs: oo.hide_render = oo is not o
            sc.render.filepath = OUT + f'/shots/market_{i}.png'; bpy.ops.render.render(write_still=True)
    sys.exit(0)

# ================= 조립 · 내보내기 · 사진 =================
def to_object(b, loc=(0, 0, 0)):
    b.bake()
    me = bpy.data.meshes.new(b.name); b.bm.to_mesh(me); b.bm.free()
    o = bpy.data.objects.new(b.name, me); bpy.context.scene.collection.objects.link(o)
    me.color_attributes.active_color = me.color_attributes['Col']
    o.location = loc
    for k, v in b.extra.items(): o[k] = v
    o.data.materials.append(MAT)
    return o

MAT = bpy.data.materials.new('food'); MAT.use_nodes = True
_n = MAT.node_tree.nodes; _l = MAT.node_tree.links
_bs = _n['Principled BSDF']; _bs.inputs['Roughness'].default_value = .62
_ca = _n.new('ShaderNodeVertexColor'); _ca.layer_name = 'Col'
_gm = _n.new('ShaderNodeGamma'); _gm.inputs['Gamma'].default_value = 2.2        # 정점 색은 「보이는 색」 → 렌더에선 선형으로
_l.new(_ca.outputs['Alpha'], _bs.inputs['Alpha']); _l.new(_ca.outputs['Color'], _gm.inputs['Color']); _l.new(_gm.outputs['Color'], _bs.inputs['Base Color'])

objs = {}; pobjs = {}; dbs = {}
tray = to_object(make_tray()); cut = to_object(make_cutlery())
names = [k for k in DISHES if not ONLY or k in ONLY]
for k in names:
    fn, ex = DISHES[k]; b = B('d_'+k, **ex); fn(b); dbs[k] = b
for pn in sorted(NEED):
    b = B(pn); PARTS[pn](b); pobjs[pn] = to_object(b)
for k in names:
    b = dbs[k]; ps = b.parts
    o = to_object(b); objs[k] = o
    o['parts'] = ' '.join(f"{n},{x:.4f},{z:.4f},{yw:.3f}" for n, x, z, yw in ps)
    inst = {}
def instances(k):                              # 렌더용: 같은 메쉬를 부품 자리에 놓음
    out = []
    for n, x, z, yw in dbs[k].parts:
        po = bpy.data.objects.new(f'i_{k}_{n}', pobjs[n].data); bpy.context.scene.collection.objects.link(po)
        po.location = G(x, 0, z); po.rotation_euler = (0, 0, yw); out.append(po)
    return out

# 배치(미리보기용): 가로로 늘어놓음
def grid():
    for i, k in enumerate(names):
        for o in (objs[k],): o.location = G((i % 6)*.8, 0, -(i//6)*.6)
    return

if RENDER:
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 28; sc.cycles.use_denoising = False
    sc.cycles.device = 'CPU'; sc.render.resolution_x = sc.render.resolution_y = RES; sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bgn = w.node_tree.nodes['Background']; bgn.inputs['Color'].default_value = (.045, .026, .014, 1); bgn.inputs['Strength'].default_value = 1.0
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.2; sun.angle = .25
    so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(48), math.radians(8), math.radians(30))
    ar = bpy.data.lights.new('fill', 'AREA'); ar.energy = 40; ar.size = 1.0
    ao = bpy.data.objects.new('fill', ar); sc.collection.objects.link(ao); ao.location = G(-.3, .8, -.5); ao.rotation_euler = (math.radians(30), 0, 0)
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = ORTHO
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = G(0, .60, -.42)
    tgt = G(0, .02, .0); co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()
    os.makedirs(OUT + '/shots', exist_ok=True)
    for k in names:
        for kk in names: objs[kk].hide_render = kk != k
        for pn in pobjs.values(): pn.hide_render = True
        inst_now = instances(k)
        sc.render.filepath = OUT + f'/shots/{k}.png'; bpy.ops.render.render(write_still=True)
        print('렌더', k)
        for io in inst_now: bpy.data.objects.remove(io)
    for kk in names: objs[kk].hide_render = False
    for pn in pobjs.values(): pn.hide_render = False

ICON_ORDER = ['miyeok', 'doenjang', 'kimchi', 'yukgae', 'hwangtae', 'dolsot', 'bori', 'jeyuk', 'omu', 'donkatsu', 'ramyeon', 'tteokmandu',
              'kalguksu', 'naengmyeon', 'kongguksu', 'gimbap', 'tteokbokki', 'mandu', 'gamjajeon', 'tteokguk', 'patjuk', 'samgye']
if RENDER and not ONLY:
    import numpy as np
    IC = 160; sc.render.resolution_x = sc.render.resolution_y = IC; cam.ortho_scale = .44
    for kk in names: objs[kk].hide_render = True
    for pn in pobjs.values(): pn.hide_render = True
    tiles = []
    for k in ICON_ORDER:
        objs[k].hide_render = False; inst_now = instances(k)
        sx = objs[k].get('sx', 0.)
        co.location = G(0, .70, -.30); tgt = G(0, .03, .0)
        co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = OUT + f'/shots/icon_{k}.png'; bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(sc.render.filepath); a = np.array(im.pixels[:]).reshape(IC, IC, 4); tiles.append(a); bpy.data.images.remove(im)
        objs[k].hide_render = True
        for io in inst_now: bpy.data.objects.remove(io)
    cols = 8; rows = (len(tiles)+cols-1)//cols
    at = np.zeros((rows*IC, cols*IC, 4), dtype=np.float32); at[..., 3] = 1
    for i, t in enumerate(tiles):
        r_, c_ = i//cols, i % cols; at[(rows-1-r_)*IC:(rows-r_)*IC, c_*IC:(c_+1)*IC] = t       # 이미지 행 0=아래
    img = bpy.data.images.new('menu', cols*IC, rows*IC); img.pixels.foreach_set(at.ravel())
    img.filepath_raw = OUT + '/dine_menu.png'; img.file_format = 'PNG'; img.save()     # → JPG 변환: python3 -c "from PIL import Image;Image.open('dine_menu.png').convert('RGB').save('dine_menu.jpg',quality=80,optimize=True,progressive=True)"
    for kk in names: objs[kk].hide_render = False
    for pn in pobjs.values(): pn.hide_render = False
for o in bpy.data.objects: o.select_set(False)
for o in [tray, cut] + list(objs.values()) + list(pobjs.values()): o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT + '/food.glb', export_format='GLB', use_selection=True, export_vertex_color='ACTIVE',
    export_materials='NONE', export_texcoords=False, export_extras=True, export_apply=False, export_yup=True)
print('food.glb', os.path.getsize(OUT + '/food.glb'))
