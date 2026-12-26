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

# ---------- 1. 양머리: 머리 위를 감은 수건 띠 + 양옆 돌돌 만 말이(소용돌이가 앞에서 보임) ----------
def yang():
    bm = bmesh.new()
    # 띠: 머리 둘레를 귀 위에서 귀 위까지 감싸는 아치(앞뒤 폭 .24)
    R0 = HR + .035
    pts = []
    N = 18
    for i in range(N+1):
        a = math.radians(-78 + 156*i/N)            # 0 = 정수리
        pts.append(T(math.sin(a)*R0, HC + math.cos(a)*R0*1.0 - .0, .055 - .035*abs(math.sin(a))))
    wd = lambda i: Vector((0, 1, 0))               # blender y = 앞뒤
    tube_ribbon(bm, pts, wd, .03, .13)
    # 말이: 양쪽에 소용돌이 띠(축 = 앞뒤)
    for s in (-1, 1):
        cx, cz = s*.285, HC + .115
        prev = None; sp = []
        for i in range(0, 61):
            t = i/60; ang = t*math.pi*2*2.6; r = .035 + t*.085
            sp.append(T(cx + math.cos(ang)*r*s, cz + math.sin(ang)*r, -.0))
        tube_ribbon(bm, sp, lambda i: Vector((0, 1, 0)), .0165, .118)
    return new_obj('hat_yang', bm)

# ---------- 2. 사우나 모자: 끝이 살짝 기운 펠트 고깔 + 얇은 챙 + 앞 자수 + 꼭대기 고리 ----------
def sauna():
    bm = bmesh.new()
    base_y = HC + .12                               # 챙 높이: 이마 위
    prof = [(.345, 0, 'b'), (.335, .008, 'b'), (.29, .026, 'b'), (.272, .032, 'b'), (.25, .12, 'b'), (.2, .26, 'b'), (.14, .38, 'b'), (.075, .47, 'b'), (.03, .52, 'b'), (0, .535, 'b')]
    seg = 28; rings = []
    for (r, h, _) in prof:
        ring = []
        for k in range(seg):
            a = k/seg*math.pi*2
            lean = (h/.535)**2 * .07                 # 끝이 뒤로 살짝 기움(three -z)
            ring.append(bm.verts.new(T(math.cos(a)*r, base_y + h, math.sin(a)*r - lean)))
        rings.append(ring)
    for a, b in zip(rings[:-1], rings[1:]):
        for k in range(seg):
            bm.faces.new((a[k], a[(k+1) % seg], b[(k+1) % seg], b[k]))
    bm.faces.new(rings[0][::-1])
    # 챙 아랫면 안쪽(머리 들어가는 구멍은 열어 둠)
    # 꼭대기 고리
    ctr = T(0, base_y + .535 + .018, -.07)
    for k in range(10):
        a0, a1 = k/10*math.pi*2, (k+1)/10*math.pi*2
    ring_geo = bmesh.ops.create_circle(bm, cap_ends=False, radius=.02, segments=10)
    bmesh.ops.rotate(bm, verts=ring_geo['verts'], cent=(0, 0, 0), matrix=__import__('mathutils').Matrix.Rotation(math.pi/2, 3, 'X'))
    bmesh.ops.translate(bm, verts=ring_geo['verts'], vec=ctr + Vector((0, 0, .015)))
    # 앞 자수: 작은 탕 모양(반원) + 김 세 줄 — 고깔 앞면 위에 아주 얇은 띠
    def surf(u, v):                                  # u: 좌우(-1..1), v: 높이 0..1 (고깔 앞면 점)
        h = .13 + v*.2; r = .265 - (h-.035)*.28 + .0035
        ang = math.pi/2 - u*.42                      # three +z 쪽이 앞
        lean = (h/.535)**2 * .07
        return T(math.cos(ang)*r, base_y + h, math.sin(ang)*r - lean + .004)
    emb0 = len(bm.verts)
    def thin(pts, wdt=.013):
        tube_ribbon(bm, pts, lambda i: Vector((0, 0, 1)), .006, wdt)
    bowl = [surf(-.55 + 1.1*i/8, .12 - .1*math.sin(math.pi*i/8)*.9) for i in range(9)]
    bowl = [surf(-.5 + i/8, .08 + .07*(1-math.cos(math.pi*(i/8)))/2*0) for i in range(9)]
    thin([surf(-.5 + i/8, .12 - .1*math.sin(math.pi*i/8)) for i in range(9)])
    for u0 in (-.3, 0, .3):
        thin([surf(u0 + .08*math.sin(j/6*math.pi*2), .4 + .5*j/6) for j in range(7)], .01)
    me_bm = bm
    return new_obj('hat_sauna', me_bm, lambda p, i=0: EMB if i >= emb0 else WHITE)

# ---------- 3. 접어 올리기: 네 겹으로 갠 수건을 정수리에 얹음. 양 끝에 파란 줄 ----------
def fold():
    bm = bmesh.new()
    W, D, TH = .42, .29, .03                        # 폭(좌우), 앞뒤, 한 겹 두께
    layers = [(0, 1.0, 0, 0), (1, .98, .01, .004), (2, 1.0, -.012, -.003), (3, .97, .008, .002)]
    for (i, sc, ox, oz) in layers:
        y0 = HC + HR - .012 + i*TH*.92
        # 가로로 N칸 나눠 머리 곡면을 따라 살짝 휘게
        N = 12
        top, bot = [], []
        for k in range(N+1):
            x = -W/2*sc + ox + W*sc*k/N
            sag = (x/(W/2))**2 * .035               # 양 끝이 처짐
            f = D/2*sc
            top.append([bm.verts.new(T(x, y0 + TH - sag, zz + oz)) for zz in (-f, f)])
            bot.append([bm.verts.new(T(x, y0 - sag, zz + oz)) for zz in (-f, f)])
        for k in range(N):
            bm.faces.new((top[k][0], top[k+1][0], top[k+1][1], top[k][1]))   # 윗면
            bm.faces.new((bot[k][1], bot[k+1][1], bot[k+1][0], bot[k][0]))   # 아랫면
            bm.faces.new((top[k][0], bot[k][0], bot[k+1][0], top[k+1][0]))   # 뒷면
            bm.faces.new((top[k+1][1], bot[k+1][1], bot[k][1], top[k][1]))   # 앞면
        bm.faces.new((top[0][1], bot[0][1], bot[0][0], top[0][0]))            # 왼쪽 끝
        bm.faces.new((top[N][0], bot[N][0], bot[N][1], top[N][1]))            # 오른쪽 끝
    def colfn(p, i=0):
        x = p.x
        return BLUE if (abs(abs(x) - .135) < .014 or abs(abs(x) - .105) < .006) else WHITE
    return new_obj('hat_fold', bm, colfn, smooth=False)

# ---------- 4. 목수건: 목 뒤를 돌아 가슴 앞으로 두 가닥 늘어짐(길이가 서로 다름), 끝에 파란 줄 ----------
def neck():
    bm = bmesh.new()
    NZ = 1.105
    # 목 뒤를 두르는 고리: 어깨 위를 따라 앞으로
    ring = []
    N = 22
    for i in range(N+1):
        a = math.radians(-205 + 230*i/N) if False else math.radians(i/N*360)
    # 어깨선을 지나는 닫힌 곡선 대신, 뒤목(−z)에서 양 어깨 위를 지나 앞 가슴(+z)으로 내려오는 두 가닥
    def strand(s, length):
        pts = []
        for i in range(0, 16):                         # 뒤목 → 어깨 위
            t = i/15
            a = math.pi*(1 - t)                        # π(뒤) → 0(옆)... 반원
            x = s*.115*math.sin(t*math.pi/2 + .0)*1.0
            pts.append(T(s*(.07 + .075*math.sin(t*math.pi*.5)), NZ - .02*t + .012*math.sin(t*math.pi), -.095 + .19*t))
        # 가슴 앞으로 늘어짐(앞면 따라 아래로, 살짝 앞으로 부풀게)
        n = 16
        for j in range(1, n+1):
            t = j/n
            pts.append(T(s*.145 - s*.035*t, NZ - .005 - length*t, .095 + .028*math.sin(t*math.pi*.5)))
        return pts
    for s, L in ((-1, .43), (1, .34)):
        pts = strand(s, L)
        tube_ribbon(bm, pts, lambda i: Vector((1, 0, 0)) if i > 15 else Vector((0, 1, 0)).cross(Vector((1, 0, 0))).normalized() if False else Vector((1, 0, 0)), .014, .07)
    # 뒷목 이음: 두 가닥을 뒤에서 잇는 가로 띠
    back = [T(-.08 + .16*i/8, NZ + .005 + .008*math.sin(i/8*math.pi), -.105) for i in range(9)]
    tube_ribbon(bm, back, lambda i: Vector((0, 0, 1)), .016, .045)
    def colfn(p, i=0):
        z_three = p.z
        # 늘어진 가닥 끝(blender z = three y) 근처에 파란 줄 두 개
        for off in (.02, .06):
            for L in (.43, .34):
                if abs(p.z - (NZ - L + off)) < .012 and p.y < -.05: return BLUE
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
