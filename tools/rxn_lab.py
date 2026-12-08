# 626호 RxN Lab 모형 v3 (Blender 5.3 / bpy). 사진 13장(2026-12-08, 광각 7 + 일반 6)을 보고 배치를 옮긴 시험판. 약 15평(7.5×6.6m).
# 실행: /home/claude/bvenv/bin/python tools/rxn_lab.py -- OUT_DIR
#  → OUT_DIR/rxn_lab.glb, rxn_lab.blend, rxn_lab_boxes.json(충돌 상자, 게임 좌표 [x0,x1,z0,z1])
# 좌표: 게임(three) 좌표로 짠다(y = 2층 바닥에서 잰 높이). blender(x,-z,y)로 바꿔 넣음.
# 방 안쪽(u·v): 문·세면대 벽(서) x=-15.15 → 창 벽(동) x=-22.65 (u 0~7.5) · 화이트보드 벽(남) z=40.15 → 포스터 벽(북) z=46.75 (v 0~6.6) · 천장 2.7
# 저작권: 사진 속 영화 포스터·캐릭터 낙서는 넣지 않고 새로 그린 그림으로 바꿈. 사람은 넣지 않음.
import bpy, bmesh, sys, os, json, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/home/claude/out'
os.makedirs(OUT, exist_ok=True)
random.seed(626)
XD, Z0, UW, VD, HC = -15.15, 40.15, 7.5, 6.6, 2.7
DOOR = (4.75, 5.95)  # 문 구멍 v 범위 (z 44.9~46.1), 북서 구석 쪽

# ======================= 재질 =======================
def s2l(c):
    c = c / 255
    return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
MATS = {}
def mat(name, hexc='#ffffff', img=None, emit=False):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = False
    b = m.node_tree.nodes['Principled BSDF']; h = hexc.lstrip('#')
    b.inputs['Base Color'].default_value = (*[s2l(int(h[i:i+2], 16)) for i in (0, 2, 4)], 1)
    b.inputs['Roughness'].default_value = .8
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img)
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit:
        b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = 1
    MATS[name] = m; return m

# ======================= 텍스처 =======================
FK = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def font(sz): return ImageFont.truetype(FK, sz, index=1)
def save(im, n, q=86):
    p = os.path.join(OUT, n); im.convert('RGB').save(p, quality=q); return p
def noise(d, W, H, n, base, amp):
    for _ in range(n):
        k = random.randint(-amp, amp); x, y = random.randint(0, W-1), random.randint(0, H-1)
        d.point((x, y), fill=tuple(max(0, min(255, c+k)) for c in base))

def tex_wall():  # 베이지 벽: 아래쪽이 살짝 때 탐, 군데군데 얼룩. 가로 1장 = 2m
    W, H = 256, 256; im = Image.new('RGB', (W, H), (216, 208, 191)); d = ImageDraw.Draw(im)
    noise(d, W, H, 9000, (216, 208, 191), 6)
    for y in range(H):
        t = y / H
        if t > .82: d.line([0, y, W, y], fill=(int(216-30*(t-.82)/.18*.6), int(208-30*(t-.82)/.18*.6), int(191-30*(t-.82)/.18*.6)))
    for _ in range(6):
        x, y = random.randint(0, W), random.randint(30, H-40); d.ellipse([x-6, y-3, x+6, y+3], fill=(200, 192, 176))
    return save(im.filter(ImageFilter.GaussianBlur(.6)), 'lab_wall.jpg')

def tex_ceiling():  # 흡음 천장 텍스(600mm 한 장)
    W = 128; im = Image.new('RGB', (W, W), (226, 223, 215)); d = ImageDraw.Draw(im)
    for _ in range(420):
        x, y = random.randint(2, W-3), random.randint(2, W-3); d.point((x, y), fill=(150, 148, 140))
    d.rectangle([0, 0, W-1, W-1], outline=(185, 182, 174))
    return save(im, 'lab_ceil.jpg')

def tex_screen(kind):
    W, H = 256, 160; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    if kind == 0:  # 꺼진 화면: 비스듬한 반사
        for y in range(H): d.line([0, y, W, y], fill=(18+y//20, 20+y//20, 25+y//18))
        d.polygon([(40, 0), (110, 0), (60, H), (0, H)], fill=(34, 37, 44))
    elif kind == 1:  # 동영상 사이트 느낌(보라·분홍 썸네일)
        d.rectangle([0, 0, W, H], fill=(24, 22, 30)); d.rectangle([0, 0, W, 14], fill=(40, 38, 50))
        for i in range(4):
            for j in range(2):
                d.rectangle([10+i*60, 22+j*66, 62+i*60, 70+j*66], fill=random.choice([(170, 60, 130), (90, 60, 160), (210, 120, 160), (60, 50, 90)]))
                d.rectangle([10+i*60, 74+j*66, 50+i*60, 78+j*66], fill=(140, 140, 150))
    elif kind == 2:  # 코드 편집기
        d.rectangle([0, 0, W, H], fill=(30, 32, 40)); d.rectangle([0, 0, 40, H], fill=(38, 40, 50))
        for k in range(16):
            x = 50 + random.randint(0, 3) * 12; d.rectangle([x, 8+k*9, x+random.randint(30, 150), 12+k*9], fill=random.choice([(120, 180, 230), (200, 150, 230), (150, 210, 140), (220, 200, 140), (170, 170, 180)]))
    else:  # 바탕화면
        for y in range(H): d.line([0, y, W, y], fill=(40+y//3, 90+y//4, 160+y//6))
        d.rectangle([0, H-12, W, H], fill=(25, 30, 40))
        for k in range(5): d.rectangle([8, 8+k*24, 24, 24+k*24], fill=(230, 230, 230))
    return save(im, f'lab_scr{kind}.jpg')

def tex_keys():
    W, H = 256, 80; im = Image.new('RGB', (W, H), (28, 29, 32)); d = ImageDraw.Draw(im)
    for r in range(5):
        x = 6 + r * 3
        while x < W - 14:
            w = 14 if random.random() > .08 else 30
            d.rectangle([x, 6+r*14, x+w-2, 6+r*14+11], fill=(52, 54, 58)); x += w
    d.rectangle([70, 62, 180, 73], fill=(52, 54, 58))
    return save(im, 'lab_keys.jpg')

def tex_mesh(base, n):
    W = 64; im = Image.new('RGB', (W, W), base); d = ImageDraw.Draw(im)
    for i in range(0, W, 4):
        d.line([i, 0, i, W], fill=tuple(max(0, c-18) for c in base)); d.line([0, i, W, i], fill=tuple(min(255, c+10) for c in base))
    return save(im, n)

def tex_crate(col, n):  # 접이식 상자: 옆면 길쭉한 구멍
    W, H = 256, 128; im = Image.new('RGB', (W, H), col); d = ImageDraw.Draw(im)
    dk = tuple(max(0, c-45) for c in col)
    for r in range(3):
        for i in range(10): d.rounded_rectangle([12+i*24, 22+r*32, 28+i*24, 42+r*32], 4, fill=dk)
    d.rectangle([0, 0, W-1, H-1], outline=tuple(max(0, c-25) for c in col), width=4)
    return save(im, n)

def tex_card():
    W, H = 128, 128; im = Image.new('RGB', (W, H), (184, 140, 92)); d = ImageDraw.Draw(im)
    noise(d, W, H, 2500, (184, 140, 92), 10); d.rectangle([56, 0, 72, H], fill=(196, 170, 130))
    d.rectangle([14, 18, 48, 40], fill=(235, 235, 230))
    return save(im, 'lab_card.jpg')

def tex_blind():
    W, H = 64, 256; im = Image.new('RGB', (W, H), (236, 234, 226)); d = ImageDraw.Draw(im)
    noise(d, W, H, 3000, (236, 234, 226), 5)
    for x in range(0, W, 2): d.line([x, 0, x, H], fill=(232, 230, 222))
    return save(im.filter(ImageFilter.GaussianBlur(.5)), 'lab_blind.jpg')

def tex_books():
    W, H = 256, 64; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); x = 0
    while x < W:
        w = random.randint(6, 16); c = random.choice([(200, 60, 50), (40, 60, 110), (230, 220, 200), (30, 30, 35), (190, 150, 60), (90, 120, 80), (240, 240, 240)])
        d.rectangle([x, random.randint(0, 12), x+w-1, H], fill=c); d.rectangle([x+2, 22, x+w-3, 26], fill=tuple(min(255, k+60) for k in c)); x += w
    return save(im, 'lab_books.jpg')

def tex_fan():
    W = 128; im = Image.new('RGB', (W, W), (25, 25, 28)); d = ImageDraw.Draw(im)
    for r in range(8, 64, 7): d.ellipse([64-r, 64-r, 64+r, 64+r], outline=(70, 70, 75), width=2)
    for a in range(0, 360, 30): d.line([64, 64, 64+60*math.cos(math.radians(a)), 64+60*math.sin(math.radians(a))], fill=(70, 70, 75), width=2)
    d.ellipse([52, 52, 76, 76], fill=(60, 60, 64))
    return save(im, 'lab_fan.jpg')

def tex_poster(kind):
    W, H = 300, 420; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    if kind == 0:
        d.rectangle([0, 0, W, H], fill=(40, 60, 120))
        for _ in range(70):
            x, y, r = random.randint(0, W), random.randint(0, H), random.randint(14, 40)
            d.ellipse([x-r, y-r, x+r, y+r], fill=random.choice([(240, 190, 70), (90, 170, 90), (220, 90, 90), (140, 110, 200), (240, 240, 230), (110, 190, 220)]))
        d.text((W/2, H*.48), '626', font=font(120), fill=(250, 225, 150), anchor='mm', stroke_width=6, stroke_fill=(40, 60, 120))
        d.text((W/2, H*.9), 'RxN TOYBOX', font=font(26), fill='white', anchor='mm')
    elif kind == 1:
        for y in range(H):
            t = y / H; d.line([0, y, W, y], fill=(int(20+30*t), int(40+70*t), int(90+90*t)))
        d.ellipse([-120, 40, 420, 600], outline=(170, 210, 255), width=3)
        for _ in range(80): d.point((random.randint(0, W), random.randint(0, H)), fill='white')
        d.rectangle([120, 280, 180, 330], fill=(230, 200, 120)); d.ellipse([125, 240, 175, 282], fill=(220, 225, 230))
        d.ellipse([138, 252, 150, 264], fill=(30, 30, 40)); d.ellipse([152, 252, 164, 264], fill=(30, 30, 40))
        d.rectangle([110, 330, 190, 345], fill=(70, 70, 80))
        d.text((W/2, 70), 'HRI · 2026', font=font(36), fill='white', anchor='mm')
        d.text((W/2, 110), 'robots on stage', font=font(18), fill=(200, 220, 255), anchor='mm')
    else:
        d.rectangle([0, 0, W, H], fill=(236, 230, 238))
        d.multiline_text((W/2, 60), 'WANT TO\nREST?', font=font(34), fill=(60, 40, 70), anchor='mm', align='center')
        for k in range(3):
            cx = 90 + k * 60; d.ellipse([cx-14, 150, cx+14, 178], fill=(70, 50, 80))
            d.line([cx, 178, cx, 280], fill=(70, 50, 80), width=10); d.line([cx, 200, cx+30*(1 if k % 2 else -1), 150], fill=(70, 50, 80), width=7)
            d.line([cx, 280, cx-18, 340], fill=(70, 50, 80), width=7); d.line([cx, 280, cx+18, 340], fill=(70, 50, 80), width=7)
        d.text((W/2, 380), '노곤노곤', font=font(40), fill=(170, 120, 190), anchor='mm')
    return save(im, f'lab_poster{kind}.jpg')

def tex_purple():
    im = Image.new('RGB', (200, 150), (80, 60, 150)); d = ImageDraw.Draw(im)
    for _ in range(25):
        x, y, r = random.randint(0, 200), random.randint(0, 150), random.randint(6, 22)
        d.ellipse([x-r, y-r, x+r, y+r], fill=random.choice([(150, 90, 200), (220, 120, 170), (60, 40, 110)]))
    return save(im, 'lab_purple.jpg')

def tex_whiteboard():
    W, H = 1024, 400; im = Image.new('RGB', (W, H), (246, 248, 248)); d = ImageDraw.Draw(im)
    for _ in range(14):  # 지운 자국
        x, y = random.randint(0, W), random.randint(0, H); d.ellipse([x-60, y-14, x+60, y+14], fill=(238, 241, 242))
    d.text((150, 120), '사랑넘치는', font=font(38), fill=(40, 40, 50), anchor='mm')
    d.text((165, 185), '연구실!', font=font(64), fill=(30, 30, 40), anchor='mm')
    d.text((760, 150), "Jang's Favorite", font=font(54), fill=(40, 40, 60), anchor='mm')
    d.text((800, 225), 'LAB 2026', font=font(54), fill=(40, 40, 60), anchor='mm')
    d.rectangle([330, 150, 450, 330], fill='white', outline=(120, 120, 130), width=2)
    d.text((390, 200), '1위', font=font(40), fill=(30, 30, 40), anchor='mm'); d.rectangle([345, 240, 435, 268], fill=(40, 40, 60))
    for k, (x, c) in enumerate([(230, (40, 40, 50)), (540, (40, 40, 50)), (640, (200, 60, 60)), (900, (40, 40, 50))]):
        y = 320 + (k % 2) * 30; d.ellipse([x-38, y-34, x+38, y+34], outline=c, width=4)
        d.ellipse([x-16, y-8, x-8, y], fill=c); d.ellipse([x+8, y-8, x+16, y], fill=c); d.arc([x-12, y, x+12, y+16], 0, 180, fill=c, width=3)
    d.text((560, 60), 'RxN', font=font(42), fill=(40, 90, 170), anchor='mm')
    return save(im, 'lab_whiteboard.jpg')

def tex_prize():
    im = Image.new('RGB', (360, 270), (30, 50, 150)); d = ImageDraw.Draw(im)
    d.rectangle([8, 8, 351, 261], outline=(250, 210, 60), width=6)
    d.ellipse([40, 70, 120, 150], fill='white'); d.text((80, 110), '1', font=font(56), fill=(30, 50, 150), anchor='mm')
    d.text((235, 110), 'Prize', font=font(64), fill='white', anchor='mm')
    d.text((180, 205), '₩100,000', font=font(58), fill=(250, 220, 60), anchor='mm')
    return save(im, 'lab_prize.jpg')

def tex_view():  # 창밖: 가을 숲 + 벽돌 건물
    W, H = 512, 256; im = Image.new('RGB', (W, H), (212, 216, 212)); d = ImageDraw.Draw(im)
    for _ in range(800):
        x, y, r = random.randint(0, W), random.randint(10, H), random.randint(6, 22)
        d.ellipse([x-r, y-r, x+r, y+r], fill=random.choice([(70, 100, 60), (90, 120, 70), (200, 90, 50), (180, 110, 60), (120, 90, 70), (60, 80, 55), (215, 130, 70)]))
    d.rectangle([0, 140, 90, H], fill=(140, 80, 60)); d.rectangle([12, 160, 40, 190], fill=(60, 60, 65))
    return save(im.filter(ImageFilter.GaussianBlur(2.2)), 'lab_view.jpg')

def tex_peg():
    im = Image.new('RGB', (128, 128), (236, 233, 226)); d = ImageDraw.Draw(im)
    for i in range(8):
        for j in range(8): d.ellipse([i*16+6, j*16+6, i*16+9, j*16+9], fill=(160, 158, 150))
    return save(im, 'lab_peg.jpg')

def tex_sign(text, fg, bg, n, w=256, h=96, sz=48):
    im = Image.new('RGB', (w, h), bg); d = ImageDraw.Draw(im); d.text((w/2, h/2), text, font=font(sz), fill=fg, anchor='mm')
    return save(im, n)

# ======================= 도형 =======================
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
BMS = {}
def bm_of(m):
    if m.name not in BMS:
        bm = bmesh.new(); BMS[m.name] = (bm, m, bm.loops.layers.uv.new('UVMap'))
    return BMS[m.name]
def T(x, y, z): return (x, -z, y)

def face(m, pts, uvs):
    bm, _, uvl = bm_of(m)
    f = bm.faces.new([bm.verts.new(T(*p)) for p in pts])
    for l, uv in zip(f.loops, uvs): l[uvl].uv = uv

U4 = [(0, 0), (1, 0), (1, 1), (0, 1)]
def box(x0, x1, y0, y1, z0, z1, m, tile=None):
    """tile=None: 면마다 0~1 / 숫자: 그 길이(m)마다 반복"""
    def uv(a, b):
        return U4 if not tile else [(0, 0), (a/tile, 0), (a/tile, b/tile), (0, b/tile)]
    dx, dy, dz = x1-x0, y1-y0, z1-z0
    face(m, [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], uv(dx, dy))  # +z
    face(m, [(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], uv(dx, dy))  # -z
    face(m, [(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], uv(dz, dy))  # +x
    face(m, [(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], uv(dz, dy))  # -x
    face(m, [(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], uv(dx, dz))  # top
    face(m, [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], uv(dx, dz))  # bottom

def cyl(x, z, y0, y1, r, m, n=10, cap=True, rz=None):
    rz = rz or r
    for i in range(n):
        a0, a1 = 2*math.pi*i/n, 2*math.pi*(i+1)/n
        p0, p1 = (x + r*math.cos(a0), z + rz*math.sin(a0)), (x + r*math.cos(a1), z + rz*math.sin(a1))
        face(m, [(p1[0], y0, p1[1]), (p0[0], y0, p0[1]), (p0[0], y1, p0[1]), (p1[0], y1, p1[1])], [(i/n, 0), ((i+1)/n, 0), ((i+1)/n, 1), (i/n, 1)])
    if cap:
        for y, rev in ((y1, False), (y0, True)):
            pts = [(x + r*math.cos(2*math.pi*i/n), y, z + rz*math.sin(2*math.pi*i/n)) for i in range(n)]
            if not rev: pts = pts[::-1]
            face(m, pts, [(.5 + .5*math.cos(2*math.pi*i/n), .5 + .5*math.sin(2*math.pi*i/n)) for i in range(n)][::(-1 if not rev else 1)])

# u,v → 게임 좌표 도우미
def X(u): return XD - u
def Z(v): return Z0 + v
def UB(u0, u1, y0, y1, v0, v1, m, tile=None): box(X(u1), X(u0), y0, y1, Z(v0), Z(v1), m, tile)
def UC(u, v, y0, y1, r, m, n=10, cap=True, rv=None): cyl(X(u), Z(v), y0, y1, r, m, n, cap, rv)
def UQ(m, pts, uvs=U4): face(m, [(X(u), y, Z(v)) for u, y, v in pts], uvs)

FP = []    # 바닥 그림자(u0,u1,v0,v1,진하기)
COLL = []  # 충돌 상자(u)

# ---- 재질
M = dict(wood=mat('wood', '#c99a5e'), woodE=mat('woodEdge', '#a87a44'), leg=mat('leg', '#3f4246'), legL=mat('legLight', '#8c9096'),
         dark=mat('darkBox', '#3a2b22'), black=mat('black', '#1c1d20'), white=mat('white', '#eceae4'), pink=mat('pink', '#d65f7c'),
         clear=mat('clear', '#c7d0d4'), clearLid=mat('clearLid', '#d9c9a8'), blue=mat('blueCloth', '#2a4fa6'), frame=mat('winFrame', '#2a2c2e'),
         metal=mat('metal', '#a2a6ab'), red=mat('red', '#c8282a'), green=mat('green', '#8cbf3a'), purpleC=mat('chairPurple', '#4c5070'),
         lamp=mat('lamp', emit=True), sill=mat('sill', '#b9b3a6'), jW=mat('jacketW', '#efece4'), beige=mat('fleece', '#b49a80'),
         olive=mat('olive', '#6e6f4c'), navy=mat('navy', '#1f2740'), grey=mat('grey', '#6c6f74'), paper=mat('paper', '#f7f6f2'),
         mint=mat('mint', '#8fc9b4'), cup=mat('cup', '#f0ece2'), coffee=mat('coffee', '#3a2416'), yellow=mat('yellow', '#e8c840'),
         bagBlue=mat('bagBlue', '#2c3f8a'), duct=mat('duct', '#f2f0ea'))
W_ = dict(wall=mat('wallT', img=tex_wall()), ceil=mat('ceilT', img=tex_ceiling()), keys=mat('keys', img=tex_keys()),
          meshB=mat('meshB', img=tex_mesh((40, 41, 45), 'lab_meshB.jpg')), meshG=mat('meshG', img=tex_mesh((150, 152, 156), 'lab_meshG.jpg')),
          crateP=mat('crateP', img=tex_crate((238, 214, 210), 'lab_crateP.jpg')), crateW=mat('crateW', img=tex_crate((240, 238, 232), 'lab_crateW.jpg')),
          card=mat('cardT', img=tex_card()), blind=mat('blindT', img=tex_blind()), books=mat('books', img=tex_books()), fan=mat('fanT', img=tex_fan()),
          peg=mat('peg', img=tex_peg()), view=mat('view', img=tex_view()),
          scr=[mat(f'scr{k}', img=tex_screen(k)) for k in range(4)],
          fire=mat('fireSign', img=tex_sign('소화기', (255, 255, 255), (200, 30, 30), 'lab_fire.jpg')),
          rokoko=mat('rokoko', img=tex_sign('ROKOKO', (235, 235, 235), (25, 25, 28), 'lab_rokoko.jpg', 320, 80, 50)))

# ======================= 방 껍데기 =======================
# 실제 방향: v+ = 북(포스터 벽), u+ = 동(창 벽), v=0 남(화이트보드 벽), u=0 서(문·세면대 벽)
M.update(beigeBox=mat('beigeBox', '#cdbf9e'), mirror=mat('mirror', '#9fb0b8'), panel=mat('panel', '#7d7f6c'), sink=mat('sink', '#f4f3ef'),
         chrome=mat('chrome', '#c9ccd0'), door=mat('doorGrey', '#b9b7ae'), trophy=mat('trophy', '#c9a33a'), maroon=mat('maroon', '#5b1f2a'))

def wall_u(u, v0, v1, y0, y1, facing):
    a, b = (v0, v1) if facing < 0 else (v1, v0)
    UQ(W_['wall'], [(u, y0, a), (u, y0, b), (u, y1, b), (u, y1, a)], [(0, y0/HC), (abs(v1-v0)/2, y0/HC), (abs(v1-v0)/2, y1/HC), (0, y1/HC)])
def wall_v(v, u0, u1, y0, y1, facing):
    a, b = (u1, u0) if facing > 0 else (u0, u1)
    UQ(W_['wall'], [(a, y0, v), (b, y0, v), (b, y1, v), (a, y1, v)], [(0, y0/HC), (abs(u1-u0)/2, y0/HC), (abs(u1-u0)/2, y1/HC), (0, y1/HC)])

e = .004
wall_v(e, 0, UW, 0, HC, 1); wall_v(VD - e, 0, UW, 0, HC, -1)
wall_u(e, 0, DOOR[0], 0, HC, 1); wall_u(e, DOOR[1], VD, 0, HC, 1); wall_u(e, DOOR[0], DOOR[1], 2.3, HC, 1)
# 문틀(회색 철제) + 위 채광창 + 도어클로저
UB(-.02, .07, 2.3, 2.36, DOOR[0]-.07, DOOR[1]+.07, M['door']); UB(-.02, .07, 0, 2.36, DOOR[0]-.07, DOOR[0], M['door']); UB(-.02, .07, 0, 2.36, DOOR[1], DOOR[1]+.07, M['door'])
UB(-.02, .05, 2.36, 2.62, DOOR[0]-.07, DOOR[1]+.07, M['door']); UB(-.01, .055, 2.4, 2.58, DOOR[0]+.02, DOOR[1]-.02, M['black'])
UB(.05, .14, 2.18, 2.27, DOOR[1]-.45, DOOR[1]-.1, M['chrome']); UB(.07, .1, 2.2, 2.24, DOOR[1]-.75, DOOR[1]-.45, M['chrome'])
# 문 오른쪽: 온도조절기·스위치 / 왼쪽(북): 분전반
UB(.0, .03, 1.15, 1.32, DOOR[0]-.42, DOOR[0]-.18, M['white']); UB(.0, .03, 1.12, 1.3, DOOR[0]-.14, DOOR[0]-.05, M['cup'])
UB(.0, .07, 1.25, 2.0, DOOR[1]+.12, VD-.02, M['panel']); UB(.07, .072, 1.85, 1.93, DOOR[1]+.2, DOOR[1]+.42, M['yellow'])
UB(-.02, UW+.3, 0, 4, -.3, 0, M['white']); UB(-.02, UW+.3, 0, 4, VD, VD+.3, M['white']); UB(UW, UW+.3, 0, 4, 0, VD, M['white'])
UQ(W_['ceil'], [(0, HC, 0), (0, HC, VD), (UW, HC, VD), (UW, HC, 0)], [(0, 0), (0, VD/.6), (UW/.6, VD/.6), (UW/.6, 0)])
for v, s in ((0, 1), (VD, -1)): UB(0, UW, 0, .08, v if s > 0 else v-.012, v+.012 if s > 0 else v, M['woodE'])

# ---- 창 벽(u=UW): 북쪽 창 A, 상장 기둥, 남쪽 창 B
WA, WB, COL = (3.75, 6.1), (.95, 3.25), (3.25, 3.75)
WT = 2.42  # 창 위
wall_u(UW-e, 0, VD, 0, .85, -1); wall_u(UW-e, 0, VD, WT, HC, -1)
wall_u(UW-e, 0, WB[0], .85, WT, -1); wall_u(UW-e, WA[1], VD, .85, WT, -1)
UB(UW-.3, UW, .85, HC, COL[0], COL[1], W_['wall'], 1.0)
UB(UW-.26, UW, .85, .9, WB[0], WA[1], M['sill']); UB(UW-.27, UW-.25, .8, .9, WB[0], WA[1], M['sill'])
BL = {WA: [1.28, 1.32, 1.3], WB: [2.15, 1.12, 1.1]}
for a, b in (WA, WB):
    UQ(W_['view'], [(UW-.01, .9, b), (UW-.01, .9, a), (UW-.01, WT, a), (UW-.01, WT, b)], [(0, 0), ((b-a)/3.2, 0), ((b-a)/3.2, 1), (0, 1)])
    xs = [a, a + (b-a)*.42, b]
    for x in xs: UB(UW-.1, UW-.01, .9, WT, x-.04, x+.04, M['frame'])
    for y in (.9, 1.38, 1.44, WT-.05): UB(UW-.1, UW-.01, y, y+.05, a, b, M['frame'])
    UB(UW-.1, UW-.01, .9, 1.4, a + (b-a)*.75 - .03, a + (b-a)*.75 + .03, M['frame'])
    UB(UW-.24, UW-.12, WT, WT+.14, a-.05, b+.05, M['white'])  # 블라인드 통
    n = 3
    for k in range(n):
        c0, c1 = a + (b-a)*k/n + .02, a + (b-a)*(k+1)/n - .02; low = BL[(a, b)][k]
        UQ(W_['blind'], [(UW-.17, low, c1), (UW-.17, low, c0), (UW-.17, WT, c0), (UW-.17, WT, c1)], [(0, 0), (1, 0), (1, 1), (0, 1)])
        UB(UW-.19, UW-.15, low-.035, low, c0, c1, M['metal'])
a, b = 1.35, 2.85  # 라디에이터(창 B 아래)
UB(UW-.3, UW-.25, .12, .66, a, b, M['white'])
k = a
while k < b: UB(UW-.25, UW-.08, .1, .68, k, k+.05, M['white']); k += .1
UC(UW-.13, b+.12, 0, .75, .015, M['metal'], 6); UB(UW-.3, UW-.08, .68, .7, a, b, M['white'])
FP.append((UW-.32, UW, a, b, .25))
for k in range(14):  # 라디에이터 밑 랜선
    aa = random.uniform(1.0, 2.9); bb = random.uniform(UW-.9, UW-.2); UB(bb, bb+.015, .005, .02, aa, aa+random.uniform(.3, .7), M['legL'])
UB(UW-.25, UW-.05, .9, .93, 2.2, 2.5, M['white']); UB(UW-.4, UW-.15, .7, .82, 2.0, 2.3, M['white']); UB(UW-.3, UW-.1, .7, .78, 1.6, 1.85, M['black'])

# ---- 천장: 형광등 4개, 떼어낸 등 자국, 천장형 에어컨, 배관
for u in (1.9, 5.5):
    for v in (1.75, 4.7):
        UB(u-.65, u+.65, HC-.07, HC, v-.17, v+.17, M['metal'])
        for dv in (-.06, .06): UB(u-.6, u+.6, HC-.1, HC-.07, v+dv-.025, v+dv+.025, M['lamp'])
UB(2.6, 4.8, HC-.02, HC, 5.6, 5.75, M['sill']); UB(4.5, 5.0, HC-.03, HC, 5.6, 5.95, M['cup'])  # 예전 등 자국
AU, AV = 3.9, 3.3
UB(AU-.48, AU+.48, HC-.1, HC, AV-.48, AV+.48, M['white']); UB(AU-.26, AU+.26, HC-.11, HC-.1, AV-.26, AV+.26, M['grey'])
for (a0, a1, b0, b1) in ((AU-.36, AU+.36, AV-.4, AV-.33), (AU-.36, AU+.36, AV+.33, AV+.4), (AU-.4, AU-.33, AV-.36, AV+.36), (AU+.33, AU+.4, AV-.36, AV+.36)): UB(a0, a1, HC-.11, HC-.1, b0, b1, M['black'])
UB(AU-.44, AU-.4, HC-.105, HC-.1, AV-.44, AV-.4, M['green'])
UB(UW-.3, UW-.25, 0, HC, 6.35, 6.45, M['white'])  # 구석 배관

# ======================= 가구 =======================
def desk(u0, u1, v0, v1, top=None, ped='r', modesty=True):
    UB(u0, u1, .725, .76, v0, v1, top or M['wood']); UB(u0, u1, .71, .725, v0, v1, M['woodE'])
    for uu in (u0+.03, u1-.06):
        UB(uu, uu+.03, 0, .71, v0+.06, v1-.06, M['leg']); UB(uu-.02, uu+.05, 0, .03, v0+.04, v1-.04, M['leg'])
    if modesty: UB(u0+.06, u1-.06, .3, .7, v1-.08, v1-.065, M['leg'])
    if ped:
        a = u1-.5 if ped == 'r' else u0+.05
        UB(a, a+.45, .03, .62, v0+.06, min(v1-.1, v0+.6), M['leg'])
        for k in range(3): UB(a+.02, a+.43, .07+k*.19, .08+k*.19, v0+.055, v0+.06, M['legL'])
    COLL.append((u0, u1, v0, v1)); FP.append((u0, u1, v0, v1, .35))
def desk_u(u0, u1, v0, v1, top=None, ped=True):  # 다리판이 u 방향으로 놓인 책상(긴 변이 v)
    UB(u0, u1, .725, .76, v0, v1, top or M['wood']); UB(u0, u1, .71, .725, v0, v1, M['woodE'])
    for vv in (v0+.03, v1-.06):
        UB(u0+.06, u1-.06, 0, .71, vv, vv+.03, M['leg'])
    if ped: UB(u0+.06, u0+.55, .03, .62, v1-.5, v1-.06, M['leg'])
    COLL.append((u0, u1, v0, v1)); FP.append((u0, u1, v0, v1, .35))

def monitor(u, v, face, w=.56, h=.33, scr=0, y=.76):
    s = 1 if face in ('v+', 'u+') else -1
    if face[0] == 'v':
        UB(u-w/2, u+w/2, y+.15, y+.15+h, v-.015, v+.015, M['black'])
        z = v + s*.0165; a, b = (u+w/2-.015, u-w/2+.015) if s > 0 else (u-w/2+.015, u+w/2-.015)
        UQ(W_['scr'][scr], [(a, y+.165, z), (b, y+.165, z), (b, y+.135+h, z), (a, y+.135+h, z)])
        UB(u-.025, u+.025, y, y+.2, v-s*.06-.015, v-s*.06+.015, M['black']); UB(u-.13, u+.13, y, y+.015, v-s*.06-.09, v-s*.06+.06, M['black'])
    else:
        UB(u-.015, u+.015, y+.15, y+.15+h, v-w/2, v+w/2, M['black'])
        x = u + s*.0165; a, b = (v-w/2+.015, v+w/2-.015) if s > 0 else (v+w/2-.015, v-w/2+.015)
        UQ(W_['scr'][scr], [(x, y+.165, a), (x, y+.165, b), (x, y+.135+h, b), (x, y+.135+h, a)])
        UB(u-s*.06-.015, u-s*.06+.015, y, y+.2, v-.025, v+.025, M['black']); UB(u-s*.06-.09, u-s*.06+.06, y, y+.015, v-.13, v+.13, M['black'])
def keyboard(u, v, rot=False, y=.76, m=None):
    m = m or W_['keys']
    if rot:
        UB(u-.075, u+.075, y, y+.02, v-.22, v+.22, M['black']); UQ(m, [(u-.07, y+.021, v-.21), (u-.07, y+.021, v+.21), (u+.07, y+.021, v+.21), (u+.07, y+.021, v-.21)])
    else:
        UB(u-.22, u+.22, y, y+.02, v-.075, v+.075, M['black']); UQ(m, [(u+.21, y+.021, v-.07), (u-.21, y+.021, v-.07), (u-.21, y+.021, v+.07), (u+.21, y+.021, v+.07)])
def mouse(u, v, y=.76): UC(u, v, y, y+.03, .03, M['black'], 8, True, .05)
def mug(u, v, m=None, y=.76): UC(u, v, y, y+.1, .04, m or M['cup'], 10); UC(u, v, y+.1, y+.101, .036, M['coffee'], 10)
def tumbler(u, v, y=.76): UC(u, v, y, y+.17, .045, M['clear'], 10); UC(u, v, y+.02, y+.12, .043, M['coffee'], 10); UC(u+.01, v, y+.17, y+.3, .004, M['black'], 4, False)
def bottle(u, v, m=None, h=.24, y=.76): UC(u, v, y, y+h, .035, m or M['clear'], 8); UC(u, v, y+h, y+h+.03, .015, M['white'], 6)
def laptop(u, v, face, y=.76):
    s = 1 if face in ('v+', 'u+') else -1
    if face[0] == 'v':
        UB(u-.17, u+.17, y, y+.015, v-.12, v+.12, M['metal']); UB(u-.17, u+.17, y, y+.23, v-s*.12-.008, v-s*.12+.008, M['metal'])
        z = v - s*.12 + s*.009; UQ(W_['scr'][2], [(u+.16*s, y+.02, z), (u-.16*s, y+.02, z), (u-.16*s, y+.22, z), (u+.16*s, y+.22, z)])
    else:
        UB(u-.12, u+.12, y, y+.015, v-.17, v+.17, M['metal']); UB(u-s*.12-.008, u-s*.12+.008, y, y+.23, v-.17, v+.17, M['metal'])
        x = u - s*.12 + s*.009; UQ(W_['scr'][3], [(x, y+.02, v-.16*s), (x, y+.02, v+.16*s), (x, y+.22, v+.16*s), (x, y+.22, v-.16*s)])
def chair(u, v, face, seat, back=None, head=True, drape=None):
    back = back or seat
    for k in range(5):
        a = k*2*math.pi/5 + .3; du, dv = math.cos(a)*.28, math.sin(a)*.28
        for t in range(4): UB(u+du*t/4-.022, u+du*t/4+.022, .075, .11, v+dv*t/4-.022, v+dv*t/4+.022, M['black'])
        UC(u+du, v+dv, 0, .06, .028, M['black'], 6)
    UC(u, v, .1, .42, .028, M['metal'], 8); UC(u, v, .25, .42, .04, M['black'], 8)
    UB(u-.25, u+.25, .42, .46, v-.24, v+.24, M['black']); UB(u-.24, u+.24, .46, .53, v-.23, v+.23, seat)
    du, dv = {'v-': (0, 1), 'v+': (0, -1), 'u+': (-1, 0), 'u-': (1, 0)}[face]
    bu, bv = u + du*.27, v + dv*.27
    if du == 0:
        UB(bu-.24, bu+.24, .58, 1.15, bv-.035, bv+.035, M['black']); UB(bu-.2, bu+.2, .6, 1.12, bv-dv*.04-.006, bv-dv*.04+.006, back)
        UB(bu-.04, bu+.04, .44, .6, bv-.02, bv+.02, M['black'])
        if head: UB(bu-.14, bu+.14, 1.2, 1.36, bv-.04, bv+.04, back); UB(bu-.02, bu+.02, 1.12, 1.2, bv-.015, bv+.015, M['black'])
        for s in (-1, 1): UB(u+s*.27-.02, u+s*.27+.02, .46, .66, v-.02, v+.02, M['black']); UB(u+s*.27-.035, u+s*.27+.035, .66, .69, v-.16, v+.12, M['black'])
        if drape:
            UB(bu-.27, bu+.27, .62, 1.24, bv-.07, bv+.07, drape)
            for s in (-1, 1): UB(bu+s*.25-.05, bu+s*.25+.05, .3, 1.0, bv-.05+dv*.1, bv+.05+dv*.1, drape)
    else:
        UB(bu-.035, bu+.035, .58, 1.15, bv-.24, bv+.24, M['black']); UB(bu-du*.04-.006, bu-du*.04+.006, .6, 1.12, bv-.2, bv+.2, back)
        UB(bu-.02, bu+.02, .44, .6, bv-.04, bv+.04, M['black'])
        if head: UB(bu-.04, bu+.04, 1.2, 1.36, bv-.14, bv+.14, back); UB(bu-.015, bu+.015, 1.12, 1.2, bv-.02, bv+.02, M['black'])
        for s in (-1, 1): UB(u-.02, u+.02, .46, .66, v+s*.27-.02, v+s*.27+.02, M['black']); UB(u-.16, u+.12, .66, .69, v+s*.27-.035, v+s*.27+.035, M['black'])
        if drape:
            UB(bu-.07, bu+.07, .62, 1.24, bv-.27, bv+.27, drape)
            for s in (-1, 1): UB(bu-.05+du*.1, bu+.05+du*.1, .3, 1.0, bv+s*.25-.05, bv+s*.25+.05, drape)
    FP.append((u-.32, u+.32, v-.32, v+.32, .25))
def cube(u0, u1, v0, v1, y0, h=.5, m=None, open_face=None):
    m = m or M['dark']; t = .02
    UB(u0, u1, y0, y0+t, v0, v1, m); UB(u0, u1, y0+h-t, y0+h, v0, v1, m)
    UB(u0, u0+t, y0, y0+h, v0, v1, m); UB(u1-t, u1, y0, y0+h, v0, v1, m)
    if open_face != 'v+': UB(u0, u1, y0, y0+h, v1-t, v1, m)
    if open_face != 'v-': UB(u0, u1, y0, y0+h, v0, v0+t, m)
    if open_face == 'u-': pass
def tower(u0, u1, v0, v1, y0=0, h=.42, m=None):
    UB(u0, u1, y0, y0+h, v0, v1, m or M['black']); UB(u0+.02, u0+.05, y0+h-.08, y0+h-.05, v0-.003, v0, M['metal'])
def snack(u, v, m=None, y=.76): UB(u-.08, u+.08, y, y+.03, v-.1, v+.1, m or M['chrome'])

# ---------- 북쪽 포스터 벽: 책상 세 개 ----------
R = VD - .75
desk(.85, 2.35, R, VD); desk(2.35, 3.85, R, VD); desk(3.85, 5.35, R, VD)
# 책상1(문 옆): 검은 칸장 위아래, 공유기·박스, 모니터
cube(.9, 1.45, R+.25, VD-.05, .76, .45, M['dark'], 'v-'); cube(.95, 1.4, R+.3, VD-.08, 1.21, .55, M['darkBox'] if 'darkBox' in M else M['dark'], 'v-')
UB(1.0, 1.35, 1.25, 1.6, R+.32, R+.4, M['legL'])  # 칸 속 파일꽂이
UB(1.5, 1.85, .76, .82, R+.35, VD-.1, M['black']); UC(1.55, VD-.2, .82, 1.1, .008, M['black'], 4, False); UC(1.8, VD-.2, .82, 1.1, .008, M['black'], 4, False)
UB(1.9, 2.3, .76, .86, R+.4, VD-.08, W_['card']); UB(1.95, 2.25, .86, .92, R+.45, VD-.12, M['blue'])
monitor(1.65, R+.18, 'v-', .38, .26, 0)
# 책상2: 큰 검은 칸장 두 개 + 흰 액자 상자, 스탠드, 노트북, 모니터
cube(2.4, 2.95, R+.15, VD-.05, .76, .6, M['dark']); cube(2.95, 3.5, R+.15, VD-.05, .76, .6, M['dark'])
UB(2.48, 3.4, 1.36, 1.62, R+.25, VD-.12, M['white']); UB(2.55, 3.33, 1.4, 1.58, R+.245, R+.25, W_['card'])
UB(2.5, 3.3, 1.62, 1.65, R+.3, VD-.15, M['black']); UB(2.52, 3.28, 1.65, 1.67, R+.32, VD-.18, M['grey'])
UB(2.5, 2.62, .9, 1.05, R+.145, R+.15, M['pink'])  # 스티커
UB(3.5, 3.6, .76, 1.15, R+.3, VD-.15, M['grey']); UB(3.45, 3.7, .76, 1.05, R+.12, R+.3, M['grey'])  # 기대 둔 백팩
UC(3.72, R+.15, .76, 1.18, .015, M['white'], 6); UB(3.6, 3.82, 1.15, 1.2, R+.05, R+.3, M['white'])  # 스탠드
monitor(3.25, R+.42, 'v-', .6, .36, 0, 1.36) if False else None
laptop(3.2, R+.2, 'v-')
# 책상3: 탁상 달력, 흰 본체, 모니터(영상), 흰·파랑 키보드, 텀블러
monitor(4.75, R+.4, 'v-', .52, .34, 1)
UB(4.05, 4.35, .76, .99, R+.32, R+.45, M['white']); UB(4.07, 4.33, .78, .97, R+.315, R+.32, M['paper'])
tower(4.4, 4.6, R+.2, R+.62, .76, .45, M['white']); UB(4.39, 4.395, .9, 1.15, R+.25, R+.55, M['pink'])
keyboard(4.7, R+.15, m=mat('keysW', img=tex_mesh((236, 236, 232), 'lab_keysW.jpg'))); mouse(5.05, R+.12); tumbler(5.25, R+.25)
UB(5.0, 5.3, .76, .79, R+.35, R+.6, M['purpleC'])  # 과자 봉지
for u in (1.2, 3.1): tower(u, u+.22, R+.15, R+.62)
chair(1.6, R-.55, 'v+', M['black'], W_['meshB'])
chair(3.1, R-.5, 'v+', M['black'], W_['meshB'], drape=M['navy']); UB(2.83, 3.37, .85, 1.0, R-.33, R-.27, M['jW']); UB(2.83, 3.37, .6, .72, R-.33, R-.27, M['jW'])
chair(4.7, R-.6, 'v+', M['black'], W_['meshB'], drape=M['beige'])
# 분홍 접이식 테이블(책상3 앞으로 튀어나옴) + 과자·음료
desk(4.25, 5.05, R-1.2, R, M['pink'], ped=None, modesty=False)
snack(4.4, R-.9); snack(4.75, R-.5, M['green']); UC(4.55, R-.55, .76, .84, .07, M['yellow'], 8); tumbler(4.9, R-.25); tumbler(4.4, R-.3)
UB(4.6, 4.9, .76, .77, R-1.1, R-.85, M['paper'])
# 포스터 (새 그림)
for k, (u0, u1, y0, y1) in enumerate(((.95, 1.95, 1.6, 2.6), (1.95, 2.95, 1.6, 2.6), (3.2, 3.8, 1.75, 2.55))):
    m = mat(f'poster{k}', img=tex_poster(k)); v = VD - .006
    UQ(m, [(u0, y0, v), (u1, y0, v), (u1, y1, v), (u0, y1, v)])
UQ(mat('purple', img=tex_purple()), [(5.45, 1.45, VD-.006), (5.9, 1.45, VD-.006), (5.9, 1.8, VD-.006), (5.45, 1.8, VD-.006)])

# ---------- 동북 구석: 낮은 검은 장 + 투명 보관함(베이지 뚜껑) 두 단 + 파란 천 ----------
a0, a1, b0, b1 = 5.5, 6.55, VD-.65, VD-.05
UB(a0, a1, 0, .6, b0, b1, M['dark']); UB(a0+.02, a1-.02, .3, .32, b0, b1-.02, M['dark'])
for y0 in (.6, 1.05):
    UB(a0+.05, a1-.05, y0, y0+.4, b0+.03, b1-.03, M['clear']); UB(a0+.03, a1-.03, y0+.4, y0+.45, b0+.01, b1-.01, M['beigeBox'])
    UB(a0+.4, a0+.6, y0+.3, y0+.4, b0+.02, b0+.03, M['dark'])
UB(a0+.55, a1+.15, 1.5, 1.95, b0, b1, M['blue']); UB(a0+.65, a1, 1.95, 2.15, b0+.1, b1-.1, M['blue']); UB(a1, a1+.2, .9, 1.8, b0+.1, b1-.15, M['blue'])
UB(a0+.1, a0+.5, 1.5, 1.55, b0+.1, b1-.1, M['white'])  # 상자 위 로지텍 상자
COLL.append((a0, a1+.2, b0, b1)); FP.append((a0, a1+.2, b0, b1, .45))
# 창 A 아래: 열린 택배상자, 큰 베이지 보관함 두 단, 흰 작은 보드, 트로피 책장
UB(6.6, 7.2, 0, .45, 5.25, 5.95, M['beigeBox']); UB(6.58, 7.22, .45, .5, 5.23, 5.97, M['beigeBox']); UB(6.62, 7.18, .5, .9, 5.3, 5.9, M['beigeBox']); UB(6.6, 7.2, .9, .95, 5.28, 5.92, M['beigeBox'])
UB(6.65, 7.15, .95, 1.35, 4.75, 5.25, W_['card']); UB(6.66, 7.0, 1.35, 1.55, 4.76, 4.78, W_['card'])
COLL.append((6.55, UW, 4.7, 6.0)); FP.append((6.55, UW, 4.7, 6.0, .45))
UB(6.75, 6.8, .3, 1.65, 4.35, 4.7, M['white']); UB(6.73, 6.82, 1.1, 1.6, 4.3, 4.72, M['white']); UB(6.72, 6.73, 1.15, 1.55, 4.35, 4.67, M['paper'])
UB(7.0, UW-.02, 0, .95, 3.8, 4.65, M['dark'])
UQ(W_['books'], [(7.0, .5, 3.83), (7.0, .5, 4.62), (7.0, .9, 4.62), (7.0, .9, 3.83)]); UQ(W_['books'], [(7.0, .05, 3.83), (7.0, .05, 4.62), (7.0, .45, 4.62), (7.0, .45, 3.83)])
UB(7.02, UW-.02, .47, .49, 3.82, 4.63, M['dark'])
UC(7.25, 4.35, .95, 1.0, .05, M['black'], 8); UC(7.25, 4.35, 1.0, 1.2, .015, M['trophy'], 6); UC(7.25, 4.35, 1.2, 1.26, .03, M['trophy'], 8)
UC(7.25, 4.55, .95, 1.12, .03, M['red'], 8); UB(7.1, 7.4, .95, 1.03, 3.9, 4.1, M['pink'])
COLL.append((7.0, UW, 3.8, 4.65))

# ---------- 가운데 섬: 4자리 + 창쪽으로 이어진 끝 책상 ----------
I0, I1, J0, J1 = 2.2, 5.2, 2.4, 3.95; JM = (J0+J1)/2
desk(I0, (I0+I1)/2, J0, JM); desk((I0+I1)/2, I1, J0, JM); desk(I0, (I0+I1)/2, JM, J1, ped='l'); desk((I0+I1)/2, I1, JM, J1, ped='l')
desk_u(I1, 6.35, J0+.25, J1-.15, ped=True)
UB(I0, I0+.03, .05, .72, J0+.05, J1-.05, M['wood'])
UQ(W_['fire'], [(I0-.002, .42, JM-.5), (I0-.002, .42, JM-.2), (I0-.002, .62, JM-.2), (I0-.002, .62, JM-.5)])
UC(I0-.18, J0+.3, 0, .08, .15, M['red'], 12); UC(I0-.18, J0+.3, .08, .5, .085, M['red'], 12); UC(I0-.18, J0+.3, .5, .58, .03, M['black'], 6)
# 가운데 칸막이: 검은 칸장 줄 + 위 병들
cube(3.6, 4.4, JM-.25, JM+.25, .76, .5, M['dark'], 'v-'); cube(4.4, 5.2, JM-.25, JM+.25, .76, .5, M['dark'], 'v-')
UB(3.65, 5.15, 1.26, 1.29, JM-.23, JM+.23, M['white'])
for k, h in enumerate((.26, .24, .22, .18)): bottle(4.25+k*.16, JM, M['white'], h, 1.29)
UB(3.7, 4.3, 1.29, 1.31, JM-.2, JM+.2, M['paper']); UC(4.05, JM-.1, 1.29, 1.37, .035, M['cup'], 8)
UB(5.0, 5.18, .9, 1.35, JM+.24, JM+.27, M['paper'])  # 붙인 시간표
# 남쪽 두 자리(화이트보드 쪽을 봄): 델 모니터 둘 + 받침, 키보드·헤드폰
UB(2.45, 3.6, .76, .84, JM-.3, JM-.08, M['black'])
monitor(2.75, JM-.2, 'v-', .62, .36, 0, .84); monitor(3.35, JM-.12, 'v-', .62, .36, 0, .84)
monitor(2.4, J0+.35, 'v-', .5, .32, 0)
keyboard(3.1, J0+.28); mouse(3.45, J0+.28)
UB(3.6, 3.95, .76, .8, J0+.18, J0+.42, M['black']); UC(3.7, J0+.3, .8, .84, .07, M['black'], 10)  # 헤드폰
UB(3.9, 4.3, .76, .78, J0+.12, J0+.45, M['paper']); UB(4.32, 4.62, .76, .81, J0+.15, J0+.45, W_['books'])
tower(4.75, 4.97, J0+.1, J0+.55); UB(4.7, 5.1, .76, .82, J0+.12, J0+.32, M['white'])
# 북쪽 두 자리(책상 줄을 봄): 노트북·책, 리본 테이프
laptop(2.8, J1-.3, 'v+'); UB(2.4, 2.65, .76, .82, J1-.35, J1-.15, W_['books']); UB(3.2, 3.4, .76, .8, J1-.3, J1-.15, M['pink'])
monitor(3.9, J1-.3, 'v+', .5, .3, 2); keyboard(3.9, J1-.12)
# 창쪽 끝 책상: 흰 본체, 큰 모니터(창을 봄), 시간표 붙은 판
tower(5.5, 5.75, J0+.35, J0+.75, .76, .45); UB(5.48, 5.5, .9, 1.15, J0+.4, J0+.7, M['paper'])
monitor(6.05, JM, 'u+', .6, .38, 0); UB(5.35, 5.6, .76, .79, J1-.6, J1-.3, M['paper'])
chair(2.9, J0-.6, 'v+', M['purpleC'], M['purpleC'])
chair(4.3, J0-.65, 'v+', W_['meshG'], W_['meshG'])
chair(3.0, J1+.55, 'v-', M['black'], W_['meshB'], drape=M['olive'])
chair(4.4, J1+.6, 'v-', M['black'], W_['meshB'], drape=M['navy'])
chair(6.0, J1+.45, 'v-', M['black'], W_['meshB'])
chair(6.75, JM-.15, 'u-', M['green'], M['green'])

# ---------- 남쪽 화이트보드 벽 ----------
UB(.9, 3.5, 0, .9, 0, .45, M['wood']); UB(.88, 3.52, .9, .93, 0, .5, M['woodE'])
for k in range(4): UB(.95+k*.64, 1.55+k*.64, .08, .82, .45, .46, M['woodE']); UB(1.2+k*.64, 1.3+k*.64, .7, .72, .46, .47, M['metal'])
COLL.append((.88, 3.52, 0, .5)); FP.append((.88, 3.52, 0, .5, .4))
UB(.9, 3.85, .98, 2.27, 0, .035, M['metal'])
UQ(mat('whiteboard', img=tex_whiteboard()), [(3.8, 1.03, .037), (.95, 1.03, .037), (.95, 2.22, .037), (3.8, 2.22, .037)])
UB(.92, 3.83, .97, 1.0, .035, .11, M['metal'])
for k, c in enumerate((M['black'], M['bagBlue'], M['red'], M['black'])): UC(1.4+k*.1, .07, 1.0, 1.015, .009, c, 6, True, .06)
UB(3.3, 3.5, 1.0, 1.04, .05, .1, M['red'])
UB(2.2, 2.85, .93, 1.6, .28, .34, M['white']); UB(2.23, 2.82, .96, 1.57, .275, .28, M['paper'])
UB(1.0, 2.0, .93, 1.0, .1, .4, W_['books'])
UC(3.8, .32, 0, .75, .22, M['grey'], 14); UC(3.8, .32, .75, .82, .23, M['grey'], 14)
COLL.append((3.55, 4.05, .05, .6)); FP.append((3.55, 4.05, .05, .6, .3))
cu, cv = 4.05, 1.15
UC(cu, cv, 0, .04, .3, M['black'], 12); UC(cu, cv, .04, 1.85, .025, M['black'], 8); UC(cu, cv, 1.85, 1.92, .04, M['black'], 8)
for a in range(4):
    ca, sa = math.cos(a*1.57+.4), math.sin(a*1.57+.4)
    UB(cu+.12*ca-.02, cu+.12*ca+.02, 1.72, 1.76, cv+.12*sa-.02, cv+.12*sa+.02, M['black'])
UB(cu-.25, cu+.25, .95, 1.7, cv-.12, cv+.12, M['black']); UB(cu-.33, cu-.25, 1.0, 1.65, cv-.1, cv+.1, M['jW']); UB(cu+.25, cu+.33, 1.0, 1.65, cv-.1, cv+.1, M['jW'])
UB(cu-.25, cu+.25, 1.4, 1.48, cv-.125, cv+.125, M['jW']); UB(cu-.25, cu+.25, .75, 1.0, cv-.1, cv+.1, M['beige'])
UB(cu-.1, cu+.1, 1.3, 1.45, cv+.12, cv+.13, M['jW'])  # 가슴 엠블럼
COLL.append((cu-.35, cu+.35, cv-.35, cv+.35)); FP.append((cu-.3, cu+.3, cv-.3, cv+.3, .25))
PU = 4.55
for s in (-1, 1): UQ(W_['peg'], [(PU+s*.02, 0, .0), (PU+s*.02, 0, 1.4), (PU+s*.02, 1.3, 1.4), (PU+s*.02, 1.3, .0)], [(0, 0), (4, 0), (4, 4), (0, 4)])
UB(PU-.03, PU+.03, 1.3, 1.34, 0, 1.42, M['white']); UB(PU-.03, PU+.03, 0, 1.34, 1.38, 1.42, M['white'])
for k in range(3): UB(PU-.06, PU-.03, .9+k*.08, 1.25, 1.0+k*.12, 1.02+k*.12, M['black'])  # 걸린 우산·끈
COLL.append((PU-.08, PU+.08, 0, 1.45))
UC(PU+.35, .95, 0, .03, .2, M['black'], 10); UC(PU+.35, .95, .03, 1.05, .022, M['black'], 6)
UQ(W_['fan'], [(PU+.15, 1.0, .85), (PU+.15, 1.0, 1.25), (PU+.15, 1.4, 1.25), (PU+.15, 1.4, .85)]); UB(PU+.16, PU+.3, 1.12, 1.28, .98, 1.12, M['black'])
desk(PU+.05, 6.25, 0, .75, ped='r', modesty=False)
monitor(5.1, .22, 'v+', .55, .34, 0); monitor(5.75, .25, 'v+', .32, .52, 0); keyboard(5.15, .52); mouse(5.5, .55)
UB(4.85, 5.1, .76, .78, .5, .7, M['paper']); bottle(6.05, .2, M['clear'], .22); UB(5.85, 6.15, .76, .79, .45, .7, M['paper'])
UB(4.7, 4.95, .76, .8, .1, .3, M['bagBlue'])
chair(5.4, 1.35, 'v-', M['black'], W_['meshB'])
chair(6.75, 1.05, 'v-', W_['meshG'], M['white'])
# 동남 구석: 나무 선반(흰 서랍) + 흰 쌓는 수납함 탑 + 위 박스들
UB(6.25, 7.05, 0, 1.95, 0, .45, M['wood']); UB(6.27, 7.03, .05, 1.93, .0, .02, M['woodE'])
for k in range(4):
    y = .35+k*.42; UB(6.28, 7.02, y, y+.02, .02, .45, M['woodE'])
    for j in range(3): UB(6.31+j*.235, 6.53+j*.235, y+.02, y+.25, .05, .4, M['white']); UB(6.38+j*.235, 6.46+j*.235, y+.16, y+.19, .4, .41, M['grey'])
UB(6.3, 7.0, 1.95, 2.25, .03, .43, M['white']); UB(6.35, 6.95, 2.25, 2.55, .05, .42, W_['card'])
for k in range(5): UB(7.05, UW-.03, k*.3, k*.3+.28, .0, .55, W_['crateW']); UB(7.07, UW-.05, k*.3+.06, k*.3+.22, .55, .56, M['black'])
UB(7.08, UW-.05, 1.5, 1.85, .05, .45, M['black']); UB(7.1, UW-.1, 1.85, 2.15, .05, .5, W_['card'])
COLL.append((6.25, UW, 0, .56)); FP.append((6.25, UW, 0, .56, .45))

# ---------- 서쪽 벽(문 쪽): 남→북 흰 수납장, 세면대·거울, 전자레인지 선반, 서랍장, 문 ----------
for k in range(2):  # 흰 2단 수납장(투명 문)
    UB(.05, .55, k*.62, k*.62+.6, .1, .75, M['white']); UB(.55, .56, k*.62+.08, k*.62+.52, .15, .7, M['grey'])
UB(.05, .55, 1.24, 1.3, .1, .75, M['beigeBox'])
COLL.append((.05, .56, .1, .75)); FP.append((.05, .56, .1, .75, .4))
# 세면대 + 거울 + 칫솔꽂이
UB(.0, .01, 1.15, 2.05, .9, 1.7, M['mirror']); UB(.0, .012, 1.13, 2.07, .88, .9, M['chrome']); UB(.0, .012, 1.13, 2.07, 1.7, 1.72, M['chrome'])
UC(.25, 1.3, .55, .8, .25, M['sink'], 14, True, .2); UC(.12, 1.3, 0, .6, .09, M['sink'], 10)
UC(.06, 1.3, .8, .95, .012, M['chrome'], 6); UB(.06, .16, .92, .95, 1.28, 1.32, M['chrome'])
UC(.2, 1.55, .8, .98, .03, M['pink'], 8); UC(.2, 1.05, .8, 1.0, .035, M['grey'], 8)
UB(.0, .08, 1.0, 1.08, .95, 1.25, M['yellow'])
COLL.append((.0, .5, 1.05, 1.55))
# 나무 칸 선반(2단) + 전자레인지 + 물병들 + 파일
UB(.05, .5, 0, 1.0, 1.75, 2.55, M['wood']); UB(.08, .48, .48, .5, 1.78, 2.52, M['woodE'])
UQ(W_['books'], [(.5, .05, 1.8), (.5, .05, 2.5), (.5, .45, 2.5), (.5, .45, 1.8)]); UQ(W_['card'], [(.5, .52, 1.8), (.5, .52, 2.5), (.5, .95, 2.5), (.5, .95, 1.8)])
UB(.08, .48, 1.0, 1.3, 1.85, 2.45, M['white']); UB(.48, .485, 1.04, 1.26, 1.9, 2.25, M['black']); UB(.48, .485, 1.05, 1.25, 2.3, 2.42, M['cup'])
UB(.1, .45, 1.0, 1.3, 1.75, 1.85, M['white'])
bottle(.25, 2.0, M['bagBlue'], .25, 1.3); bottle(.3, 2.2, M['clear'], .3, 1.3); UC(.2, 2.35, 1.3, 1.42, .04, M['yellow'], 8); UC(.3, 1.9, 1.3, 1.45, .03, M['clear'], 8)
COLL.append((.05, .5, 1.75, 2.55)); FP.append((.05, .5, 1.75, 2.55, .45))
# 서랍장 두 개(파란 서랍) 쌓음
for k in range(2):
    UB(.05, .45, k*.55, k*.55+.53, 2.6, 3.0, M['white'])
    for j in range(4): UB(.45, .46, k*.55+.05+j*.12, k*.55+.15+j*.12, 2.63, 2.97, M['navy'])
UB(.05, .45, 1.1, 1.12, 2.6, 3.0, M['white'])
COLL.append((.05, .46, 2.6, 3.0)); FP.append((.05, .46, 2.6, 3.0, .4))
# 남서 쪽 프린터 + 접이식 상자 + ROKOKO 상자 + 택배상자
for k in range(3): UB(.65, 1.45, k*.33, k*.33+.31, .9, 1.7, W_['crateP'] if k % 2 == 0 else W_['crateW'])
UB(.7, 1.4, .99, 1.02, 1.0, 1.6, M['clearLid'])
UB(1.55, 2.15, 0, .55, .95, 1.6, M['white']); UB(1.58, 2.12, .55, .86, 1.0, 1.55, M['black']); UB(1.7, 2.0, .86, .96, 1.05, 1.3, M['black'])
UB(1.63, 2.07, .7, .72, .85, 1.0, M['paper']); UB(1.65, 1.95, .86, .9, 1.35, 1.55, M['pink']); UB(1.68, 1.95, .96, 1.02, 1.1, 1.22, M['mint'])
UB(1.55, 2.2, 0, .35, 1.7, 2.2, M['black']); UQ(W_['rokoko'], [(2.201, .08, 1.72), (2.201, .08, 2.18), (2.201, .27, 2.18), (2.201, .27, 1.72)])
UB(1.6, 2.1, .35, .72, 1.75, 2.15, W_['card'])
COLL.append((.6, 2.2, .9, 2.2)); FP.append((.6, 2.2, .9, 2.2, .45))
# 문 앞 북쪽: 복사지 상자 + 대걸레
UB(.05, .45, 0, .6, 6.0, 6.5, M['white']); UB(.05, .45, .6, .75, 6.05, 6.45, M['navy'])
UC(.55, 6.45, 0, 1.3, .012, M['chrome'], 6); UB(.5, .62, 1.25, 1.35, 6.4, 6.5, M['white'])
COLL.append((.05, .5, 6.0, 6.5))
UB(1.0, 1.4, 0, .35, 3.4, 3.65, M['paper'])  # 비닐봉지
# 바닥 전선 덮개
UB(.6, I0-.3, 0, .03, J0+.55, J0+.61, M['duct']); UB(I0-.36, I0-.3, 0, .03, J0+.2, J0+.61, M['duct'])
# 상장 표지(창 기둥)
UQ(mat('prize', img=tex_prize()), [(UW-.305, 1.85, COL[1]-.04), (UW-.305, 1.85, COL[0]+.04), (UW-.305, 2.25, COL[0]+.04), (UW-.305, 2.25, COL[1]-.04)])
for u, v in ((2.0, .006), (5.0, .006), (4.0, VD-.006)): UB(u-.04, u+.04, .3, .36, v-.004 if v > 1 else v, v if v > 1 else v+.004, M['white'])

# ======================= 바닥(타일 + 가구 그림자 굽기) =======================
def tex_floor():
    S = 64; Wp, Hp = int(UW/.3*S/2), int(VD/.3*S/2)  # 30cm 타일 = 32px
    Wp, Hp = 768, 768
    im = Image.new('RGB', (Wp, Hp)); d = ImageDraw.Draw(im)
    tw, th = Wp/(UW/.3), Hp/(VD/.3)
    for i in range(int(UW/.3)+1):
        for j in range(int(VD/.3)+1):
            v = random.randint(-7, 7); c = (198+v, 194+v, 180+v)
            d.rectangle([i*tw, j*th, (i+1)*tw, (j+1)*th], fill=c)
            for _ in range(30): d.point((i*tw+random.random()*tw, j*th+random.random()*th), fill=(c[0]-22, c[1]-22, c[2]-20))
            d.line([i*tw, j*th, (i+1)*tw, j*th], fill=(168, 163, 150)); d.line([i*tw, j*th, i*tw, (j+1)*th], fill=(168, 163, 150))
    for _ in range(18):  # 의자 바퀴 자국
        x, y = random.randint(150, 650), random.randint(150, 650); d.arc([x-60, y-30, x+60, y+30], random.randint(0, 180), random.randint(200, 360), fill=(150, 146, 134), width=3)
    sh = Image.new('L', (Wp, Hp), 0); sd = ImageDraw.Draw(sh)
    for u0, u1, v0, v1, k in FP:
        sd.rectangle([u0/UW*Wp-4, Hp-v1/VD*Hp-4, u1/UW*Wp+4, Hp-v0/VD*Hp+4], fill=int(255*k))
    for x0, x1, y0, y1 in ((0, Wp, 0, 14), (0, Wp, Hp-14, Hp), (0, 14, 0, Hp), (Wp-14, Wp, 0, Hp)): sd.rectangle([x0, y0, x1, y1], fill=60)
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    im = Image.composite(Image.new('RGB', (Wp, Hp), (70, 66, 58)), im, sh.point(lambda p: int(p*.85)))
    return save(im.filter(ImageFilter.GaussianBlur(.5)), 'lab_floor.jpg', 84)
fl = mat('floor', img=tex_floor())
UQ(fl, [(0, .006, 0), (0, .006, VD), (UW, .006, VD), (UW, .006, 0)], [(0, 0), (0, 1), (1, 1), (1, 0)])

# ======================= 내보내기 =======================
col = bpy.context.scene.collection
for name, (bm, m, uvl) in BMS.items():
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(m)
    ob = bpy.data.objects.new(name, me); col.objects.link(ob)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'rxn_lab.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'rxn_lab.glb'), export_format='GLB', export_yup=True, export_image_format='JPEG', export_normals=True)
coll = [[round(X(u1), 2), round(X(u0), 2), round(Z(v0), 2), round(Z(v1), 2)] for u0, u1, v0, v1 in COLL]
json.dump(coll, open(os.path.join(OUT, 'rxn_lab_boxes.json'), 'w'))
tri = sum(len(o.data.polygons) for o in col.objects)
print('OK', len(col.objects), 'objects', tri, 'faces', os.path.getsize(os.path.join(OUT, 'rxn_lab.glb'))//1024, 'KB')
