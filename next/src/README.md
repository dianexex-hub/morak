# 노곤(모락 NEXT) 코드 지도

`next/index.html`은 **자동 생성 파일**이다. 읽거나 고치지 말고, 아래 파일을 고친 뒤 `python3 next/build.py`를 돌린다(합치기 + 문법 검사).
게임 코드는 한 함수(`(function(){ … })();`) 안에 이어 붙여지므로, 파일끼리 변수·함수를 그대로 같이 쓴다. **순서가 중요하다** — 순서는 `_page.html`의 `@@include` 줄 순서.

브라우저 콘솔 오류가 `index.html:1234`로 나오면 `python3 next/build.py --where 1234` → 어느 파일 몇 번째 줄인지 알려 준다.

| 파일 | 내용 |
|---|---|
| `_page.html` | 페이지 뼈대(head, 스크립트 태그, `@@include` 순서) |
| `style.css` | CSS 전부(키오스크, 휴대폰 `@media`, `?fps` 상자, 비네트) |
| `body.html` | HTML·UI 요소(버튼, 매점 메뉴, 공지, 채팅, 귤 까기 상자, 인트로, 키오스크 `#kiosk`) |
| `core.js` | `VERSION`, 렌더러·장면, 하늘, 조명, 바닥 |
| `nx-load.js` | Blender 모형 불러오기 `nxLoad`, 바닥 `nxFloor`, 물 `nxWater`, 나무·석등 |
| `mountains.js` | 먼 산(Blender mountains.glb, 시간대 하늘색 셰이더) |
| `pools.js` | 탕(물 셰이더·물대·귤), 큰 폭포, 김, 석등·나무·담장, 표지판 |
| `building.js` | 건물(벽·바닥·계단·로비·프런트·키오스크·탈의실·실내탕·식당·2층 방), 문 |
| `sauna-outdoor.js` | 지하 찜질방, 바깥 매점, 동상, 세신 코너 |
| `avatar.js` | 아바타: 꾸미기 목록·`applyLook`·`build*`·`setOutfit`, 가상 손님·NPC |
| `nx-avatar.js` | 한 덩어리 4.5등신 아바타(`nxUpgrade`, `nxAnim`, `nxFit`), 머리카락·수건 모자·목수건 `hats.glb` 불러오기. 치수는 `next/tools/body_shape.py`와 같아야 함 |
| `me-bubble.js` | 내 아바타 `me`, 말풍선 |
| `audio.js` | 효과음·배경음(전부 Web Audio 합성) |
| `player.js` | 시간·하늘 갱신, 플레이어 조작, 계단, 충돌 |
| `intro.js` | 첫 화면 인트로 B(밤 노천탕)/C(동네 목욕탕 카운터) 접속마다 무작위(`?intro=b`·`c`로 고정) |
| `ui.js` | 공지·질문·자막, 매점·태그·배부름(음식 사진 `NXI`: snack_items.webp), 호출벨, 626호, 버전 알림, 들어가기 |
| `kiosk.js` | 셀프 체크인 키오스크 UI |
| `gyul.js` | 귤탕: 껍질 통, 농부+말, 순찰, 배달, 귤 까기 미니게임 |
| `online.js` | 온라인(P2P) 탕방, 상태 주고받기 |
| `voice.js` | 음성 채팅(시험): Trystero 마이크 스트림, 거리별 음량(`VC.NEAR`~`VC.FAR`), 귀마개·머리 위 🎧 |
| `newbaths.js` | 새 탕(v2.4): 슬라이드탕·바나나우유탕·쑥탕·얼음 냉탕, 이레즈미 손님 |
| `elevator.js` | 엘리베이터 |
| `roof.js` | 23층 옥상 |
| `play.js` | 놀거리: 탁구·계란·등 밀기·냉온탕 챌린지·TV·퇴장 영수증 |
| `frame-extra.js` | 매 프레임: 엘리베이터·옥상·놀거리 |
| `v4.js` | 지배인 심, 건물 문, 타워 외관, 탁구채, TV 소파, 안마의자 |
| `zonedef.js` | 네 구역 범위, 연못, 레일, 옮길 거리 |
| `campus.js` | 새 건물: 본채 통유리 멀리언·층 띠, 유리 복도, 한옥 날개채 모형(`assets/wings.glb`) |
| `towels.js` `shower.js` `bathpath.js` `mats.js` | 수건 더미, 샤워장, 탕 가는 길 효과, 벽 재질 |
| `relayout.js` | 탕·한옥을 구역으로 옮기기 |
| `nx-ground.js` | 바닥 가장자리 디테일(풀 포기·자갈·이끼 얼룩·낙엽, 탕 둘레) + 땅 얼룩 `nxZoneTone`. 돌바닥 반복 깨기 셰이더는 nx-load.js `nbPick` |
| `yard.js` | 출발역 마당 소품(자판기 코너·화단 쉼터·파라솔 탁자)과 `nxGroundDetail` 호출 |
| `zones.js` | 구역 바닥, 연못, 숲, 장터 노점, 석등·단풍·가로등 자리 |
| `metro.js` | 전동차 모형, 문, 전동차 소리 |
| `train.js` | 복선 레일(둘째 선로는 zonedef.js `RAIL2_PTS`), 연못 다리, 터널, 가운데 승강장 역·스크린도어·건널목, 3칸 전동차(부르는 1대 + 시간표 2대), 타고 내리는 손님 `PAX`, 걸어서 타기 `walkPath`, 전동차 충돌 `trainBlock` |
| `manual.js` | 직접 운전하는 초록 띠 한 칸 |
| `front.js` | 지배인 심 동작, 수건 받아야 입장 |
| `dine2.js` | 식당 2차: 쟁반·그릇 모형(손에 듦·테이블·김), 손님 NPC 3명(공유 시계), 벽 TV·호출번호 전광판·신문 꽂이, 주방 소리 |
| `dine3.js` | 식당 분위기(2026-12-30): 벽 아래 어두운 호두나무 판벽(돋을 판+몰딩), 붓글씨 현판 3(우걱우걱·밥심이 최고·한 그릇 뚝딱)·족자 2·붉은 낙관(캔버스 그림), 천장 검은 들보 4줄, 식탁 위 한지 등 6개(낮 은은·밤 또렷, 점광원 없음) |
| `rocks.js` | 바위: 각진 돌을 Blender 바위 4종(`assets/rocks.glb`, 색은 Blender에서 구움, 34m 밖은 가벼운 모형)으로 바꿔 끼움, 돌 없는 바깥 탕에 돌 테두리 |
| `food.js` | 식당 음식 모형: 쟁반 모형을 Blender `assets/food.glb`(`tools/food.py`)로 바꿔 끼움(메뉴 22종+옵션, 공용 부품 합치기·캐시), 메뉴판 사진 `assets/dine_menu.jpg` 불러오기(dine.js `DINE.mtDraw`로 다시 그림) |
| `showcase.js` | 식당 입구 양옆 유리 음식 견본 진열장 둘(틀 `assets/showcase.glb`, 안 음식은 food.js 모형 재사용, 가격표·유리·충돌) |
| `market.js` | 장터 노점 8칸 음식 Blender 모형(`assets/market.glb`, zones.js의 STALLS 위에 올림, 못 오면 zones.js의 예전 덩어리) |
| `rocks.js` | 바위: 각진 돌을 Blender 바위 4종(`assets/rocks.glb`)으로 바꿔 끼움, 돌 없는 바깥 탕에 돌 테두리 |
| `b1rework.js` | 지하 찜질방 정리(2026-12-26): 엘리베이터 벽 안, 계단 수건 게이트, 방 앉는 자리, 열기·소금 불빛·낮잠 연출, 바닥 질감, 천장 한지 등 |
| `crowd.js` | 사람끼리 충돌: 나↔손님·NPC(`pushPeople`), NPC 비켜 서기(`npcAvoid`) |
| `furniture.js` | 본채 소파·식당 식탁·의자를 Blender 모형(`assets/furniture.glb`)으로, 2층 안마의자는 `assets/massage.glb`, 데스크 소품·벤치·평상은 `assets/props.glb`로 바꿔 끼움 |
| `horse.js` | 귤 농부의 말·밀짚모자·바구니·귤을 Blender 모형(`assets/horse.glb` ← `tools/horse.py`)으로 바꿔 끼움. 말 다리는 `hLegs`, 꼬리 `HTAIL` |
| `slides.js` | 워터·귤 슬라이드 겉모습을 Blender 모형(`assets/slides.glb`)으로 바꿔 끼움 (타는 길·충돌·물 리본은 newbaths.js 그대로) |
| `hall.js` | 노곤 소극장 건물(장터 거리 끝): 껍데기 `assets/theatre.glb`, 의자 504석 `assets/theatre_seat.glb`(InstancedMesh), 계단·무대·로비 상자, 앞 간판·광장. 극장 안은 가까울 때만 그림. 수치 `HL`·`hallY`는 theatre.js |
| `theatre.js` | 소극장 공연(매 시 8분, 무대·연주자·지휘자) + 수건으로 자리 맡기. 건물 수치 `HL`, 바닥 높이 `hallY` |
| `fixbtn.js` | 관리자 「🔧 여기 고쳐줘」(버전 글자 5번 또는 `?dev` → 암호): 화면 사진+붙여 넣을 글, `?at=`로 같은 자리 다시 열기 |
| `loop.js` | 메인 루프 `frame` |
| `perf.js` | 성능: 메시 합치기, 김 인스턴싱, 해상도 자동 조절, `?fps` |

새 기능은 되도록 **새 파일**로 만들고 `_page.html`의 알맞은 자리에 `@@include 새파일.js` 한 줄을 넣는다(쓰는 변수보다 뒤, `loop.js`보다 앞).

- cliff.js — 큰 폭포 절벽(Blender cliff.glb)·돌·물 질감 섞기·폭포 물 막·거품 고리 (pools.js의 oldCliff가 대체 모습)
