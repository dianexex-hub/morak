# 모락 NEXT — 나무·석등 모형 (Blender 5.3)
# 한 파일(nature.glb)에 물체 4개: maple(단풍나무) · pine(소나무, 뒷산 숲) · lantern(석등 몸) · lantern_glow(석등 불창)
# 모두 한 장의 구운 텍스처(질감·그늘만, 색조는 게임 실시간 조명)를 같이 씀 → 게임에서 종류마다 InstancedMesh 하나(그리기 1번).
# 좌표: three(x, y, z) = blender(x, -z, y). 각 물체의 원점은 밑바닥 가운데.
# 사용: /home/claude/bvenv/bin/python next/tools/nature.py -- /home/claude/out
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, noise, Matrix

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
os.makedirs(OUT, exist_ok=True)
TEX = 2048
random.seed(5)
# 치수 (게임 s=1 기준, m)
MAPLE_H = 4.6     # 예전 단풍: 줄기 2.2 + 잎 덩어리 ~4.4
PINE_H = 8.0      # 예전 뒷산 소나무: 높이 8 원뿔
LANT_H = 1.3      # 새 석등(눈 구경 석등): 꼭대기 ~1.3, 불빛 높이 LANT_FIRE

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection

def mat_noise(name, c, nscale=6, var=.25, c2=None, mix_scale=1.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    N = m.node_tree.nodes; L = m.node_tree.links; bsdf = N['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = .9
    for k in ('Specular IOR Level', 'Specular'):
        if k in bsdf.inputs: bsdf.inputs[k].default_value = 0.0
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = nscale; nz.inputs['Detail'].default_value = 8
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (c[0]*(1-var), c[1]*(1-var), c[2]*(1-var), 1)
    ramp.color_ramp.elements[1].color = (min(1, c[0]*(1+var)), min(1, c[1]*(1+var)), min(1, c[2]*(1+var)), 1)
    L.new(nz.outputs['Fac'], ramp.inputs['Fac']); out = ramp.outputs['Color']
    if c2:  # 큰 얼룩으로 두 번째 색 섞기 (잎 색 변화)
        nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = mix_scale
        L.new(tc.outputs['Object'], nz2.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .45; mr.inputs['From Max'].default_value = .62
        L.new(nz2.outputs['Fac'], mr.inputs['Value'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['B'].default_value = (*c2, 1)
        L.new(mr.outputs['Result'], mx.inputs['Factor']); L.new(out, mx.inputs['A']); out = mx.outputs['Result']
    L.new(out, bsdf.inputs['Base Color'])
    return m

M_BARK  = mat_noise('bark', (0.22, 0.15, 0.10), 14, .35)
M_PBARK = mat_noise('pine_bark', (0.26, 0.17, 0.12), 10, .3)
M_MAPLE = mat_noise('maple_leaf', (0.92, 0.22, 0.06), 9, .22, c2=(1.0, 0.56, 0.08), mix_scale=1.2)
M_PINE  = mat_noise('pine_leaf', (0.09, 0.20, 0.12), 11, .35, c2=(0.13, 0.25, 0.11), mix_scale=1.0)
M_POT = bpy.data.materials.new('plant_pot'); M_SOIL = bpy.data.materials.new('plant_soil'); M_PLEAF = bpy.data.materials.new('plant_leaf')
M_STONE = mat_noise('lantern_stone', (0.76, 0.73, 0.67), 7, .18, c2=(0.52, 0.56, 0.40), mix_scale=2.2)
M_GLOW  = bpy.data.materials.new('glow')

def new_obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o); return o

def lump(bm, center, r, sq=1.0, seed=0, amp=.28, sub=2):
    """울퉁불퉁한 덩어리 (잎 뭉치)"""
    g = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)['verts']
    off = Vector((seed*3.7, seed*1.3, seed*2.9))
    for v in g:
        d = v.co.normalized(); n = noise.noise(d*2.2 + off)
        v.co = Vector((d.x*r, d.y*r, d.z*r*sq)) * (1 + amp*n) + Vector(center)
    return g

def tube(bm, p0, p1, r0, r1, seg=7):
    """두 점을 잇는 원통 (가지·줄기)"""
    p0 = Vector(p0); p1 = Vector(p1); ax = (p1-p0); L = ax.length; ax.normalize()
    g = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=L)['verts']
    rot = Vector((0, 0, 1)).rotation_difference(ax).to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=Matrix.Translation((p0+p1)/2) @ rot, verts=g)
    return g

def assign(o, mats_by_face):
    for m in dict.fromkeys(mats_by_face): o.data.materials.append(m)
    idx = {m: i for i, m in enumerate(o.data.materials)}
    for p, m in zip(o.data.polygons, mats_by_face): p.material_index = idx[m]

# ---------- 공통: 굽은 원통(sweep) — 반지름을 점마다 줄 수 있음 ----------
def sweep_to(bm, pts, radii, seg=7, cap=True):
    rings = []; n = len(pts)
    for i, p in enumerate(pts):
        p = Vector(p); t = (Vector(pts[min(i+1, n-1)]) - Vector(pts[max(i-1, 0)])).normalized()
        q = Vector((0, 0, 1)).rotation_difference(t); r = radii[i]
        rings.append([bm.verts.new(p + q @ Vector((math.cos(j*2*math.pi/seg)*r, math.sin(j*2*math.pi/seg)*r, 0))) for j in range(seg)])
    for A, B in zip(rings, rings[1:]):
        for j in range(seg): bm.faces.new((A[j], A[(j+1) % seg], B[(j+1) % seg], B[j]))
    if cap: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])

def bez(p0, p1, p2, n):
    """2차 곡선 점 n개"""
    p0, p1, p2 = Vector(p0), Vector(p1), Vector(p2)
    return [(1-t)**2*p0 + 2*(1-t)*t*p1 + t*t*p2 for t in [i/(n-1) for i in range(n)]]

def mat_bark(name, c, c2, stretch=6.0, scale=9):
    """세로 홈이 있는 껍질 (z로 길게 늘인 잡음 두 겹)"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    N = m.node_tree.nodes; L = m.node_tree.links; bsdf = N['Principled BSDF']; bsdf.inputs['Roughness'].default_value = .95
    for k in ('Specular IOR Level', 'Specular'):
        if k in bsdf.inputs: bsdf.inputs[k].default_value = 0.0
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 1/stretch)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale*2.2; nz.inputs['Detail'].default_value = 6; L.new(mp.outputs['Vector'], nz.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .38; ramp.color_ramp.elements[1].position = .62
    ramp.color_ramp.elements[0].color = (*[x*.45 for x in c], 1); ramp.color_ramp.elements[1].color = (*c, 1)
    L.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 3; L.new(tc.outputs['Object'], nz2.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['B'].default_value = (*c2, 1)
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .45; mr.inputs['From Max'].default_value = .65
    L.new(nz2.outputs['Fac'], mr.inputs['Value']); L.new(mr.outputs['Result'], mx.inputs['Factor']); L.new(ramp.outputs['Color'], mx.inputs['A'])
    L.new(mx.outputs['Result'], bsdf.inputs['Base Color'])
    return m

def mat_leaf(name, c1, c2, c3, scale=9, fine=40):
    """잎 뭉치: 큰 얼룩으로 색 세 가지 + 잔 잎 알갱이(어두운 틈) """
    m = bpy.data.materials.new(name); m.use_nodes = True
    N = m.node_tree.nodes; L = m.node_tree.links; bsdf = N['Principled BSDF']; bsdf.inputs['Roughness'].default_value = .9
    for k in ('Specular IOR Level', 'Specular'):
        if k in bsdf.inputs: bsdf.inputs[k].default_value = 0.0
    tc = N.new('ShaderNodeTexCoord')
    a = N.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = scale*.16; a.inputs['Detail'].default_value = 3; L.new(tc.outputs['Object'], a.inputs['Vector'])
    r1 = N.new('ShaderNodeValToRGB'); r1.color_ramp.elements[0].position = .38; r1.color_ramp.elements[1].position = .62
    r1.color_ramp.elements[0].color = (*c1, 1); r1.color_ramp.elements[1].color = (*c2, 1); L.new(a.outputs['Fac'], r1.inputs['Fac'])
    b = N.new('ShaderNodeTexNoise'); b.inputs['Scale'].default_value = scale*.5; b.inputs['Detail'].default_value = 4; L.new(tc.outputs['Object'], b.inputs['Vector'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .5; mr.inputs['From Max'].default_value = .66; L.new(b.outputs['Fac'], mr.inputs['Value'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['B'].default_value = (*c3, 1)
    L.new(mr.outputs['Result'], mx.inputs['Factor']); L.new(r1.outputs['Color'], mx.inputs['A'])
    f = N.new('ShaderNodeTexVoronoi'); f.inputs['Scale'].default_value = fine; L.new(tc.outputs['Object'], f.inputs['Vector'])   # 잎 알갱이
    fr = N.new('ShaderNodeValToRGB'); fr.color_ramp.elements[0].position = .0; fr.color_ramp.elements[1].position = .55
    fr.color_ramp.elements[0].color = (.55, .55, .55, 1); fr.color_ramp.elements[1].color = (1.08, 1.08, 1.08, 1); L.new(f.outputs['Distance'], fr.inputs['Fac'])
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    L.new(mx.outputs['Result'], mul.inputs['A']); L.new(fr.outputs['Color'], mul.inputs['B'])
    L.new(mul.outputs['Result'], bsdf.inputs['Base Color'])
    return m

M_BARK  = mat_bark('bark', (0.30, 0.20, 0.13), (0.22, 0.17, 0.13), 7, 9)
M_PBARK = mat_bark('pine_bark', (0.36, 0.20, 0.13), (0.24, 0.15, 0.10), 9, 7)
M_MAPLE = mat_leaf('maple_leaf', (0.80, 0.14, 0.04), (1.0, 0.45, 0.07), (1.0, 0.72, 0.12), 9, 38)
M_PINE  = mat_leaf('pine_leaf', (0.05, 0.17, 0.10), (0.11, 0.26, 0.12), (0.17, 0.30, 0.10), 8, 46)
M_BAMB  = mat_leaf('bamboo_leaf', (0.20, 0.40, 0.10), (0.34, 0.55, 0.14), (0.55, 0.62, 0.16), 7, 30)
M_BCULM = mat_noise('bamboo_culm', (0.45, 0.58, 0.22), 14, .22, c2=(0.62, 0.68, 0.30), mix_scale=2.0)
M_STONE = mat_noise('lantern_stone', (0.76, 0.73, 0.67), 7, .18, c2=(0.52, 0.56, 0.40), mix_scale=2.2)
M_GLOW  = bpy.data.materials.new('glow')

def spiky(bm, g, lo=.88, hi=1.2):
    """잎 뭉치 윤곽: 꼭짓점을 번갈아 안·밖으로 → 들쭉날쭉(잎 끝)"""
    c = sum((v.co for v in g), Vector()) / len(g)
    for i, v in enumerate(sorted(g, key=lambda v: (round(v.co.x, 3), round(v.co.y, 3), round(v.co.z, 3)))):
        k = hi if (i*7 + int(abs(v.co.x)*13)) % 3 == 0 else lo
        v.co = c + (v.co - c)*k

# ---------- 단풍나무 (줄기 뿌리 퍼짐 + 굽은 큰 가지 5 + 곁가지 + 잎 구름 층층이) ----------
def build_maple():
    bm = bmesh.new(); fm = []
    def add(n0, m): fm.extend([m]*(len(bm.faces)-n0))
    rnd = random.Random(11)
    # 줄기: 밑이 퍼지고(.30→.13) 살짝 굽음
    n0 = len(bm.faces)
    tp = bez((0, 0, 0), (.12, -.05, 1.0), (.06, .04, 1.95), 11)
    sweep_to(bm, tp, [.30 - .17*(i/10)**.6 if i else .32 for i in range(11)], 9); add(n0, M_BARK)
    # 뿌리 발(바닥 쪽 3개 옆으로 낮게)
    for k in range(4):
        a = k*math.pi/2 + .5; n0 = len(bm.faces)
        sweep_to(bm, bez((0, 0, .25), (math.cos(a)*.22, math.sin(a)*.22, .08), (math.cos(a)*.46, math.sin(a)*.46, -.02), 4), [.10, .08, .06, .04], 5); add(n0, M_BARK)
    # 큰 가지 5개 + 곁가지 2개씩
    tips = []
    for k in range(5):
        a = k*2*math.pi/5 + .4; zb = 1.45 + .12*k
        base = Vector((.07, .0, zb)); ln = 1.25 + .25*(k % 2)
        mid = base + Vector((math.cos(a)*ln*.45, math.sin(a)*ln*.45, .55)); tip = base + Vector((math.cos(a)*ln, math.sin(a)*ln, 1.15 + .15*(k % 3)))
        n0 = len(bm.faces); sweep_to(bm, bez(base, mid, tip, 6), [.12 - .07*i/5 for i in range(6)], 6); add(n0, M_BARK); tips.append(tip)
        for j in (-1, 1):
            a2 = a + j*.7; p2 = mid + Vector((math.cos(a2)*.55, math.sin(a2)*.55, .55 + .1*j))
            n0 = len(bm.faces); sweep_to(bm, bez(mid, mid + Vector((math.cos(a2)*.3, math.sin(a2)*.3, .35)), p2, 4), [.055, .04, .03, .02], 5); add(n0, M_BARK); tips.append(p2)
    n0 = len(bm.faces); sweep_to(bm, bez((.06, .04, 1.9), (.05, .1, 2.5), (.0, .1, 3.05), 5), [.11, .08, .06, .045, .03], 6); add(n0, M_BARK); tips.append(Vector((0, .1, 3.15)))
    # 잎 구름: 가지 끝마다 납작한 덩어리 2~3개 + 위쪽 덩어리 (높이 4.6)
    cl = []
    for t in tips:
        cl.append((t + Vector((rnd.uniform(-.15, .15), rnd.uniform(-.15, .15), .22)), rnd.uniform(.55, .78), .62))
        cl.append((t + Vector((rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), .55)), rnd.uniform(.42, .6), .7))
    cl += [(Vector((0, .05, 3.5)), .85, .8), (Vector((.45, -.3, 3.85)), .6, .75), (Vector((-.4, .3, 4.0)), .55, .75)]
    for i, (c, r, sq) in enumerate(cl):
        n0 = len(bm.faces)
        g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)['verts']
        off = Vector((i*3.7, i*1.3, i*2.9))
        for v in g:
            d = v.co.normalized(); n = noise.noise(d*1.6 + off)
            v.co = Vector((d.x*r, d.y*r, d.z*r*sq))*(1 + .22*n) + Vector(c)
        spiky(bm, g, .84, 1.22); add(n0, M_MAPLE)
    o = new_obj('maple', bm); assign(o, fm)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---------- 소나무 (층층이 처진 가지 부채 · 들쭉날쭉 끝 · 굵은 줄기와 가지 밑동) ----------
def build_pine(name='pine', tiers=7, spikes=11, trunk_vis=1.0):
    bm = bmesh.new(); fm = []
    rnd = random.Random(3 if name == 'pine' else 8)
    def add(n0, m): fm.extend([m]*(len(bm.faces)-n0))
    n0 = len(bm.faces)
    NP = 5 if name == 'pine' else 9   # 먼 뒷산 소나무는 줄기도 가볍게
    tp = bez((0, 0, 0), (.05, .03, PINE_H*.5), (0, 0, PINE_H*.97), NP)
    sweep_to(bm, tp, [.30 - .26*(i/(NP-1))**.7 if i else .34 for i in range(NP)], 5 if name == 'pine' else 7); add(n0, M_PBARK)
    for t in range(tiers):
        f = t/(tiers-1)
        z0 = PINE_H*(.14 + .70*f); r = 2.35*(1-.78*f) + .12; h = PINE_H*(.27 - .10*f)
        ring = []; ph = rnd.uniform(0, 6.28)
        top = bm.verts.new((0, 0, z0 + h))
        base = []
        for k in range(spikes*2):
            a = ph + k*math.pi/spikes; tip = (k % 2 == 0)
            rr = r*(1.0 + .18*noise.noise(Vector((math.cos(a)*2, math.sin(a)*2, t*1.7)))) if tip else r*.62
            zz = z0 - (.34*(1-f*.5) if tip else -.04) - (.12 if tip and k % 4 == 0 else 0)
            base.append(bm.verts.new((math.cos(a)*rr, math.sin(a)*rr, zz)))
        # 가지 부채 느낌: 윗면을 한 번 꺾어(중간 고리) 처지게
        mid = [bm.verts.new((v.co.x*.52, v.co.y*.52, z0 + h*.52 + (.0 if k % 2 == 0 else .08))) for k, v in enumerate(base)]
        n0 = len(bm.faces)
        for k in range(spikes*2):
            k2 = (k+1) % (spikes*2)
            bm.faces.new((base[k], base[k2], mid[k2], mid[k]))
            bm.faces.new((mid[k], mid[k2], top))
        if t == 0:   # 맨 아래 단만 밑면 닫음(나머지는 아래 단에 가려짐)
            ctr = bm.verts.new((0, 0, z0 + .05))
            for k in range(spikes*2): bm.faces.new((base[(k+1) % (spikes*2)], base[k], ctr))
        add(n0, M_PINE)
    o = new_obj(name, bm); assign(o, fm)
    for p in o.data.polygons: p.use_smooth = False
    return o

# ---------- 대나무 한 포기 (마디 있는 대 8~9대 + 휘어진 잎 가지) ----------
BAMBOO_H = 6.2
def build_bamboo():
    bm = bmesh.new(); fm = []
    rnd = random.Random(21)
    def add(n0, m): fm.extend([m]*(len(bm.faces)-n0))
    culms = 7
    for c in range(culms):
        a = c*2.4 + rnd.uniform(-.3, .3); d = .12 + .38*rnd.random()
        bx, by = math.cos(a)*d, math.sin(a)*d
        H = BAMBOO_H*rnd.uniform(.72, 1.05); lean = rnd.uniform(.0, .22); la = a + rnd.uniform(-.8, .8)
        npt = 7
        pts = []; rad = []
        for i in range(npt):
            t = i/(npt-1)
            pts.append((bx + math.cos(la)*lean*t*t*H, by + math.sin(la)*lean*t*t*H, H*t))
        # 마디: 점마다 두 번씩(살짝 불룩)
        P = []; R = []
        r0 = .055
        for i, p in enumerate(pts):
            rr = r0*(1 - .35*i/(npt-1))
            if i == 0: P.append(p); R.append(rr); continue
            q = (Vector(p) + Vector(pts[i-1]))/2
            P += [tuple(Vector(pts[i-1]) + (Vector(p)-Vector(pts[i-1]))*.93), p]; R += [rr*.92, rr*1.22]
        n0 = len(bm.faces); sweep_to(bm, P, R, 5); add(n0, M_BCULM)
        # 잎 가지: 위쪽 3마디에서 휘어 나감, 가지마다 잎 5장(납작한 마름모)
        for i in range(npt-3, npt):
            base = Vector(pts[i]); 
            for b in range(2):
                ba = rnd.uniform(0, 6.28); ln = rnd.uniform(.55, .95)*(.7 + .3*i/(npt-1))
                end = base + Vector((math.cos(ba)*ln, math.sin(ba)*ln, -.12 - .15*rnd.random()))
                n0 = len(bm.faces); sweep_to(bm, bez(base, base + Vector((math.cos(ba)*ln*.5, math.sin(ba)*ln*.5, .12)), end, 3), [.012, .009, .006], 3, cap=False); add(n0, M_BCULM)
                for lf in range(3):
                    t = .45 + .2*lf; pp = Vector(bez(base, base + Vector((math.cos(ba)*ln*.5, math.sin(ba)*ln*.5, .12)), end, 9)[int(t*8)])
                    for side in (-1, 1):
                        la2 = ba + side*rnd.uniform(.5, 1.0); L = rnd.uniform(.32, .46); W = .045
                        d = Vector((math.cos(la2), math.sin(la2), -.22)).normalized(); nrm = Vector((-d.y, d.x, 0)).normalized()
                        v0 = bm.verts.new(pp); v1 = bm.verts.new(pp + d*L*.45 + nrm*W); v2 = bm.verts.new(pp + d*L); v3 = bm.verts.new(pp + d*L*.45 - nrm*W)
                        w = [bm.verts.new(v.co + Vector((0, 0, .002))) for v in (v0, v1, v2, v3)]
                        n0 = len(bm.faces); bm.faces.new((v0, v1, v2, v3)); bm.faces.new((w[3], w[2], w[1], w[0])); add(n0, M_BAMB)
    o = new_obj('bamboo', bm); assign(o, fm)
    for p in o.data.polygons: p.use_smooth = False
    return o

# ---------- 낮은 덤불 (마당 화단용, 가로 약 1.4m · 높이 약 1.1m) ----------
M_BUSH = mat_leaf('bush_leaf', (0.07, 0.22, 0.09), (0.16, 0.34, 0.12), (0.30, 0.45, 0.14), 7, 34)
def build_bush():
    bm = bmesh.new(); rnd = random.Random(31)
    cl = [((0, 0, .46), .62, .78), ((-.42, .08, .40), .46, .8), ((.44, -.06, .42), .48, .8), ((.1, .3, .42), .4, .8), ((-.1, -.3, .40), .4, .8), ((0, 0, .85), .42, .8), ((-.3, -.1, .7), .34, .8), ((.3, .1, .72), .34, .8)]
    for i, (c, r, sq) in enumerate(cl):
        g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)['verts']; off = Vector((i*2.3, i*1.7, i*3.1))
        for v in g:
            d = v.co.normalized(); n = noise.noise(d*1.6 + off)
            v.co = Vector((d.x*r, d.y*r*.9, d.z*r*sq))*(1 + .2*n) + Vector(c)
        spiky(bm, g, .86, 1.2)
    o = new_obj('bush', bm); o.data.materials.append(M_BUSH)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---------- 화분 식물 (로비·엘리베이터 앞: 흰 화분 + 휘어진 큰 잎, 높이 약 1.5m) ----------
def build_plant():
    bm = bmesh.new(); fm = []; rnd = random.Random(41)
    def add(n0, m): fm.extend([m]*(len(bm.faces)-n0))
    n0 = len(bm.faces)   # 화분: 둥근 몸통 + 도톰한 입술 + 흙
    sweep_to(bm, [(0, 0, 0), (0, 0, .03), (0, 0, .5), (0, 0, .58), (0, 0, .6)], [.20, .26, .34, .37, .30], 12); add(n0, M_POT)
    n0 = len(bm.faces); sweep_to(bm, [(0, 0, .55), (0, 0, .57)], [.31, .31], 10); add(n0, M_SOIL)
    for k in range(9):
        a = k*2.4 + rnd.uniform(-.2, .2); up = rnd.uniform(.85, 1.15) if k < 4 else rnd.uniform(.45, .75)
        ln = rnd.uniform(.7, 1.0) if k < 4 else rnd.uniform(.55, .8); W = rnd.uniform(.17, .22)
        base = Vector((math.cos(a)*.06, math.sin(a)*.06, .57)); out = Vector((math.cos(a), math.sin(a), 0))
        pts = [base + out*ln*(.55*t + .35*t*t) + Vector((0, 0, up*(1.25*t - .55*t*t)*ln*.9)) for t in [i/5 for i in range(6)]]
        side = Vector((-out.y, out.x, 0))
        L = []; R = []; L2 = []; R2 = []
        for i, p in enumerate(pts):
            t = i/5; w = W*(math.sin(math.pi*(.12 + .88*t))**.8)*(1.0 if i else .15)
            L.append(bm.verts.new(p + side*w)); R.append(bm.verts.new(p - side*w))
            L2.append(bm.verts.new(p + side*w + Vector((0, 0, .003)))); R2.append(bm.verts.new(p - side*w + Vector((0, 0, .003))))
        n0 = len(bm.faces)
        for i in range(5):
            bm.faces.new((L[i], R[i], R[i+1], L[i+1])); bm.faces.new((L2[i+1], R2[i+1], R2[i], L2[i]))
        add(n0, M_PLEAF)
    o = new_obj('plant', bm); assign(o, fm)
    for p in o.data.polygons: p.use_smooth = False
    return o

# ---------- 석등 (2026-12-06 새 디자인: 눈 구경 석등 · 다리 셋 · 육각 · 넓은 삿갓 지붕 · 창호지 창) ----------
LANT_FIRE = .74   # 불빛 높이(게임 nx-load.js NX_LANT_Y와 같게)
def mat_stone_moss():
    """위를 보는 면에 이끼가 끼는 돌 (지붕 윗면·받침 위)"""
    m = bpy.data.materials.new('lantern_stone'); m.use_nodes = True
    N = m.node_tree.nodes; L = m.node_tree.links; bsdf = N['Principled BSDF']; bsdf.inputs['Roughness'].default_value = .95
    for k in ('Specular IOR Level', 'Specular'):
        if k in bsdf.inputs: bsdf.inputs[k].default_value = 0.0
    tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 9; nz.inputs['Detail'].default_value = 10
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    st = N.new('ShaderNodeValToRGB'); st.color_ramp.elements[0].color = (.50, .48, .44, 1); st.color_ramp.elements[1].color = (.80, .77, .71, 1)
    L.new(nz.outputs['Fac'], st.inputs['Fac'])
    nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 5; nz2.inputs['Detail'].default_value = 6
    L.new(tc.outputs['Object'], nz2.inputs['Vector'])
    mo = N.new('ShaderNodeValToRGB'); mo.color_ramp.elements[0].color = (.20, .30, .12, 1); mo.color_ramp.elements[1].color = (.42, .52, .22, 1)
    L.new(nz2.outputs['Fac'], mo.inputs['Fac'])
    geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sep.inputs['Vector'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .45; mr.inputs['From Max'].default_value = .85
    L.new(sep.outputs['Z'], mr.inputs['Value'])
    nz3 = N.new('ShaderNodeTexNoise'); nz3.inputs['Scale'].default_value = 3.5; L.new(tc.outputs['Object'], nz3.inputs['Vector'])
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(mr.outputs['Result'], mul.inputs[0])
    mr2 = N.new('ShaderNodeMapRange'); mr2.inputs['From Min'].default_value = .38; mr2.inputs['From Max'].default_value = .58
    L.new(nz3.outputs['Fac'], mr2.inputs['Value']); L.new(mr2.outputs['Result'], mul.inputs[1])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(mul.outputs['Value'], mx.inputs['Factor'])
    L.new(st.outputs['Color'], mx.inputs['A']); L.new(mo.outputs['Color'], mx.inputs['B'])
    L.new(mx.outputs['Result'], bsdf.inputs['Base Color'])
    return m
M_LSTONE = mat_stone_moss()

def build_lantern():
    bm = bmesh.new()
    def hexa(z0, z1, r0, r1, seg=6):
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=z1-z0)['verts']
        bmesh.ops.translate(bm, vec=(0, 0, (z0+z1)/2), verts=g); return g
    # 다리 셋: 위에서 바깥으로 휘어 내려옴 (세 마디)
    def sweep(pts, r0, r1, seg=8):
        """곡선을 따라 매끈한 원통 (마디 없이)"""
        rings = []; n = len(pts)
        for i, p in enumerate(pts):
            p = Vector(p); t = (Vector(pts[min(i+1, n-1)]) - Vector(pts[max(i-1, 0)])).normalized()
            q = Vector((0, 0, 1)).rotation_difference(t); r = r0 + (r1-r0)*i/(n-1)
            rings.append([bm.verts.new(p + q @ Vector((math.cos(j*2*math.pi/seg)*r, math.sin(j*2*math.pi/seg)*r, 0))) for j in range(seg)])
        for A, B in zip(rings, rings[1:]):
            for j in range(seg): bm.faces.new((A[j], A[(j+1) % seg], B[(j+1) % seg], B[j]))
        bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    # 다리 셋: 위에서 바깥으로 둥글게 휘어 내려옴
    for k in range(3):
        a = k*2*math.pi/3 + math.pi/6
        pts = []
        for i in range(9):
            t = i/8; r = .14 + .28*math.sin(t*math.pi/2); z = .47*(1-t)**1.15
            pts.append((math.cos(a)*r, math.sin(a)*r, z))
        sweep(pts, .052, .066)
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.09, radius2=.075, depth=.04)['verts']   # 발
        bmesh.ops.translate(bm, vec=(math.cos(a)*.42, math.sin(a)*.42, .02), verts=g)
    hexa(.44, .53, .30, .33)        # 중대(받침)
    hexa(.53, .56, .25, .25)
    # 화대(불 칸): 모서리 기둥 6개 + 위아래 테
    R = .22
    for k in range(6):
        a = k*math.pi/3
        g = bmesh.ops.create_cube(bm, size=1)['verts']
        bmesh.ops.scale(bm, vec=(.05, .05, .30), verts=g)
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 4, 'Z'), verts=g)
        bmesh.ops.translate(bm, vec=(math.cos(a)*R, math.sin(a)*R, .71), verts=g)
    # 창살(가로 하나·세로 하나씩, 창마다) — 창호지 앞에 얇은 돌살
    for k in range(6):
        a = k*math.pi/3 + math.pi/6; rr = R*math.cos(math.pi/6) + .004
        for (sx, sz, dz) in ((.20, .018, .065), (.20, .018, -.065), (.02, .27, 0.0)):
            g = bmesh.ops.create_cube(bm, size=1)['verts']
            bmesh.ops.scale(bm, vec=(.016, sx, sz), verts=g)
            bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 4, 'Z'), verts=g)
            bmesh.ops.translate(bm, vec=(math.cos(a)*rr, math.sin(a)*rr, .71+dz), verts=g)
    hexa(.86, .89, .27, .28)        # 위 테
    # 삿갓 지붕: 아래는 평평, 처마는 두툼, 위로 완만하게 솟고 귀퉁이가 살짝 들림
    g = hexa(.89, .935, .58, .62)       # 처마: 얇게
    for v in g:
        if math.hypot(v.co.x, v.co.y) > .5: v.co.z += .06   # 귀퉁이 들림
    g = hexa(.935, 1.12, .62, .13)
    for v in g:
        if v.co.z < 1.0: v.co.z += .06
    hexa(1.13, 1.17, .13, .11)
    # 보주(양파 모양)
    g = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=7, radius=.085)['verts']
    for v in g:
        if v.co.z > 0: v.co.z *= 1.35 - .0*v.co.z; v.co.x *= 1 - v.co.z*2.2; v.co.y *= 1 - v.co.z*2.2
    bmesh.ops.translate(bm, vec=(0, 0, 1.24), verts=g)
    # 오래된 돌처럼 살짝 울퉁불퉁
    for v in bm.verts:
        n = noise.noise(v.co*7.0); v.co += Vector((n*.006, noise.noise(v.co*7+Vector((5,1,2)))*.006, 0))
    o = new_obj('lantern', bm); o.data.materials.append(M_LSTONE)
    md = o.modifiers.new('bv', 'BEVEL'); md.width = .014; md.segments = 1; md.limit_method = 'ANGLE'
    # 창호지(따로: 게임에서 밤에 켜지는 재질) — 육각 기둥 안쪽
    bm = bmesh.new(); hexa(.575, .855, R*.98, R*.98)
    for f in bm.faces: f.smooth = False
    gl = new_obj('lantern_glow', bm); gl.data.materials.append(M_GLOW)
    return o, gl

maple = build_maple(); pine = build_pine('pine', 5, 6); pinehi = build_pine('pine_hi', 9, 14); bamboo = build_bamboo(); bush = build_bush(); plant = build_plant(); lant, glow = build_lantern()
# 굽기 동안 서로 그늘이 안 지게 떨어뜨려 놓음
maple.location = (0, 0, 0); pine.location = (14, 0, 0); pinehi.location = (28, 0, 0); bamboo.location = (-14, 0, 0); bush.location = (-22, 0, 0); plant.location = (-30, 0, 0); lant.location = (-8, 0, 0); glow.location = (-8, 0, 0)
ALL = (maple, pine, pinehi, bamboo, bush, plant, lant)
BAKED = (maple, pine, pinehi, bush, lant)   # 대나무는 굽지 않고 색 칸(팔레트)만 씀 — 잎 하나하나가 작은 조각이라 굽기엔 낭비
for o in ALL:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    print(o.name, 'tris', sum(len(p.vertices)-2 for p in o.data.polygons))

# ---------- UV (세 물체를 한 장에) + 굽기 ----------
bpy.ops.object.select_all(action='DESELECT')
for o in BAKED: o.select_set(True)
bpy.context.view_layer.objects.active = maple
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(55), island_margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')
# 텍스처 자리 나누기: 멀리서 보는 소나무는 작게, 가까이 보는 석등은 크게
for o, k in ((pine, .5), (pinehi, .9), (lant, 1.8), (maple, 1.2), (bush, .8)):
    for d in o.data.uv_layers.active.data: d.uv *= k
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True, margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')
for o in BAKED:   # 오른쪽·위 가장자리 6%는 색 칸(팔레트) 자리로 비움
    for d in o.data.uv_layers.active.data: d.uv *= .93
# 대나무 색 칸: 대 = (.955,.975), 잎 4가지 = (.955~.995, .995)
PAL_CULM = (.58, .74, .28); PAL_LEAF = [(.26, .52, .10), (.36, .62, .13), (.50, .70, .17), (.66, .76, .22)]
bamboo.data.uv_layers.new(name='UVMap'); _r = random.Random(4)
for pl in bamboo.data.polygons:
    isleaf = bamboo.data.materials[pl.material_index].name == 'bamboo_leaf'
    k = _r.randrange(4) if isleaf else 0
    uv = (.955 + .012*k, .995) if isleaf else (.955, .975)
    for li in pl.loop_indices: bamboo.data.uv_layers.active.data[li].uv = uv
plant.data.uv_layers.new(name='UVMap')
for pl in plant.data.polygons:
    nm = plant.data.materials[pl.material_index].name
    uv = {'plant_pot': (.955, .945), 'plant_soil': (.955 + .012*0, .945 - .0)}.get(nm)
    if nm == 'plant_soil': uv = (.975, .945)
    if nm == 'plant_leaf': uv = (.955 + .012*(pl.index % 2), .995)
    for li in pl.loop_indices: plant.data.uv_layers.active.data[li].uv = uv
img = bpy.data.images.new('nature_bake', TEX, TEX, alpha=False)
for o in BAKED:
    for m in o.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; n.select = True; m.node_tree.nodes.active = n
w = bpy.data.worlds.new('w'); sc.world = w; w.color = (1, 1, 1)
w.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0)); gnd = bpy.context.object
gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.3, .3, .3, 1); gnd.data.materials.append(gm)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 40; sc.render.bake.margin = 6
bpy.ops.object.select_all(action='DESELECT')
for o in BAKED: o.select_set(True)
bpy.context.view_layer.objects.active = maple
bpy.ops.object.bake(type='COMBINED')
import numpy as np
buf = np.zeros(TEX*TEX*4, dtype=np.float32); img.pixels.foreach_get(buf); buf = buf.reshape(TEX, TEX, 4)
def paint(u, v, c, r=10): # 한 칸(상하 뒤집힘 없음: Blender 이미지 y=0이 아래)
    x = int(u*TEX); y = int(v*TEX); buf[y-r:y+r+1, x-r:x+r+1, :3] = np.array(c)**(1/2.2) ; buf[y-r:y+r+1, x-r:x+r+1, 3] = 1
paint(.955, .975, PAL_CULM); paint(.955, .945, (.93, .90, .84)); paint(.975, .945, (.20, .13, .09))
for k, c in enumerate(PAL_LEAF): paint(.955 + .012*k, .995, c)
img.pixels.foreach_set(buf.reshape(-1)); img.update()
img.filepath_raw = OUT + '/nature_bake.png'; img.file_format = 'PNG'; img.save()

# ---------- 내보내기: 구운 텍스처 재질 하나 ----------
bpy.data.objects.remove(gnd)
fm = bpy.data.materials.new('nature'); fm.use_nodes = True
tn = fm.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
fm.node_tree.links.new(tn.outputs['Color'], fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for o in ALL:
    o.data.materials.clear(); o.data.materials.append(fm); o.location = (0, 0, 0)
glow.location = (0, 0, 0)
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/nature.blend')
bpy.ops.object.select_all(action='DESELECT')
for o in ALL + (glow,): o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT + '/nature.glb', export_format='GLB', use_selection=True,
                          export_image_format='JPEG', export_jpeg_quality=85, export_normals=True,
                          export_texcoords=True, export_materials='EXPORT', export_yup=True)
print('done', os.path.getsize(OUT + '/nature.glb'))
