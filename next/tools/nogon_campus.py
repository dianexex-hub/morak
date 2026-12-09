# 노곤 — 본채(모던 통유리) + 한옥 날개채 배치 (Blender 5.3)
# 배치는 배치도 보드(2026-12-09)를 본채 방향으로 45° 돌려 읽은 것: 위(+y)가 본채 쪽(보드의 북서).
#   본채(북) · 서쪽 큰 채 + 그 아래 붙은 작은 채(서쪽 줄) · 남쪽 긴 채(작은 채에 붙음) · 동쪽 채(본채 동쪽 끝에 붙음)
#   → 남동 모서리가 빠진 ㅁ자. 한옥 정면(창호·툇마루·돌계단)은 모두 마당 쪽.
# 한옥 지붕: 팔작지붕(아래는 우진각, 위 양옆은 합각 삼각벽), 처마 앙곡(가운데서 모서리로 서서히 들림)
#   + 안허리곡(평면에서 모서리가 밖으로 휨), 가운데가 처지고 양끝이 들린 용마루 + 망와. 민가 한옥이라 단청 없음.
# 실행: /home/claude/bvenv/bin/python next/tools/nogon_campus.py -- /home/claude/out  → nogon_*.png, nogon.blend
import bpy, bmesh, math, sys, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection

# ---------- 재질 ----------
def mat(name, c, rough=.8, kind=None, metal=0, trans=0):
    m = bpy.data.materials.new(name)
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if kind is None:
        b.inputs['Base Color'].default_value = (*c, 1); return m
    tc = N.new('ShaderNodeTexCoord'); ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (c[0]*.72, c[1]*.72, c[2]*.72, 1)
    ramp.color_ramp.elements[1].color = (min(1,c[0]*1.18), min(1,c[1]*1.18), min(1,c[2]*1.18), 1)
    if kind == 'wood':
        t = N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = 5; t.inputs['Distortion'].default_value = 7
        t.bands_direction = 'Z'
    elif kind in ('tileX', 'tileY'):   # 기왓골
        t = N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = 2.4; t.wave_profile = 'SIN'
        t.bands_direction = 'X' if kind == 'tileX' else 'Y'
    else:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3; t.inputs['Detail'].default_value = 8
    L.new(tc.outputs['Object'], t.inputs['Vector']); L.new(t.outputs['Fac'], ramp.inputs['Fac'])
    L.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m

M_STONE = mat('stone', (.58,.56,.52), .9, 'stone')
M_WOOD  = mat('wood', (.46,.31,.19), .7, 'wood')        # 기둥·창방 (민가: 칠 안 한 나무)
M_WOODL = mat('wood_light', (.66,.50,.33), .7, 'wood')  # 살대·툇마루
M_PLAST = mat('plaster', (.91,.89,.84), .95)            # 회벽
M_HANJI = mat('hanji', (.97,.93,.82), .9)
M_TILEX = mat('tileX', (.15,.16,.18), .55, 'tileX')     # 앞뒤 지붕면 (골이 x 방향으로 줄지음)
M_TILEY = mat('tileY', (.15,.16,.18), .55, 'tileY')     # 옆 지붕면
M_RIDGE = mat('ridge', (.11,.11,.12), .6)
M_MORT  = mat('mortar', (.93,.93,.91), .9)              # 용마루 흰 줄
M_HAP   = mat('hapgak', (.52,.37,.24), .7, 'wood')      # 합각벽(널)
M_GLASS = mat('glass', (.62,.74,.80), .05, metal=.1, trans=.6)
M_FRAME = mat('frame', (.13,.13,.14), .45, metal=.6)    # 멀리언
M_SLAB  = mat('slab', (.88,.87,.84), .7)                # 층 슬래브(흰 띠)
M_LOUV  = mat('louver', (.60,.44,.28), .6, 'wood')      # 나무 루버
M_CONC  = mat('concrete', (.66,.65,.63), .85, 'stone')
M_DECK  = mat('deck', (.55,.40,.26), .7, 'wood')
M_WATER = mat('water', (.22,.46,.52), .05)
M_GRND  = mat('ground', (.42,.40,.35), .95, 'stone')

def box(sx, sy, sz, loc, m, parent=None, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(m)
    if parent: o.parent = parent
    return o
def cyl(r1, r2, h, loc, m, parent=None, v=12):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r1, radius2=r2, depth=h, location=loc)
    o = bpy.context.object; o.data.materials.append(m)
    if parent: o.parent = parent
    return o
def empty(name, loc, rz):
    e = bpy.data.objects.new(name, None); col.objects.link(e); e.location = loc; e.rotation_euler = (0,0,rz); return e
def mesh_obj(name, bm, m, parent):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.parent = parent
    if isinstance(m, list):
        for mm in m: me.materials.append(mm)
    else: me.materials.append(m)
    return o

# ---------- 팔작지붕 ----------
def roof(root, L, D, EZ):
    O = 1.7 if D < 10 else 2.1             # 처마 내밈
    hw, hd = L/2 + O, D/2 + O
    H = hd*.60                              # 처마 끝 ~ 용마루 높이
    TG = .55                                # 이 높이 비율부터 옆면은 합각벽
    A, B = .6, .6                           # 앙곡(들림)·안허리(밖으로 휨) — 모서리에서 최대
    RL = .35                                # 용마루 양끝 들림
    xg = hw - TG*hd                         # 합각벽 위치 = 용마루 반 길이
    zprof = lambda t: EZ + H*(t**1.2)
    def surf(x, y):
        dx, dy = hw - abs(x), hd - abs(y)
        tf, ts = min(dy/hd, 1), min(dx/hd, 1)
        zf, zs = zprof(tf), zprof(ts)
        if ts >= TG: zs = 1e9               # 위쪽에는 옆 지붕면이 없음 → 합각
        front = zf <= zs
        t = tf if front else ts
        z = min(zf, zs)
        r = (abs(x)/hw)**2 if front else (abs(y)/hd)**2
        z += A*r*(1 - t)**1.6               # 앙곡
        z += RL*(min(abs(x), xg)/xg)**2*t**3    # 용마루 들림을 지붕 윗부분이 따라감
        k = B*r*(1 - t)**2                  # 안허리곡
        px = x + (0 if front else math.copysign(k, x))
        py = y + (math.copysign(k, y) if front else 0)
        return Vector((px, py, z)), front
    N1 = 110; N2 = int(N1*hd/hw) + 10
    bm = bmesh.new(); g = []
    for j in range(N2 + 1):
        g.append([bm.verts.new(surf(-hw + 2*hw*i/N1, -hd + 2*hd*j/N2)[0]) for i in range(N1 + 1)])
    for j in range(N2):
        for i in range(N1):
            f = bm.faces.new((g[j][i], g[j][i+1], g[j+1][i+1], g[j+1][i]))
            cx = -hw + 2*hw*(i + .5)/N1; cy = -hd + 2*hd*(j + .5)/N2
            f.material_index = 0 if surf(cx, cy)[1] else 1
    bm.normal_update()
    for f in bm.faces:
        if abs(f.normal.z) < .35: f.material_index = 2      # 합각 절벽면 = 널벽
    ob = mesh_obj('roof', bm, [M_TILEX, M_TILEY, M_HAP], root)
    s = ob.modifiers.new('s', 'SOLIDIFY'); s.thickness = .3; s.offset = -1
    # 합각벽: x = ±xg 에 세운 세모 널
    zb = surf(xg + .01, 0)[0].z if False else None
    for sgn in (-1, 1):
        n = 28; yb = hd*(1 - TG)
        base = zprof(TG) + RL*t_ridge(1, 1)*0 + .05
        bm = bmesh.new(); pts = []
        for i in range(n + 1):
            y = -yb + 2*yb*i/n
            p, _ = surf(sgn*(xg - .3), y)
            pts.append(bm.verts.new((sgn*(xg - .15), y, max(p.z - .1, base))))
        b0 = bm.verts.new((sgn*(xg - .15), yb, base)); b1 = bm.verts.new((sgn*(xg - .15), -yb, base))
        bm.faces.new(pts + [b0, b1])
        o2 = mesh_obj('hap', bm, M_HAP, root); o2.modifiers.new('s', 'SOLIDIFY').thickness = .1
    # 용마루(양끝 들림) + 흰 줄 + 망와
    RZ = zprof(1)
    def tube(w, h, dz, m):
        bm = bmesh.new(); rings = []; n = 40
        for i in range(n + 1):
            x = -xg + 2*xg*i/n; z = RZ + RL*(abs(x)/xg)**2 + dz
            rings.append([bm.verts.new((x, sy*w/2, z + sz*h/2)) for (sy, sz) in ((-1,-1), (1,-1), (1,1), (-1,1))])
        for i in range(n):
            for k in range(4):
                a, b = rings[i][k], rings[i][(k+1) % 4]; c, d = rings[i+1][(k+1) % 4], rings[i+1][k]
                bm.faces.new((a, b, c, d))
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
        return mesh_obj('ridge', bm, m, root)
    tube(.46, .46, .2, M_RIDGE); tube(.54, .12, -.04, M_MORT)
    for sgn in (-1, 1):
        box(.14, .6, .75, (sgn*(xg + .05), 0, RZ + RL + .45), M_RIDGE, root, rot=(0, -sgn*.3, 0))
    # 내림마루·추녀마루: 합각 아래 모서리에서 처마 모서리까지
    for sx in (-1, 1):
        for sy in (-1, 1):
            p0, _ = surf(sx*(xg + .2), sy*hd*(1 - TG)*.96); p1, _ = surf(sx*(hw - .15), sy*(hd - .15))
            mid = (p0 + p1)/2; d = p1 - p0
            o = box(d.length, .3, .26, (mid.x, mid.y, mid.z + .14), M_RIDGE, root)
            o.rotation_euler = (0, -math.atan2(d.z, math.hypot(d.x, d.y)), math.atan2(d.y, d.x))
def t_ridge(a, b): return 0

# ---------- 한옥 한 채 ----------
# 로컬: 길이 L = x, 깊이 D = y, 정면(마당 쪽) = -y. 바닥 중심이 원점.
def hanok(name, L, D, loc, rz, opens=(), PH=.7):   # opens = 문을 비워 둘 정면 칸 번호(게임에서 드나드는 곳)
    root = empty(name, loc, rz)
    nx = max(3, round(L/3.2)); ny = max(2, round(D/3.2))
    bx, by = L/nx, D/ny
    PAD = 1.0
    CH = 3.0 if D < 10 else 3.8
    box(L + 2*PAD, D + 2*PAD, PH*.5, (0, 0, PH*.25), M_STONE, root)          # 장대석 기단 두 단
    box(L + 2*PAD - .35, D + 2*PAD - .35, PH*.5, (0, 0, PH*.75), M_STONE, root)
    for i in range(3):                                                         # 돌계단
        box(2.8, .42, PH*(i+1)/3, (0, -(D/2 + PAD) - .42*(3-i) + .21, PH*(i+1)/6), M_STONE, root)
    Z0 = PH
    xs = [-L/2 + bx*i for i in range(nx+1)]; ys = [-D/2 + by*j for j in range(ny+1)]
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            if 0 < i < nx and 0 < j < ny: continue
            cyl(.32, .27, .26, (x, y, Z0 + .13), M_STONE, root, v=10)   # 둥근 덤벙주초
            cyl(.18, .155, CH, (x, y, Z0 + .26 + CH/2), M_WOOD, root)    # 기둥(민흘림)
    ZT = Z0 + .26 + CH
    for y in (-D/2, D/2): box(L + .5, .28, .36, (0, y, ZT - .1), M_WOOD, root)
    for x in (-L/2, L/2): box(.28, D + .5, .36, (x, 0, ZT - .1), M_WOOD, root)
    WH = CH - .05; zc = Z0 + .26 + WH/2
    for i in range(nx):                                     # 정면: 머름 + 띠살 분합문 네 짝
        if i in opens: continue
        cx = xs[i] + bx/2; w = bx - .36
        box(w, .12, .6, (cx, -D/2, Z0 + .26 + .3), M_WOOD, root)
        hh = WH - .65; zz = Z0 + .26 + .6 + hh/2
        box(w, .08, hh, (cx, -D/2 + .03, zz), M_HANJI, root)
        for k in range(1, 4): box(.07, .14, hh, (cx - w/2 + w*k/4, -D/2 - .03, zz), M_WOOD, root)
        for k in range(1, 12): box(.024, .06, hh*.96, (cx - w/2 + w*k/12, -D/2 - .06, zz), M_WOODL, root)
        for z in (.18, .52, .84):
            for dz in (-.06, 0, .06): box(w, .06, .024, (cx, -D/2 - .06, zz - hh/2 + hh*z + dz), M_WOODL, root)
    def side(cx, cy, w, ax):                                 # 뒤·옆: 회벽 + 인방 + 작은 살창
        sx, sy = (w - .36, .14) if ax else (.14, w - .36)
        box(sx, sy, WH, (cx, cy, zc), M_PLAST, root)
        for z in (Z0 + .36, Z0 + .26 + WH*.62):
            box(sx if ax else .2, .2 if ax else sy, .15, (cx, cy, z), M_WOOD, root)
        box(sx*.32 if ax else .18, .18 if ax else sy*.32, .6, (cx, cy, Z0 + .26 + WH*.8), M_HANJI, root)
    for i in range(nx): side(xs[i] + bx/2, D/2, bx, True)
    for j in range(ny):
        side(-L/2, ys[j] + by/2, by, False); side(L/2, ys[j] + by/2, by, False)
    if not opens: box(L, PAD - .15, .12, (0, -D/2 - (PAD - .15)/2, Z0 + .46), M_WOODL, root)   # 쪽마루(게임용은 문으로 드나들어서 뺌)
    roof(root, L, D, ZT + .22)
    return root

# ---------- 본채: 모던 통유리 3층 ----------
def bonchae(L, D, loc):
    root = empty('bonchae', loc, 0)
    FH, NF = 4.2, 3
    box(L + 1.0, D + 1.0, .5, (0, 0, .25), M_CONC, root)
    box(L - 4, 3.0, .16, (0, -D/2 - 1.5, .4), M_DECK, root)          # 마당 쪽 나무 데크
    for f in range(NF):
        z0 = .5 + f*FH
        inset = 0 if f < 2 else 2.6                                   # 3층(누마루)은 물러나서 테라스
        Lf = L - (0 if f < 2 else 5); Df = D - inset; yc = inset/2; h = FH - .32
        box(Lf + .9, Df + .9, .32, (0, yc, z0 + FH - .16), M_SLAB, root)
        for (sx, sy, x, y) in [(Lf, .06, 0, yc - Df/2), (Lf, .06, 0, yc + Df/2), (.06, Df, -Lf/2, yc), (.06, Df, Lf/2, yc)]:
            box(sx, sy, h, (x, y, z0 + h/2), M_GLASS, root)
        n = int(Lf/1.6)
        for k in range(n + 1):
            for y in (yc - Df/2 - .04, yc + Df/2 + .04):
                box(.07, .1, h, (-Lf/2 + Lf*k/n, y, z0 + h/2), M_FRAME, root)
        for k in range(6):
            box(.42, .42, h, (-Lf/2 + 2 + (Lf - 4)*k/5, yc + .5, z0 + h/2), M_SLAB, root)
    for k in range(int(L/.6)):                                        # 길 쪽(뒤) 세로 나무 루버
        box(.09, .32, 2*FH - .3, (-L/2 + .3 + k*.6, D/2 + .6, .5 + FH - .15), M_LOUV, root)
    box(5, D*.5, NF*FH + 1.6, (-L/2 + 2.5, D*.22, .5 + (NF*FH + 1.6)/2), M_CONC, root)   # 서쪽 끝 계단·승강기 코어
    box(L - 5 + 3.4, D + 1.6, .36, (0, .6, .5 + NF*FH + .12), M_SLAB, root)             # 얇게 내민 평지붕
    zt = .5 + 2*FH
    box(L - 5, 2.4, .06, (0, -D/2 + 1.3, zt + .03), M_DECK, root)                         # 3층 테라스
    box(L - 5, .04, 1.1, (0, -D/2 + .15, zt + .55), M_GLASS, root)
    box(L - 5, .07, .07, (0, -D/2 + .15, zt + 1.1), M_FRAME, root)
    box(7, 3.4, .26, (6, D/2 + 2.3, .5 + 3.4), M_SLAB, root)                              # 입구 캐노피(길 쪽)
    return root

# ---------- 배치 (보드 1칸 = 0.08m) ----------
bonchae(35.2, 8.8, (0.2, 17.1, 0))
hanok('west_big',   26.0, 15.6, (-24.8,   8.0, 0),  math.pi/2)   # 서쪽 큰 채, 정면 = 동쪽(마당)
hanok('west_small', 17.6,  8.8, (-20.8, -13.4, 0),  math.pi/2)   # 그 아래 붙은 작은 채
hanok('south',      30.3,  8.8, (-2.2,  -17.2, 0),  math.pi)     # 남쪽 긴 채, 정면 = 북쪽
hanok('east',       17.6,  8.8, (21.4,   12.9, 0), -math.pi/2)   # 동쪽 채, 정면 = 서쪽
cyl(6.0, 6.0, .12, (-3.6, -1.6, .06), M_WATER, v=64)              # 노천탕 자리
for (x, y, s) in [(-9.5, 2, 1.2), (2.6, 3, .9), (1.5, -7.2, 1.0), (-8.8, -5.8, .8)]:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=s, location=(x, y, .2)); o = bpy.context.object
    o.scale = (1.3, 1, .55); o.data.materials.append(M_STONE)
bpy.ops.mesh.primitive_plane_add(size=300); bpy.context.object.data.materials.append(M_GRND)

# ---------- 내부 배치 (2026-12-09) ----------
# 구역: 옷 입는 곳 = 본채·동쪽 채 / 수건 구역 = 실내탕(서쪽 작은 채)·사우나동(남쪽 채)·마당 노천탕
# 탈의실은 서쪽 큰 채 하나뿐. 본채 → 탈의실 → (수건 게이트) → 실내탕 또는 마당. 게이트를 지나면 수건, 되돌아 나오면 옷.
M_STEEL = mat('steel', (.78,.79,.80), .3, metal=.8)
M_LOCK  = mat('locker', (.70,.55,.38), .6, 'wood')
M_TOWEL = mat('towel', (.96,.96,.94), .95)
M_GREEN = mat('green', (.30,.85,.45), .4)
M_MIRR  = mat('mirror', (.85,.90,.95), .02, metal=1)
M_TUB   = mat('tub_edge', (.50,.42,.34), .8, 'stone')
M_HOT   = mat('hot', (.30,.55,.55), .05)
M_COLD  = mat('cold', (.35,.60,.80), .05)
M_SAUNA = mat('sauna', (.72,.52,.30), .7, 'wood')
M_RED   = mat('red', (.75,.30,.25), .7)
FZ = .7 + .02          # 한옥 마루 높이
BZ = .5                # 본채 1층 바닥

def gate(x, y, rz, lanes=3):
    """지하철 개찰구 같은 수건 게이트. 통로 방향 = 로컬 y. 통과하면 수건으로 갈아입음."""
    g = empty('towel_gate', (x, y, FZ), rz); W = .75
    for k in range(lanes + 1):
        cx = -lanes*W/2 + k*W
        box(.26, 1.3, 1.0, (cx, 0, .5), M_STEEL, g)
        box(.27, .3, .04, (cx, -.45, 1.02), M_GREEN, g)            # 초록 표시등
        box(.27, .3, .04, (cx, .45, 1.02), M_GREEN, g)
        if k < lanes:
            box(.28, .03, .5, (cx + .13 + .14, 0, .7), M_GLASS, g)    # 유리 날개
    box(lanes*W + .5, .12, .3, (0, 0, 2.55), M_WOOD, g)               # 위 안내판
    for sx in (-1, 1): box(.1, .1, 2.6, (sx*(lanes*W/2 + .25), 0, 1.3), M_WOOD, g)
    box(lanes*W*.8, .13, .16, (0, -.02, 2.55), M_GREEN, g)            # 「수건 받고 들어가기」 불빛 띠
    # 옆 수건 선반
    sh = box(1.0, .5, 1.4, (lanes*W/2 + .9, -.6, .7), M_WOOD, g)
    for z in (.45, .85, 1.25): box(.8, .4, .14, (lanes*W/2 + .9, -.6, z), M_TOWEL, g)
    return g

def tub(x, y, w, d, m, depth=.6):
    box(w + .5, d + .5, .5, (x, y, FZ + .25), M_TUB)
    box(w, d, .1, (x, y, FZ + .48), m)

# 서쪽 큰 채 = 탈의실 (x -32.6~-17, y -5~21)
for (x0, y0, n) in [(-31.6, 18, 9), (-31.6, -1, 4)]:                 # 서쪽 벽 사물함
    for k in range(n):
        box(.6, 1.9, 2.0, (x0, y0 - k*2.0, FZ + 1.0), M_LOCK)
for (cx, cy) in [(-26.5, 12), (-26.5, 4)]:                          # 가운데 사물함 섬 + 양쪽 벤치
    box(1.2, 6.0, 2.0, (cx, cy, FZ + 1.0), M_LOCK)
    for sx in (-1.4, 1.4): box(.5, 5.0, .45, (cx + sx, cy, FZ + .22), M_WOODL)
box(9.0, .7, .85, (-25, 20.0, FZ + .42), M_WOODL)                   # 북쪽 벽 화장대 + 거울
box(9.0, .05, 1.2, (-25, 20.4, FZ + 1.6), M_MIRR)
for k in range(4): box(.4, .4, .6, (-28.4 + k*2.2, 19.3, FZ + .3), M_RED)   # 둥근 의자 대신 작은 의자
box(2.0, .6, .9, (-19.5, 19.2, FZ + .45), M_STEEL)                  # 정수기
# 화장대 위: 드라이기(벽걸이) · 스킨·로션 병 · 빗 꽂힌 파란 소독통
M_BLUE = mat('comb_jar', (.25,.55,.85), .1, trans=.5)
for k in range(4):
    x = -28.4 + k*2.2
    box(.18, .3, .25, (x + .5, 20.25, FZ + 1.25), M_STEEL)            # 드라이기
    for j, c in enumerate([(.95,.85,.70), (.80,.90,.95)]):
        cyl(.05, .05, .22, (x - .5 + j*.15, 19.9, FZ + .96), mat(f'bottle{k}{j}', c, .3))   # 스킨·로션
    cyl(.08, .08, .26, (x, 19.85, FZ + .98), M_BLUE)                  # 빗 소독통
    for j in range(3): box(.02, .02, .2, (x - .03 + j*.03, 19.85, FZ + 1.15), M_RIDGE)   # 빗
# 탈의실 입구 안쪽: 「안 된다더니」 산더미 수건
for k in range(7):
    box(1.6 - k*.12, 1.2 - k*.08, .28, (-19.6, 14.2, FZ + .14 + k*.28), M_TOWEL)
for k in range(5):
    box(1.2 - k*.1, 1.0 - k*.08, .28, (-19.8, 12.6, FZ + .14 + k*.28), M_TOWEL)
gate(-25.0, -3.2, 0)              # 남쪽 끝: 실내탕(서쪽 작은 채)으로
gate(-19.2, 1.5, -math.pi/2)      # 동쪽(마당 쪽): 노천탕으로
# 본채 ↔ 탈의실 문 자리 (본채 서쪽 코어 옆 복도)
box(1.6, .3, 2.4, (-17.2, 17.0, FZ + 1.2), M_WOODL, rot=(0, 0, math.pi/2))

# 서쪽 작은 채 = 실내탕 (x -25.2~-16.4, y -22.2~-4.6)
tub(-20.2, -10.0, 5.0, 4.5, M_HOT)            # 온탕
tub(-20.6, -17.6, 3.2, 3.2, M_COLD)           # 냉탕
for k in range(7):                             # 서쪽 벽 샤워 자리 + 목욕 의자
    y = -6.5 - k*2.1
    box(.2, 1.6, .9, (-24.4, y, FZ + 1.4), M_STEEL); box(.4, .4, .35, (-23.6, y, FZ + .18), M_RED)
    box(.04, .9, .7, (-24.25, y, FZ + 1.4), M_MIRR); box(.3, .3, .2, (-24.1, y + .55, FZ + 2.1), M_STEEL)   # 거울·샤워기
    box(.5, .35, .25, (-23.0, y, FZ + .13), M_STEEL)   # 세숫대야

# 남쪽 채 = 사우나동 (x -17.35~12.95, y -21.6~-12.8)
box(6.0, 5.0, 2.6, (-12.0, -18.0, FZ + 1.3), M_SAUNA)        # 건식 사우나
box(5.0, 5.0, 2.6, (-4.5, -18.0, FZ + 1.3), M_SAUNA)         # 소금방(습식)
box(1.2, .1, 2.0, (-12.0, -15.45, FZ + 1.0), M_GLASS); box(1.2, .1, 2.0, (-4.5, -15.45, FZ + 1.0), M_GLASS)
for k in range(3): box(3.0, 2.0, .4, (3.0 + k*3.4, -18.5, FZ + .2), M_WOODL)    # 휴게 평상
tub(9.5, -15.0, 2.4, 2.0, M_COLD)                             # 사우나 뒤 냉수 바가지 탕

# 동쪽 채 = 매점·휴게 (옷 입는 곳, 본채 동쪽 끝에서 들어감) (x 17~25.8, y 4.1~21.7)
box(.7, 6.0, 1.0, (24.6, 15.5, FZ + .5), M_WOODL)             # 매점 카운터
box(1.0, 2.0, 1.9, (24.8, 9.0, FZ + .95), M_STEEL)            # 바나나우유 냉장고
for (x, y) in [(20.0, 16.5), (20.0, 12.0), (20.0, 7.5)]:     # 좌식 상 + 방석
    box(1.4, 1.0, .35, (x, y, FZ + .18), M_WOOD)
    for sx in (-1, 1): box(.6, .6, .08, (x + sx*1.1, y, FZ + .04), M_RED)
box(.3, 1.6, 2.4, (17.6, 18.0, FZ + 1.2), M_WOODL)            # 본채 ↔ 동쪽 채 문 자리

# 본채 1층 = 로비 (x -17.4~17.8, y 12.7~21.5), 입구는 길 쪽(북)
box(6.0, 1.0, 1.1, (6.0, 18.6, BZ + .55), M_WOODL)            # 카운터 (동네 목욕탕풍)
box(3.0, .9, 1.1, (-10.5, 16.0, BZ + .55), M_WOODL)            # 수건 나눠주는 곳 (탈의실 가는 길목): 한 사람 두 장
for k in range(4): box(.6, .5, .12, (-11.4 + k*.6, 16.0, BZ + 1.16), M_TOWEL)
box(.8, .5, 1.6, (2.0, 20.6, BZ + .8), M_STEEL)               # 셀프 체크인 키오스크 둘
box(.8, .5, 1.6, (10.0, 20.6, BZ + .8), M_STEEL)
for k in range(6): box(1.0, .5, 1.6, (11.8 + k*1.05, 21.0, BZ + .8), M_LOCK)   # 신발장
for (x, y) in [(-6, 15.5), (-1, 15.5), (-6, 18.8)]:           # 라운지 소파
    box(2.6, .9, .45, (x, y, BZ + .23), M_DECK)

# ---------- 하늘·해·카메라 ----------
w = bpy.data.worlds.new('w'); sc.world = w
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.60, .72, .88, 1); bg.inputs['Strength'].default_value = .75
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(48), 0, math.radians(150))); bpy.context.object.data.energy = 3.4
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('SAMPLES', 28))
sc.render.resolution_x, sc.render.resolution_y = 1280, 760
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); sc.camera = cam
def shot(name, loc, target, lens):
    cam.location = loc; d = Vector(target) - Vector(loc)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
    sc.render.filepath = f'{OUT}/nogon_{name}.png'; bpy.ops.render.render(write_still=True)
SHOTS = os.environ.get('SHOTS', 'aerial,hanok,bonchae,plan,cut').split(',')
if 'aerial' in SHOTS: shot('aerial',  (40, -54, 46), (-3, 1, 0), 30)      # 빠진 남동 모서리 쪽에서 내려다보기
if 'hanok' in SHOTS: shot('hanok',   (8, -3, 2.0), (-16, -17, 5.5), 24)  # 마당에서 본 작은 채·남쪽 채
if 'bonchae' in SHOTS: shot('bonchae', (10, -9, 2.4), (2, 17, 7.5), 22)  # 마당에서 본 본채
# 평면도·잘라 본 모습: 지붕과 위층(바닥에서 3.9m 위에서 시작하는 물체)을 숨김
def lowest(o):
    return min((o.matrix_world @ Vector(c)).z for c in o.bound_box) if o.type == 'MESH' else 0
hidden = [o for o in bpy.data.objects if o.type == 'MESH' and lowest(o) > 3.7]
for o in hidden: o.hide_render = True
if 'plan' in SHOTS:
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 66
    cam.location = (-3.5, 0, 80); cam.rotation_euler = (0, 0, 0)
    sc.render.resolution_x, sc.render.resolution_y = 1400, 1100
    sc.render.filepath = f'{OUT}/nogon_plan.png'; bpy.ops.render.render(write_still=True)
    cam.data.type = 'PERSP'; sc.render.resolution_x, sc.render.resolution_y = 1280, 760
if 'cut' in SHOTS: shot('cut', (-6, -16, 22), (-24, 4, 0), 24)      # 탈의실·게이트·실내탕을 위에서 비스듬히
for o in hidden: o.hide_render = False
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/nogon.blend')
print('done')
