# 모락 작업 규칙 (Cline 등 다른 코딩 도구용)
- 전체 규칙은 CLAUDE.md, 기준 자료는 docs/개발노트.md. 필요한 부분만 grep으로 찾아 읽는다.
- 노곤(모락 NEXT, `next/`): `next/index.html`은 자동 생성 파일이라 읽지도 고치지도 않는다. 코드 지도 `next/src/README.md`를 보고 해당 파일만 고친 뒤 `python3 next/build.py`.
- 파일은 통째로 읽기 전에 grep으로 위치를 먼저 찾는다(토큰 절약).
- 노곤 작업 브랜치는 feature/next. main에는 합치지 않는다.
