# 노곤 한옥 날개채 → 게임용 next/assets/wings.glb (Blender 5.3)
# nogon_campus.py 의 재질·hanok()·roof() 정의만 빌려 와서, 게임 좌표에 바로 놓고 내보낸다.
#   게임 (x, z) = Blender (x, -y). 마당(노천탕) = x -34~34, z -34~28, 본채(예전 건물 자리) = z 28~76.
#   서쪽 큰 채(본채 쪽) + 서쪽 작은 채 + 남쪽 긴 채(작은 채에 붙음) + 동쪽 채(본채 쪽) → 남동 모서리가 빈 ㅁ자.
# 실행: /home/claude/bvenv/bin/python next/tools/nogon_wings.py -- /home/claude/out  → wings.glb
import os, sys, math, bpy
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nogon_campus.py'), encoding='utf8').read()
exec(src[:src.index('# ---------- 배치')])
G = lambda x, z: (x, -z, 0)
WINGS = [  # 이름, 길이, 깊이, 게임 중심 (x, z), 정면 방향(rz)
    ('west_big',   34.0, 10.0, (-40.0,  17.0),  math.pi/2),   # z 0~34, 정면 = 동쪽(마당)
    ('west_small', 34.0,  8.8, (-39.4, -17.0),  math.pi/2),   # z -34~0
    ('south',      40.0,  8.8, (-15.0, -39.4),  0.0),         # x -35~5, 정면 = 북쪽(마당)
    ('east',       34.0,  8.8, ( 39.4,  15.0), -math.pi/2),   # z -2~32, 정면 = 서쪽(마당)
]
if __name__ == '__main__' or True:
    for n, L, D, (x, z), rz in WINGS: hanok(n, L, D, G(x, z), rz)
    # 절차 텍스처는 glTF로 안 나가므로 색 하나로 납작하게 (게임에서 Lambert로 바뀜)
    for m in bpy.data.materials:
        if not m.node_tree: continue
        b = m.node_tree.nodes.get('Principled BSDF')
        if not b: continue
        inp = b.inputs['Base Color']
        for l in list(inp.links):
            r = l.from_node
            while r.type != 'VALTORGB' and r.inputs and r.inputs[0].links: r = r.inputs[0].links[0].from_node
            if r.type == 'VALTORGB':
                a, c = r.color_ramp.elements[0].color, r.color_ramp.elements[1].color
                inp.default_value = tuple((a[i] + c[i]) / 2 for i in range(3)) + (1,)
            m.node_tree.links.remove(l)
        b.inputs['Transmission Weight'].default_value = 0
    bpy.ops.object.select_all(action='DESELECT')
    ms = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.join()
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'wings.glb'), export_format='GLB', use_selection=True, export_apply=True, export_texcoords=False)
    print('wings.glb', os.path.getsize(os.path.join(OUT, 'wings.glb')))
