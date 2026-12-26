# 노곤 — 새 몸(4.5등신)의 치수와 모양 함수. avatar.py(몸)와 hats.py(머리카락·얼굴·수건·모자)가 같이 씀.
# 치수는 시안 그림(towel_3_*.jpg, 앞에서 약 15° 돌아본 각도)에서 잰 값: 머리(머리카락 포함) 높이 .33 = 키의 1/4.5.
# 좌표는 blender(z 위, 얼굴 -y). 게임 nx-avatar.js 의 NX_SH·NX_HIP·NX_KNEE·NX_NECK·NX_HC·NX_HS 와 같아야 함.
import math
import numpy as np

A = .8                                     # 묶는 자세의 팔 벌림(라디안) = NX_BIND
HEAD_C = np.array([0, 0, 1.295]); HEAD_R = np.array([.150, .145, .160])   # 가로·앞뒤·위아래: 살짝 갸름한 달걀형
NECK_Z = 1.15                              # 머리가 도는 자리(턱 바로 아래)
SH_X, SH_Z = .165, 1.03
HIP_X, HIP_Z, KNEE_Z = .085, .60, .31
ARM_LEN = .355                             # 어깨~손끝 구의 중심
Z_HEM, Z_ANK, Z_NECK, Z_CRO, X_SHD = .748, .08, 1.134, .572, .168    # 윗옷 밑단, 발목, 옷깃(이 위는 피부), 가랑이(골반/허벅지 경계), 소매가 시작되는 가로 자리
C_SLV, C_WRIST = .115, .31                 # 팔 구역 경계: 반팔 끝·손목
HS = HEAD_R/.27   # 예전 머리(반지름 .27, 중심 높이 1.15) → 새 머리 배율

# 몸통+목 옆모습: (높이, 가로 반폭, 앞뒤 반폭). 목은 가늘게 올라가고 옷깃에서 어깨로 비탈져 내려온다
PROF = np.array([
 (.535, .085, .070), (.555, .115, .070), (.585, .142, .086), (.63, .163, .100), (.70, .178, .114), (.78, .177, .118), (.88, .167, .118), (.95, .166, .117),
 (1.01, .170, .111), (1.05, .170, .101), (1.085, .157, .091), (1.112, .138, .084), (1.134, .113, .078), (1.144, .094, .072), (1.153, .079, .066), (1.17, .068, .060), (1.20, .064, .058)])

# 다리 줄이기(2026-12-26 다이앤 「다리가 너무 모델핏」): 모양은 위 치수로 만들고, 마지막에 골반~발목 사이만 LEG_CUT 만큼 눌러 줄임.
# hats.py 는 줄이기 전 좌표 그대로 씀(게임에서 머리 물건은 NX_HC0 기준, 목수건은 -NX_CUT 만큼 내림)
LEG_CUT = .07
def low(z):
    if z >= HIP_Z: return z - LEG_CUT
    return z if z <= Z_ANK else Z_ANK + (z-Z_ANK)*(HIP_Z-LEG_CUT-Z_ANK)/(HIP_Z-Z_ANK)

def sh(s): return np.array([s*SH_X, 0, SH_Z])
def adir(s): return np.array([s*math.sin(A), 0, -math.cos(A)])

def sd_ell(p, c, r):
    q = (p - np.asarray(c)) / np.asarray(r); k0 = np.linalg.norm(q, axis=-1); k1 = np.linalg.norm(q/np.asarray(r), axis=-1)
    return k0*(k0-1)/np.maximum(k1, 1e-9)
def sd_cap(p, a, b, ra, rb):
    a, b = np.asarray(a, float), np.asarray(b, float); pa, ba = p-a, b-a
    h = np.clip((pa @ ba)/(ba @ ba), 0, 1)
    return np.linalg.norm(pa - ba*h[..., None], axis=-1) - (ra + (rb-ra)*h)
def smin(a, b, k):
    h = np.clip(.5 + .5*(b-a)/k, 0, 1); return b + (a-b)*h - k*h*(1-h)
def _smooth(z, col):                       # 옆모습 값을 부드럽게 잇기(3차 에르미트)
    X, Y = PROF[:, 0], PROF[:, col]; m = np.gradient(Y, X)
    z = np.clip(z, X[0], X[-1]); i = np.clip(np.searchsorted(X, z) - 1, 0, len(X)-2)
    h = X[i+1]-X[i]; t = (z-X[i])/h
    return (2*t**3-3*t**2+1)*Y[i] + (t**3-2*t**2+t)*h*m[i] + (-2*t**3+3*t**2)*Y[i+1] + (t**3-t**2)*h*m[i+1]
def sd_torso(p):
    z = p[..., 2]; w, d = _smooth(z, 1), _smooth(z, 2); e = 2.3
    q = (np.abs(p[..., 0]/w)**e + np.abs(p[..., 1]/d)**e)**(1/e)
    f = (q-1)*np.minimum(w, d)
    return np.maximum(f, np.maximum(PROF[0, 0]-z, z-PROF[-1, 0]))

def parts(p):
    p = np.asarray(p, float); d = {}
    d['head'] = sd_ell(p, HEAD_C, HEAD_R)
    d['torso'] = sd_torso(p)
    for s in (-1, 1):
        k = 'L' if s < 0 else 'R'; S, D = sh(s), adir(s)
        d['leg'+k] = sd_cap(p, (s*HIP_X, 0, HIP_Z), (s*HIP_X, 0, KNEE_Z), .092, .070)
        d['shn'+k] = sd_cap(p, (s*HIP_X, 0, KNEE_Z), (s*HIP_X, 0, .08), .070, .048)
        d['foot'+k] = sd_ell(p, (s*.088, -.035, .042), (.055, .10, .045))
        # 팔: 위팔은 통통하고 손끝으로 갈수록 가늘어지는 한 줄기(따로 손목이 없음)
        d['arm'+k] = sd_cap(p, S, S+D*ARM_LEN, .058, .036)
    return d
def body_field(p):
    d = parts(p); b = d['torso']
    for k in 'LR':
        leg = smin(smin(d['leg'+k], d['shn'+k], .006), d['foot'+k], .035)
        b = smin(b, leg, .035); b = smin(b, d['arm'+k], .04)
    return b
def grad(f, p, e=.002):
    p = np.asarray(p, float); g = np.stack([f(p+np.eye(3)[i]*e)-f(p-np.eye(3)[i]*e) for i in range(3)], -1)/(2*e)
    return g/np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)

# ---------- 움푹한 곳을 따뜻하게 어둡히는 정점 색(점토 느낌). 광선으로 재는 부드러운 그늘 ----------
def ao_colors(V, N, trees, dist, strength=1.0, shade=(.60, .43, .38), n=72):
    from mathutils import Vector
    g = (1+5**.5)/2; H = []
    for i in range(n):
        z = 1-(i+.5)/n; r = math.sqrt(1-z*z); a = 2*math.pi*i/g; H.append((r*math.cos(a), r*math.sin(a), z))
    out = []
    for v, nn in zip(V, N):
        nn = Vector(nn).normalized(); t = nn.orthogonal().normalized(); b = nn.cross(t); o = Vector(v)+nn*.0025; occ = wt = 0
        for (x, y, z) in H:
            D = t*x+b*y+nn*z; wt += z; best = None
            for tr in trees:
                h = tr.ray_cast(o, D, dist)
                if h[0] is not None and (best is None or h[3] < best): best = h[3]
            if best is not None: occ += z*(1-best/dist)**.7
        k = min(1, occ/wt*strength); out.append([1+(c-1)*k for c in shade])
    return np.array(out)
