# 노곤 — 돌바닥의 높이·법선 그림 (assets/floor_n.png). floor.py와 같은 돌 자리라 floor.jpg와 딱 맞음.
# RG = 법선 x·y(타일 좌표), B = 높이(0 줄눈 ~ 1 돌 윗면). Blender 없이 numpy·pillow만 씀.
# 사용: python next/tools/floor_h.py -- <출력 폴더>
import os, re
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'floor.py'), encoding='utf-8').read()
exec(src[:src.index('# ---------- 색 ----------')])
from PIL import Image
# 게임에서 잘 보이게 floor.py보다 모서리를 넓고 둥글게(조약돌처럼 볼록하게), 돌마다 높낮이·기울기도 조금 크게
t2 = np.clip((E - JOINT*.6) / .15, 0, 1); dome = np.sqrt(1 - (1 - t2)**2)
h = dome * (.80 + off[ID]*12 + (tx[ID]*dxp + ty[ID]*dyp)*14 + pnoise(8, 30)*.022 + pnoise(40, 90)*.010)
h = np.clip(h, 0, 1)
RELIEF = .07                                        # m, 셰이더 NXR_D와 같게
px = TILE / N
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2*px) * RELIEF
gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2*px) * RELIEF
n = np.stack([-gx, -gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
im = np.stack([n[..., 0]*.5+.5, n[..., 1]*.5+.5, h], -1)
Image.fromarray((im*255+.5).astype(np.uint8)[::-1]).save(os.path.join(OUT, 'floor_n.png'))
