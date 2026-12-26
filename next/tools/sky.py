# 노곤 NEXT — 하늘 구름 (Blender 5.3 Cycles, 월드 셰이더를 전방위로 구움)
# 결과: assets/sky_clouds.jpg (위쪽 반구만, 2048×512 전방위)  R=구름 짙기 · G=윗면 빛(두꺼운 곳 아래는 그늘) · B=가는 결
# 해·달·별·하늘색은 게임 셰이더가 시간대별로 입히고, 이 그림은 "구름 모양"만 담당 → 한 장으로 낮·노을·밤 모두.
# 구름은 하늘 위 평면에 깔린 것처럼 지평선으로 갈수록 촘촘해지게(원근) 만들었고, 지평선 아래는 비움.
# 사용: /tmp/bvenv/bin/python next/tools/sky.py -- OUT_DIR [SEED]
import sys, os, bpy
a = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
OUT = a[0] if a else '/tmp/work'; SEED = float(a[1]) if len(a) > 1 else 7.0
W, H = 2048, 1024
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'PANO'
try: cam.data.panorama_type = 'EQUIRECTANGULAR'
except Exception: cam.data.cycles.panorama_type = 'EQUIRECTANGULAR'
cam.rotation_euler = (1.5707963, 0, 0)   # 앞쪽이 +Y, 위가 +Z

w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True
nt = w.node_tree; nt.nodes.clear()
def N(t, x=0, y=0, **k):
    n = nt.nodes.new(t); n.location = (x*220, y*180)
    for kk, v in k.items(): setattr(n, kk, v)
    return n
def L(a, ao, b, bi): nt.links.new(a.outputs[ao], b.inputs[bi])
def M(op, x, y, a=None, b=None, c=None, clamp=False):
    n = N('ShaderNodeMath', x, y, operation=op, use_clamp=clamp)
    for i, v in enumerate((a, b, c)):
        if v is None: continue
        if isinstance(v, tuple): L(v[0], v[1], n, i)
        else: n.inputs[i].default_value = v
    return n, (n, 0)

tc = N('ShaderNodeTexCoord', -9, 0); sep = N('ShaderNodeSeparateXYZ', -7, 0)
# 월드의 Generated 좌표는 방향 d를 (d+1)/2로 준다 → 다시 -1~1로
dm = N('ShaderNodeMapping', -8, 0); dm.inputs['Scale'].default_value = (1, 1, 1)
nt.links.new(tc.outputs[os.environ.get('TCO','Object')], dm.inputs[0]); nt.links.new(dm.outputs[0], sep.inputs[0])
# 평면 투영: p = (x,y)/(z+0.16)
_, den = M('ADD', -6, -1, (sep, 2), 0.16)
_, px = M('DIVIDE', -5, 1, (sep, 0), den); _, py = M('DIVIDE', -5, 0, (sep, 1), den)
comb = N('ShaderNodeCombineXYZ', -4, 0); L(px[0], 0, comb, 0); L(py[0], 0, comb, 1); comb.inputs[2].default_value = SEED
def noise(x, y, scale, detail, rough, vec, dist=0.0):
    n = N('ShaderNodeTexNoise', x, y, noise_dimensions='3D'); n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough
    n.inputs['Distortion'].default_value = dist; nt.links.new(vec, n.inputs['Vector']); return n
# 기둥 모양: 길게 늘어진 가로 구름을 위해 x를 늘림
mp = N('ShaderNodeMapping', -3.4, 0); mp.inputs['Scale'].default_value = (0.8, 1.15, 1.0); nt.links.new(comb.outputs[0], mp.inputs[0])
warp = noise(-3, 2, 0.9, 2, 0.5, mp.outputs[0])
add = N('ShaderNodeVectorMath', -2, 1, operation='ADD'); nt.links.new(mp.outputs[0], add.inputs[0])
sc_ = N('ShaderNodeVectorMath', -2.6, 2, operation='SCALE'); sc_.inputs['Scale'].default_value = 0.45; nt.links.new(warp.outputs['Color'], sc_.inputs[0])
nt.links.new(sc_.outputs[0], add.inputs[1])
big = noise(-1, 1, 2.0, 5, 0.52, add.outputs[0], 0.15)
fine = noise(-1, -1, 7.0, 4, 0.5, add.outputs[0])
# 윗면 빛: 해 쪽(−p 방향)으로 살짝 옮긴 샘플과 비교 → 해 반대쪽 모서리가 어둡다
sh = N('ShaderNodeVectorMath', -2, -2, operation='ADD'); nt.links.new(add.outputs[0], sh.inputs[0]); sh.inputs[1].default_value = (0.07, 0.05, 0.0)
big2 = noise(-1, -3, 2.0, 5, 0.52, sh.outputs[0], 0.15)
def ramp(x, y, a, b):
    m = N('ShaderNodeMapRange', x, y); m.clamp = True; m.inputs['From Min'].default_value = a; m.inputs['From Max'].default_value = b; return m
# 가장자리 부드럽게(0.5 이상이 구름)
d = ramp(0, 1, 0.47, 0.66); nt.links.new(big.outputs['Fac'], d.inputs['Value'])
# 지평선 페이드 + 위쪽(천정)은 얇게
hz = ramp(0, 3, 0.02, 0.16); nt.links.new(sep.outputs[2], hz.inputs['Value'])
_, dens = M('MULTIPLY', 1.5, 1, (d, 0), (hz, 0))
# 빛: 원래 − 옮긴 것(= 해 쪽이 더 두꺼우면 그늘). 0.5 기준으로 밝게
_, diff = M('SUBTRACT', 1, -1, (big2, 1), (big, 1))
lt = ramp(2, -1, -0.12, 0.12); nt.links.new(diff[0].outputs[0], lt.inputs['Value'])
# 두꺼울수록 속이 어두움: 짙기 높으면 빛 낮춤
_, thick = M('SUBTRACT', 2, -2, 1.0, (d, 0))   # 가장자리(얇은 곳) 높음
_, litA = M('MULTIPLY', 3, -1, (lt, 0), 0.6)
_, litB = M('MULTIPLY', 3, -2, (thick[0], 0), 0.4)
_, lit = M('ADD', 4, -1, (litA[0], 0), (litB[0], 0), clamp=True)
fine_r = ramp(2, -3, 0.35, 0.65); nt.links.new(fine.outputs['Fac'], fine_r.inputs['Value'])
out = N('ShaderNodeCombineColor', 5, 0)
L(dens[0], 0, out, 0); L(lit[0], 0, out, 1); L(fine_r, 0, out, 2)
em = N('ShaderNodeEmission', 6, 0); nt.links.new(out.outputs[0], em.inputs['Color'])
wo = N('ShaderNodeOutputWorld', 7, 0); nt.links.new(em.outputs[0], wo.inputs['Surface'])
sc.render.filepath = os.path.join(OUT, 'sky_clouds_raw.png')
bpy.ops.render.render(write_still=True)
# 위쪽 반구만 잘라 JPEG로 (지평선 아래는 쓰지 않음)
from PIL import Image
im = Image.open(sc.render.filepath).convert('RGB').crop((0, 0, W, H//2))
im.save(os.path.join(OUT, 'sky_clouds.jpg'), quality=82, optimize=True)
print('ok', os.path.getsize(os.path.join(OUT, 'sky_clouds.jpg')))
