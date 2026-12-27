# 소극장 객석 시야 계산(2026-12-27): 줄 높이·무대 높이·의자 방향을 바꿔 가며 앞사람 머리·등받이·무대 앞단·휘장에 막히는 자리 수와 머리 위 여유를 센다.
# 사용: PROG=.14,.0135 STAG=0 LIP=0 SH=.9 EYE=1.2 K=.7 python3 next/tools/theatre_sight.py   (PROG=줄 올림폭 시작,증가분 · LIP=무대 앞단 높이 · SH=무대 높이 · EYE=앉은 눈높이 · K=의자를 무대 가운데로 돌리는 비율)
import math, statistics as st, sys, json
import os
y0=.25;STEP=float(os.environ.get('STEP','.2'));TOP=STEP*18;CZ=float(os.environ.get('CZ','92'));SX=73;RZ=45;RN=18;P=.58;STAG=int(os.environ.get('STAG','0'))
BL=[(-9.42,9),(-2.9,10),(4.2,9)]
SY=y0+float(os.environ.get('SH','1.0'));SZ=65.2;LIP=float(os.environ.get('LIP','.25'))      # 무대 바닥 높이, 무대 앞 z
EYE=float(os.environ.get('EYE','1.2'));HEAD_C=1.20;HEAD_R=.12;HEAD_TOP=1.32
PROG=os.environ.get('PROG')
if PROG:
    a,b=map(float,PROG.split(','));FY=[0]*RN;FY[RN-1]=y0+.2
    for r in range(RN-2,-1,-1):FY[r]=FY[r+1]+a+b*(RN-2-r)
else:FY=[y0+TOP-STEP*r for r in range(RN)]
def spos(R,s):
    x=SX+R*math.sin(s/R);z=CZ-R*math.cos(s/R);arc=-s/R;foc=math.atan2(SX-x,68-z);K=float(os.environ.get('K','.6'))
    return (x,z,arc+K*(foc-arc))
seats=[]
for r in range(RN):
    fy=FY[r];Rs=CZ-RZ-r-.62
    for bi,(bs,n) in enumerate(BL):
        for i in range(n):
            x,z,ry=spos(Rs,bs+i*P+P/2+(P/2 if (STAG and r%2) else 0));seats.append(dict(r=r,b=bi,i=i,n=n,x=x,z=z,ry=ry,fy=fy))
def eye(s):return (s['x']-math.sin(s['ry'])*.0,s['fy']+EYE,s['z']-math.cos(s['ry'])*.0)
def heads(s):return (s['x']-math.sin(s['ry'])*.12,s['z']-math.cos(s['ry'])*.12)
def backbox(s):
    # 등받이: 중심은 의자 뒤 .30, 가로 ±.26, 두께 ±.08, 높이 fy+.50~fy+1.14
    cx=s['x']-math.sin(s['ry'])*.30;cz=s['z']-math.cos(s['ry'])*.30;return cx,cz
def blocked(e,T,sf,full=True):
    # 눈 e에서 목표 T까지 선분이 앞쪽(더 낮은 줄) 사람 머리·등받이·무대 앞단·무대 옆 휘장에 막히는지. 반환: (막힘?, 최소 여유 C(m))
    dx,dy,dz=T[0]-e[0],T[1]-e[1],T[2]-e[2];L=math.sqrt(dx*dx+dz*dz)
    minC=9;blk=False
    for o in seats:
        if o['r']<=sf['r']:continue          # 같은 줄·뒷줄은 앞을 가리지 못함(안 보이는 쪽)
        # 머리 위치 (xz) 에서 선의 높이
        hx,hz=heads(o)
        px,pz=hx-e[0],hz-e[2];t=(px*dx+pz*dz)/(L*L)
        if t<0 or t>1:continue
        cxn,czn=e[0]+dx*t,e[2]+dz*t
        d=math.hypot(cxn-hx,czn-hz)
        if d<HEAD_R+.07:      # 머리 폭 안
            ly=e[1]+dy*t;C=ly-(o['fy']+HEAD_TOP)
            minC=min(minC,C)
            if C<0:blk=True
        # 등받이(빈 의자)
        bx,bz=backbox(o);px,pz=bx-e[0],bz-e[2];t=(px*dx+pz*dz)/(L*L)
        if 0<t<1:
            cxn,czn=e[0]+dx*t,e[2]+dz*t
            # 등받이 로컬 좌표
            fx,fz=math.sin(o['ry']),math.cos(o['ry']);lx=(cxn-bx)*fz-(czn-bz)*fx;lz=(cxn-bx)*fx+(czn-bz)*fz
            if abs(lx)<.26 and abs(lz)<.1:
                ly=e[1]+dy*t
                if ly<o['fy']+1.14:blk=True;minC=min(minC,ly-(o['fy']+1.14))
    # 무대 앞단(높이 SY+LIP 인 낮은 가림막 z 65.2~65.4)과 옆 휘장(x<65.5 또는 x>80.5, z 65.35)
    if T[2]>SZ+.4:
        t=(SZ+.3-e[2])/dz
        if 0<t<1:
            ly=e[1]+dy*t;lx=e[0]+dx*t
            if ly<SY+LIP:blk=True;minC=min(minC,ly-(SY+LIP))
            if (lx<65.5 or lx>80.5) and ly<6.2:blk=True;minC=min(minC,-1)
    return blk,minC
out={}
targets={'지휘자 머리':(73,SY+1.35,67.2),'지휘자 몸통':(73,SY+.9,67.2),'가운데 연주자 머리':(73,SY+1.3,69.5),'왼쪽 끝 연주자 머리':(69,SY+1.3,69.5),'오른쪽 끝 연주자 머리':(77,SY+1.3,69.5),'무대 앞 바닥(z67)':(73,SY+.05,67.0)}
rows=[]
for r in range(RN):
    rs=[s for s in seats if s['r']==r]
    res={}
    for tn,T in targets.items():
        bad=0;cs=[]
        for s in rs:
            b,c=blocked(eye(s),T,s)
            if b:bad+=1
            cs.append(c)
        res[tn]=(bad,min(cs))
    # 무대 바닥이 보이기 시작하는 깊이(앞 단 위로 넘어 보이는 지점): 가운데 의자
    s=[q for q in rs if q['b']==1][5];e=eye(s)
    d=math.hypot(SX-e[0],SZ-e[2]);slope=(e[1]-(SY+LIP))/max(d,.1)
    vis=(SY+LIP-SY)/slope if slope>0 else 99
    rows.append((r+1,len(rs),res,vis,s['fy']))
print('맨뒷줄 바닥높이',round(FY[0],2),'앞줄',round(FY[17],2));print('줄 | 눈높이 | 무대 바닥이 보이기 시작하는 깊이(앞단에서) | 막히는 자리(지휘자 / 가운데 연주자 / 왼끝 / 오른끝) | 최소 여유(지휘자)')
tot=0;tb=0
for r,n,res,vis,fy in rows:
    print(r,round(fy+EYE,2),'%.1fm'%vis,[res[k][0] for k in ['지휘자 머리','가운데 연주자 머리','왼쪽 끝 연주자 머리','오른쪽 끝 연주자 머리']],'%.2f'%res['지휘자 머리'][1])
    tot+=n
bad=sum(1 for s in seats if blocked(eye(s),targets['지휘자 머리'],s)[0])
print('지휘자 머리가 막히는 자리',bad,'/',len(seats))
# 양 끝 자리 시야각: 무대 폭(65.5~80.5)이 시야에 들어오는 각
for r in (0,9,17):
    for bi,idx in ((0,0),(2,8)):
        s=[q for q in seats if q['r']==r and q['b']==bi and q['i']==idx][0];e=eye(s)
        fa=s['ry']  # 바라보는 방향
        def ang(px,pz):return math.degrees(math.atan2(px-e[0],pz-e[2])-fa)
        print('줄',r+1,['왼끝','오른끝'][bi//2],'에서 무대 양끝 각도',round(ang(65.5,66)),round(ang(80.5,66)))
