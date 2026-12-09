# 모락 NEXT — 물 텍스처 (Blender 5.3)
# Blender 바다(Ocean) 모디파이어로 끝과 끝이 이어지는 잔물결 높이를 만들고,
#  1) water_n.png : 잔물결 기울기(노멀) — R,G = 기울기 x,z (0.5가 평평)
#  2) water_c.png : 빛 무늬(코스틱) — 그 물결로 햇빛을 굴절시켜 탕 바닥에 모이는 빛을 실제로 계산
# 한 장이 SIZE m. 셰이더에서 두 장을 서로 다른 방향·크기로 흘려 겹쳐 씀.
# 사용: /home/claude/bvenv/bin/python next/tools/water.py -- /home/claude/out
import sys, os, math
import numpy as np
import bpy

OUT = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/home/claude/out'
os.makedirs(OUT, exist_ok=True)
SIZE = 4.0      # m (한 장)
RES = 24        # 바다 해상도 (격자 = RES*16)
WIND = 2.6      # m/s — 온천이라 잔잔하게
TEX = 512
DEPTH = 0.9     # 물 깊이 m (빛 무늬 모이는 정도)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_plane_add(size=1)
ob = bpy.context.object
md = ob.modifiers.new('ocean', 'OCEAN')
md.geometry_mode = 'GENERATE'; md.spatial_size = int(SIZE); md.resolution = RES
md.wind_velocity = WIND; md.wave_scale = 1.0; md.choppiness = 0.0; md.damping = 0.5
md.wave_alignment = 0.1; md.wave_direction = 0.6; md.random_seed = 3; md.time = 7.0
md.repeat_x = md.repeat_y = 1; md.size = 1.0
dg = bpy.context.evaluated_depsgraph_get()
me = ob.evaluated_get(dg).to_mesh()
co = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
# 격자로 정리 (가장자리 한 줄은 반대편과 같은 자리라 뺌)
xs = np.unique(np.round(co[:, 0], 5)); ys = np.unique(np.round(co[:, 1], 5)); n = len(xs)
H = np.zeros((len(ys), n))
ix = np.searchsorted(xs, np.round(co[:, 0], 5)); iy = np.searchsorted(ys, np.round(co[:, 1], 5))
H[iy, ix] = co[:, 2]
H = H[:-1, :-1]; g = H.shape[0]
print('ocean grid', g, 'height std', H.std())
# TEX 크기로 주기 보간 (푸리에 리샘플 — 이음매 없음 유지)
F = np.fft.fft2(H); P = np.zeros((TEX, TEX), complex); h = g//2
P[:h, :h] = F[:h, :h]; P[:h, -h:] = F[:h, -h:]; P[-h:, :h] = F[-h:, :h]; P[-h:, -h:] = F[-h:, -h:]
Hh = np.real(np.fft.ifft2(P)) * (TEX*TEX)/(g*g)
px = SIZE/TEX
gx = (np.roll(Hh, -1, 1) - np.roll(Hh, 1, 1)) / (2*px)
gz = (np.roll(Hh, -1, 0) - np.roll(Hh, 1, 0)) / (2*px)
s = np.percentile(np.abs(np.concatenate([gx.ravel(), gz.ravel()])), 99.5)
print('slope p99.5', s)
SLOPE = 0.22   # 잔물결 최대 기울기(p99.5)로 맞춤 — 바다 모디파이어 크기 단위와 상관없이
gx *= SLOPE/s; gz *= SLOPE/s; s = SLOPE
nrm = np.stack([.5+.5*np.clip(gx/s, -1, 1), .5+.5*np.clip(gz/s, -1, 1), np.full_like(gx, .5)], -1)

# 빛 무늬: 위에서 내리쬐는 빛이 기울기만큼 굴절해 바닥(DEPTH 아래)에 닿는 자리를 세어 봄 (주기)
SUB = 2
yy, xx = np.meshgrid(np.arange(TEX*SUB), np.arange(TEX*SUB), indexing='ij')
gxs = np.repeat(np.repeat(gx, SUB, 0), SUB, 1); gzs = np.repeat(np.repeat(gz, SUB, 0), SUB, 1)
k = DEPTH * (1 - 1/1.33) / px / 1   # 굴절로 옆으로 밀리는 정도(px)
tx = ((xx/SUB - gxs*k) % TEX).astype(int); ty = ((yy/SUB - gzs*k) % TEX).astype(int)
C = np.zeros((TEX, TEX)); np.add.at(C, (ty.ravel(), tx.ravel()), 1.0)
C /= SUB*SUB
# 살짝 흐리게 (주기)
fk = np.fft.fftfreq(TEX)
G = np.exp(-(fk[None, :]**2 + fk[:, None]**2) * (2*np.pi*1.0)**2 / 2)
C = np.real(np.fft.ifft2(np.fft.fft2(C) * G))
C = np.clip((C - 1.0) / (np.percentile(C, 99.7) - 1.0), 0, 1) ** 1.3

from PIL import Image
Image.fromarray((nrm*255+.5).astype(np.uint8)).save(os.path.join(OUT, 'water_n.png'))
Image.fromarray((C*255+.5).astype(np.uint8)).save(os.path.join(OUT, 'water_c.png'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'water.blend'))
print('done')
