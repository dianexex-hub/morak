# 노곤 지하 찜질방 방 질감 (푸리에 잡음 + numpy, cliff.py 와 같은 방식. Blender 파이썬에서 돌림) → next/assets/b1_*.jpg (이음매 없는 512, 색과 모서리 그림자까지 구움)
# 소금방 소금 벽돌 · 편백 판자 · 옥보석 자갈 모자이크 · 불가마 황토 · 습식 유약 타일 · 홀 온돌 장판 널
# 실행: /tmp/bvenv/bin/python next/tools/b1_tex.py -- next/assets   (bpy 5.3 + numpy + pillow)
import bpy, sys, os, math
import numpy as np
from PIL import Image
OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/out'
os.makedirs(OUT, exist_ok=True)
S = 512
yy, xx = (np.mgrid[0:S, 0:S]/S).astype(np.float32)
def tn(res, seed, oct=4, sx=1, sy=1):
    """이음매 없는 값 잡음(푸리에 저역). sx·sy 로 한 방향으로 늘림(결)."""
    r = np.random.default_rng(seed); out = np.zeros((S, S)); amp = 1; f = res
    for _ in range(oct):
        fy, fx = max(2, int(f*sy)), max(2, int(f*sx))
        g = r.random((fy, fx)); F = np.fft.fft2(g, s=(fy, fx)); P = np.zeros((S, S), complex)
        hy, hx = fy//2, fx//2
        P[:hy, :hx] = F[:hy, :hx]; P[:hy, -hx:] = F[:hy, -hx:]; P[-hy:, :hx] = F[-hy:, :hx]; P[-hy:, -hx:] = F[-hy:, -hx:]
        out += np.real(np.fft.ifft2(P))*amp; amp *= .5; f *= 2
        if f > S//2: break
    out -= out.min(); out /= max(out.max(), 1e-6); return out.astype(np.float32)
def save(name, rgb):
    Image.fromarray((np.clip(rgb, 0, 1)*255).astype(np.uint8)).save(os.path.join(OUT, name), quality=84)
def hexc(h): return np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)], np.float32)
def lerp3(a, b, t): return a[None, None, :]*(1-t[..., None]) + b[None, None, :]*t[..., None]
def cells(nx, ny, seed, stagger=True):
    """벽돌 칸: 칸 번호·칸 안 좌표(0~1)·가장자리까지 거리(0~.5)"""
    r = np.random.default_rng(seed)
    row = np.floor(yy*ny).astype(int); u = (xx*nx + (row % 2)*.5*stagger)
    col = np.floor(u).astype(int); fx = u - col; fy = yy*ny - row
    cid = (row*131 + (col % nx)*17) % 997; rnd = r.random(997)[cid]
    d = np.minimum(np.minimum(fx, 1-fx)/ (1.0), np.minimum(fy, 1-fy)*(ny/nx)*1.0)
    return rnd, fx, fy, d
# ---- 소금 벽돌 ----
def salt():
    nx, ny = 8, 9
    rnd, fx, fy, d = cells(nx, ny, 3)
    a, b = hexc('#e59a86'), hexc('#f8d2c2')
    base = lerp3(a, b, (rnd*.7 + tn(24, 5, 3)*.5).clip(0, 1))
    facet = tn(40, 8, 3, 1.2, 1.2); fine = tn(120, 9, 2)
    v = (.88 + .22*(facet-.5) + .10*(fine-.5))
    edge = np.clip(d/.07, 0, 1)                           # 모서리 둥글게 어두워짐
    hi = np.clip(1 - fy*1.6, 0, 1)*.10*edge               # 윗면 빛
    vein = np.clip(1 - np.abs(tn(10, 14, 4)-.5)/.012, 0, 1)*.35  # 하얀 결정 줄
    img = base*(v*(.55+.45*edge))[..., None] + hi[..., None] + vein[..., None]*.6
    mortar = (edge < .08)[..., None]; img = np.where(mortar, hexc('#b8685a')[None, None, :]*.85, img)
    save('b1_salt.jpg', img)
# ---- 편백 판자 ----
def hinoki():
    n = 12; col = np.floor(xx*n).astype(int); fx = xx*n - col
    r = np.random.default_rng(11); tint = r.random(n)[col % n]
    a, b = hexc('#d9b87e'), hexc('#efd6a4')
    base = lerp3(a, b, (tint*.8 + tn(6, 4, 2, 1, .2)*.3).clip(0, 1))
    warp = tn(8, 6, 3, .4, 2)
    grain = .5 + .5*np.sin((xx*n*3.2 + warp*4.0 + col*1.7)*2*np.pi)
    streak = tn(14, 7, 3, 1, .12)
    v = .92 + .07*(grain-.5)*2 + .12*(streak-.5)
    gap = np.clip(np.minimum(fx, 1-fx)/.05, 0, 1)
    # 옹이 4개
    for kx, ky, kr in [(.14, .3, .05), (.46, .72, .045), (.71, .18, .05), (.88, .6, .04)]:
        dd = np.hypot((xx-kx+.5) % 1 - .5, ((yy-ky+.5) % 1 - .5)*.9)
        ring = .5 + .5*np.sin(dd/kr*9); k = np.clip(1-dd/(kr*2.4), 0, 1)
        v = v - .22*k*(.4+.6*ring)
    img = base*(v*(.5+.5*gap))[..., None]
    save('b1_hinoki.jpg', img)
# ---- 옥보석 자갈 ----
def jade():
    r = np.random.default_rng(21); N = 190
    px, py = r.random(N), r.random(N)
    pal = [hexc(h) for h in ('#2f7a5a', '#3fa078', '#1e5a40', '#5cc095', '#2a6a60', '#9ad8b8', '#e6efe6', '#7a5aa0')]
    wts = np.array([.2, .2, .18, .14, .1, .08, .06, .04]); idx = r.choice(len(pal), N, p=wts/wts.sum())
    best = np.full((S, S), 9., np.float32); second = best.copy(); who = np.zeros((S, S), int)
    for i in range(N):
        dx = (xx-px[i]+.5) % 1 - .5; dy = (yy-py[i]+.5) % 1 - .5; d = np.hypot(dx, dy)
        m = d < best; second = np.where(m, best, np.minimum(second, d)); who = np.where(m, i, who); best = np.minimum(best, d)
    edge = np.clip((second-best)/.012, 0, 1)
    dome = np.clip((second-best)/.05, 0, 1)
    base = np.array(pal, np.float32)[idx][who]
    v = (.70 + .35*dome + .1*(tn(60, 23, 2)-.5))
    img = base*(v*(.35+.65*edge))[..., None]
    save('b1_jade.jpg', img)
# ---- 황토 ----
def clay():
    a, b = hexc('#9a5428'), hexc('#c98a52')
    n1, n2 = tn(5, 31, 4), tn(30, 32, 3)
    base = lerp3(a, b, (n1*.8 + n2*.2).clip(0, 1))
    layer = .5 + .5*np.sin((yy*9 + n1*1.2)*2*np.pi)
    straw = np.clip(tn(160, 33, 2, 1.0, .05)-.62, 0, 1)*3
    crack = np.clip(1 - np.abs(tn(7, 34, 4)-.5)/.012, 0, 1)
    v = .86 + .10*(layer-.5) + .07*(n2-.5)*2 + .1*straw - .18*crack
    save('b1_clay.jpg', base*v[..., None])
# ---- 습식 타일 ----
def tile():
    n = 16; fx, fy = (xx*n) % 1, (yy*n) % 1; d = np.minimum(np.minimum(fx, 1-fx), np.minimum(fy, 1-fy))
    r = np.random.default_rng(41); cid = (np.floor(yy*n).astype(int)*n + np.floor(xx*n).astype(int)); t = r.random(n*n)[cid]
    base = lerp3(hexc('#a9c1c8'), hexc('#cfe0e4'), (t*.6 + tn(12, 42, 3)*.4).clip(0, 1))
    edge = np.clip(d/.06, 0, 1); hi = np.clip(1-(fx+fy), 0, 1)*.1*edge
    img = base*(.6+.4*edge)[..., None] + hi[..., None]
    grout = (d < .035)[..., None]; img = np.where(grout, hexc('#6f858c')[None, None, :], img)
    save('b1_tile.jpg', img)
# ---- 홀 온돌 장판 널 (한 장 2m: 세로 4줄) ----
def floor():
    n = 4; row = np.floor(yy*n).astype(int); fy = yy*n - row
    r = np.random.default_rng(51); tint = r.random(n)[row % n]; off = r.random(n)[row % n]
    base = lerp3(hexc('#bf8744'), hexc('#d9a463'), (tint*.8).clip(0, 1))
    warp = tn(6, 52, 3, 1, .3)
    grain = .5 + .5*np.sin((yy*n*5 + warp*3 + row*2.1)*2*np.pi)
    streak = tn(5, 53, 4, .25, 1)
    seam = np.clip(np.minimum(fy, 1-fy)/.05, 0, 1)
    joint = (np.abs(((xx*2 + off) % 1) - 0) < .004)[..., None]
    v = .94 + .05*(grain-.5)*2 + .12*(streak-.5)
    img = base*(v*(.55+.45*seam))[..., None]
    img = np.where(joint, img*.6, img)
    save('b1_floor.jpg', img)
for f in (salt, hinoki, jade, clay, tile, floor): f()
print('저장', OUT)
