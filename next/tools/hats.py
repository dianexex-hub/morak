# 노곤 — 수건 모자·목수건 (Blender 5.3). 2026-12-26 새 캐릭터 시안 「수건디자인_3」을 게임 모형으로.
# 좌표: three(x, y, z) = blender(x, -z, y). 얼굴은 three +z = blender -y.
# 머리 쪽 물건(양머리·사우나 모자·접은 수건)은 예전 머리 좌표(머리 중심 높이 1.15, 반지름 .27)로 만들어 둔다 → 게임에서 줄어든 머리 그룹(headG)에 그대로 넣음.
# 목수건은 새 몸 좌표(목 높이 1.2, 어깨 ±.215/1.03)로 만들어 몸에 바로 얹음.
# 색: 정점 색(COLOR_0)이 재질 색에 곱해짐 — 1 = 그대로, 파랑 줄·자수·바느질은 별도 색.
import bpy, bmesh, math, sys, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection
HC, HR = 1.15, .27           # 머리 중심 높이·반지름(three y)
WHITE = (1, 1, 1, 1); BLUE = (.22, .5, .9, 1); EMB = (.8, .28, .18, 1); STITCH = (.82, .5, .36, 1)

def T(x, y, z):               # three → blender
    return Vector((x, -z, y))

def new_obj(name, bm, colfn=None, smooth=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        ca.data[i].color = colfn(v.co, i) if colfn else WHITE
    ob = bpy.data.objects.new(name, me); col.objects.link(ob)
    mat = bpy.data.materials.new(name); ob.data.materials.append(mat)
    return ob

def tube_ribbon(bm, pts, width_dir, thick, w):
    """점 목록 pts(Vector)를 따라 폭 w·두께 thick 의 띠(닫힌 단면)를 만든다. width_dir(i)= 폭 방향 단위벡터."""
    rings = []
    for i, p in enumerate(pts):
        t = (pts[min(i+1, len(pts)-1)] - pts[max(i-1, 0)]).normalized()
        wd = width_dir(i); nd = t.cross(wd).normalized()
        c4 = [p + wd*w + nd*thick, p - wd*w + nd*thick, p - wd*w - nd*thick, p + wd*w - nd*thick]
        rings.append([bm.verts.new(c) for c in c4])
    for a, b in zip(rings[:-1], rings[1:]):
        for k in range(4):
            bm.faces.new((a[k], a[(k+1) % 4], b[(k+1) % 4], b[k]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])

def add_quad(bm, p0, p1, p2, p3):
    return bm.faces.new([bm.verts.new(p) for p in (p0, p1, p2, p3)])

def circle_ribbon(bm, c, rx, ry, z0, wdt, thick, n=28):
    """높이 z0(three y)에서 타원 고리(수평), 세로 폭 wdt, 두께 thick — 닫힌 띠"""
    pts = [T(c[0] + math.cos(k/n*2*math.pi)*rx, z0, c[1] + math.sin(k/n*2*math.pi)*ry) for k in range(n)]
    rings = []
    for k, p in enumerate(pts):
        d = (p - T(c[0], z0, c[1])); d.z = 0; d = d.normalized()
        up = Vector((0, 0, 1))
        rings.append([bm.verts.new(p + up*wdt + d*thick), bm.verts.new(p - up*wdt + d*thick), bm.verts.new(p - up*wdt - d*thick), bm.verts.new(p + up*wdt - d*thick)])
    for k in range(n):
        a, b = rings[k], rings[(k+1) % n]
        for j in range(4):
            bm.faces.new((a[j], a[(j+1) % 4], b[(j+1) % 4], b[j]))

# ---------- 1. 양머리: 넓은 수건이 이마와 정수리를 덮고, 양옆 끝을 돌돌 말아 귀 위에 붙임 ----------
def yang():
    bm = bmesh.new()
    R0 = HR + .03
    N = 22
    # 넓은 띠: 앞뒤 폭 ±.2, 머리 곡면을 따라 귀 위(±82°)까지, 앞쪽(이마)이 조금 더 내려옴
    rows = []
    for zz in (-.19, -.09, .0, .09, .19):
        row = []
        for i in range(N+1):
            a = math.radians(-84 + 168*i/N)
            r = R0 * math.sqrt(max(.2, 1 - (zz/ (HR*1.08))**2)) + .005    # 앞뒤로 갈수록 머리 단면이 작아짐
            y = HC + math.cos(a)*r + (zz/ (HR*1.08))**2 * (-.07)
            row.append((math.sin(a)*r, y, zz))
        rows.append(row)
    TH = .032
    def P(r, i, up): 
        x, y, z = rows[r][i]; n = Vector((math.sin(math.radians(-84 + 168*i/N)), math.cos(math.radians(-84 + 168*i/N)), 0))
        return T(x + n.x*TH*up, y + n.y*TH*up, z)
    for r in range(len(rows)-1):
        for i in range(N):
            add_quad(bm, P(r, i, 1), P(r+1, i, 1), P(r+1, i+1, 1), P(r, i+1, 1))      # 겉
            add_quad(bm, P(r, i, -1), P(r, i+1, -1), P(r+1, i+1, -1), P(r+1, i, -1))  # 안
    for r in (0, len(rows)-1):                                                          # 앞·뒤 단면
        for i in range(N):
            add_quad(bm, P(r, i, 1), P(r, i+1, 1), P(r, i+1, -1), P(r, i, -1))
    # 양옆 말이(소용돌이 3바퀴): 축 = 앞뒤, 길이 .4
    for s in (-1, 1):
        cx, cz = s*.29, HC + .09
        sp = []
        for i in range(0, 70):
            t = i/69; ang = t*math.pi*2*2.8; r = .03 + t*.105
            sp.append(T(cx + math.cos(ang)*r*s, cz + math.sin(ang)*r, 0))
        tube_ribbon(bm, sp, lambda i: Vector((0, 1, 0)), .02, .2)
    return new_obj('hat_yang', bm)

# ---------- 2. 사우나 모자: 낮고 둥근 종 모양 펠트 + 얇은 챙(바늘땀) + 앞 자수 + 꼭대기 고리 ----------
def sauna():
    bm = bmesh.new()
    base_y = HC + .1
    prof = [(.37, 0), (.365, .008), (.34, .02), (.3, .03), (.285, .05), (.275, .11), (.25, .19), (.2, .26), (.14, .31), (.07, .338), (.0, .348)]
    seg = 32; rings = []
    for (r, h) in prof:
        ring = []
        for k in range(seg):
            a = k/seg*math.pi*2
            lean = (h/.348)**2 * .03
            ring.append(bm.verts.new(T(math.cos(a)*r, base_y + h, math.sin(a)*r - lean)))
        rings.append(ring)
    for a, b in zip(rings[:-1], rings[1:]):
        for k in range(seg):
            bm.faces.new((a[k], a[(k+1) % seg], b[(k+1) % seg], b[k]))
    bm.faces.new(rings[0][::-1])
    emb0 = len(bm.verts)
    # 꼭대기 고리(작은 도넛)
    top = T(0, base_y + .348, -.03)
    ringp = [top + Vector((math.cos(k/12*2*math.pi)*.028, 0, math.sin(k/12*2*math.pi)*.028)) + Vector((0, 0, .028)) for k in range(13)]
    tube_ribbon(bm, ringp, lambda i: Vector((0, 1, 0)), .006, .006)
    # 챙 가장자리 바늘땀: 짧은 점선
    for k in range(40):
        a0 = k/40*math.pi*2; a1 = a0 + .075
        r = .322; hy = .036
        p0 = T(math.cos(a0)*r, base_y + hy, math.sin(a0)*r); p1 = T(math.cos(a1)*r, base_y + hy, math.sin(a1)*r)
        tube_ribbon(bm, [p0, p1], lambda i: Vector((0, 0, 1)), .0045, .0045)
    def surf(u, v):
        h = .09 + v*.15; r = .285 - (h-.05)*.35 + .003
        ang = math.pi/2 - u*.45
        lean = (h/.348)**2 * .03
        return T(math.cos(ang)*r, base_y + h, math.sin(ang)*r - lean + .004)
    def thin(pts, wdt=.012):
        tube_ribbon(bm, pts, lambda i: Vector((0, 0, 1)), .0055, wdt)
    thin([surf(-.5 + i/8, .1 - .1*math.sin(math.pi*i/8)) for i in range(9)])
    for u0 in (-.3, 0, .3):
        thin([surf(u0 + .08*math.sin(j/6*math.pi*2), .4 + .5*j/6) for j in range(7)], .009)
    return new_obj('hat_sauna', bm, lambda p, i=0: EMB if i >= emb0 else WHITE)

# ---------- 3. 접어 올리기: 네 겹으로 갠 수건. 양 끝 파란 줄(면마다 따로 칠해 번지지 않게) ----------
def fold():
    bm = bmesh.new()
    cols = {}
    W, D, TH = .42, .29, .032
    layers = [(0, 1.0, 0, 0), (1, .98, .012, .005), (2, 1.0, -.014, -.004), (3, .97, .008, .003)]
    N = 20
    for (i, sc, ox, oz) in layers:
        y0 = HC + HR - .015 + i*TH*.93
        def pt(k, zz, top):
            x = -W/2*sc + ox + W*sc*k/N
            sag = (x/(W/2))**2 * .04
            return T(x, y0 + (TH if top else 0) - sag, zz*D/2*sc + oz)
        for k in range(N):
            xc = abs(-W/2*sc + ox + W*sc*(k+.5)/N)
            blue = (.115 < xc < .135) or (.15 < xc < .165)
            f = new = None
            q = add_quad(bm, pt(k, -1, 1), pt(k+1, -1, 1), pt(k+1, 1, 1), pt(k, 1, 1))
            cols[q.index] = BLUE if blue else WHITE
            q = add_quad(bm, pt(k, 1, 0), pt(k+1, 1, 0), pt(k+1, -1, 0), pt(k, -1, 0)); cols[q.index] = WHITE
            q = add_quad(bm, pt(k, -1, 0), pt(k+1, -1, 0), pt(k+1, -1, 1), pt(k, -1, 1)); cols[q.index] = BLUE if blue else WHITE
            q = add_quad(bm, pt(k+1, 1, 0), pt(k, 1, 0), pt(k, 1, 1), pt(k+1, 1, 1)); cols[q.index] = BLUE if blue else WHITE
        add_quad(bm, pt(0, -1, 0), pt(0, 1, 0), pt(0, 1, 1), pt(0, -1, 1))
        add_quad(bm, pt(N, 1, 0), pt(N, -1, 0), pt(N, -1, 1), pt(N, 1, 1))
    # 면(face) 색을 정점 색으로: 면마다 점이 따로라 번지지 않음
    me_cols = {}
    for f in bm.faces:
        for v in f.verts: me_cols[v.index] = cols.get(f.index, WHITE)
    return new_obj('hat_fold', bm, lambda p, i=0: me_cols.get(i, WHITE), smooth=False)

# ---------- 4. 목수건: 뒷목을 둥글게 감싼 고리 + 가슴 앞으로 두 가닥(길이 다름, 끝에 파란 줄) ----------
def neck():
    bm = bmesh.new()
    NZ = 1.10
    circle_ribbon(bm, (0, -.005), .098, .094, NZ + .0, .036, .022, n=28)          # 목 둘레 고리
    def strand(s, length):
        pts = []
        for i in range(0, 8):                          # 어깨 위로 올라와서
            t = i/7
            pts.append(T(s*(.09 + .05*t), NZ + .035 - .03*t, .02 + .075*t))
        n = 14
        for j in range(1, n+1):                        # 가슴 앞으로 늘어짐
            t = j/n
            pts.append(T(s*(.135 - .02*t), NZ + .005 - length*t, .098 + .02*math.sin(t*math.pi*.5)))
        return pts
    for s, L in ((-1, .43), (1, .33)):
        tube_ribbon(bm, strand(s, L), lambda i: Vector((1, 0, 0)), .012, .062)
    ends = {-1: NZ - .43, 1: NZ - .33}
    def colfn(p, i=0):
        for e in (.43 - .33,):
            pass
        for L in (.43, .33):
            for off in (.025, .065):
                if abs(p.z - (NZ - L + off)) < .013 and p.y < -.06: return BLUE
        return WHITE
    return new_obj('neck_towel', bm, colfn)

yang(); sauna(); fold(); neck()
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/hats.blend')
bpy.ops.object.select_all(action='SELECT')
kw = dict(filepath=OUT + '/hats.glb', export_format='GLB', use_selection=True, export_animations=False, export_yup=True,
          export_texcoords=False, export_normals=True, export_materials='PLACEHOLDER')
try:
    bpy.ops.export_scene.gltf(export_vertex_color='ACTIVE', **kw)
except TypeError:
    bpy.ops.export_scene.gltf(**kw)
for o in bpy.data.objects: print(o.name, len(o.data.polygons))
print('done')
