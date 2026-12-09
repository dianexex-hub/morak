# 노곤(모락 NEXT) 빌드: next/src/_page.html 의 「@@include 파일」 줄을 next/src/의 파일 내용으로 바꿔
# next/index.html 을 만든다. index.html 은 결과물이라 직접 고치지 않는다.
#
#   python3 next/build.py            → 합치기 + 문법 검사
#   python3 next/build.py --where 1234 → index.html 1234번째 줄이 src 어느 파일 몇 번째 줄인지
#                                         (브라우저 콘솔 오류 줄 번호를 찾을 때)
import os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src'); P = os.path.join(D, 'index.html')
HEAD = '<!-- 자동 생성 파일: next/build.py가 next/src/를 합쳐 만듦. 여기 말고 next/src/를 고칠 것 -->'

out, where = [], []          # where[i] = (파일, 그 파일의 줄 번호) — index.html i+1번째 줄
for i, line in enumerate(open(os.path.join(S, '_page.html'), encoding='utf8').read().rstrip('\n').split('\n')):
    m = re.fullmatch(r'@@include (\S+)', line)
    if m:
        body = open(os.path.join(S, m.group(1)), encoding='utf8').read().rstrip('\n').split('\n')
        out += body; where += [(m.group(1), k + 1) for k in range(len(body))]
    else:
        out.append(line); where.append(('_page.html', i + 1))
    if i == 0:                 # <!DOCTYPE html> 바로 다음에 안내 한 줄
        out.append(HEAD); where.append(('(자동 안내)', 0))

if len(sys.argv) > 2 and sys.argv[1] == '--where':
    f, k = where[int(sys.argv[2]) - 1]; print(f'src/{f} {k}번째 줄'); sys.exit()

s2 = '\n'.join(out) + '\n'
old = open(P, encoding='utf8').read() if os.path.exists(P) else ''
open(P, 'w', encoding='utf8').write(s2)
chk = "const s=require('fs').readFileSync(process.argv[1],'utf8');for(const m of s.matchAll(/<script>([\\s\\S]*?)<\\/script>/g))new Function(m[1]);console.log('OK')"
# v5.0부터 노곤이 기본 주소(/morak/)다: 같은 내용을 저장소 루트 index.html로도 씀 (경로만 루트 기준으로)
R = os.path.join(os.path.dirname(D), 'index.html')
root = s2.replace("'assets/", "'next/assets/").replace("'../trystero.mjs'", "'./trystero.mjs'")
root = root.replace(HEAD, '<!-- 자동 생성 파일: next/build.py가 next/src/를 합쳐 만듦(루트용). 여기 말고 next/src/를 고칠 것 -->')
open(R, 'w', encoding='utf8').write(root)
r = subprocess.run(['node', '-e', chk, P], capture_output=True, text=True)
print('index.html', 'changed' if s2 != old else 'unchanged', f'({len(out)}줄) ·', (r.stdout or r.stderr).strip()[:300])
sys.exit(r.returncode)
