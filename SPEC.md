# SPEC — rule-court (레딧 Game of the Day 출품작 핵심, 카드 C + 일몰 조항)

## 목적
매일 「오늘의 룰」 한 줄이 서고, 그 글의 댓글 중 최고 점수 문장이 다음 날 룰이 된다. 룰은 수명 N일 뒤 만료되고 판례 1줄을 남긴다. 18일이면 룰 수·만료 판례 수가 숫자로 쌓인다(우승게이트 idea_wow_condition·idea_moat_condition).

## 유비쿼터스 언어 (코드 이름과 일치)
- 룰(Rule): 문장 + 채택일 + 수명(lifespan_days). 만료일 = 채택일 + 수명.
- 하루 회차(Turn/day): 1부터 시작하는 날짜 번호. 회차 하나 = 댓글 수집 → 채택 → 만료 판정.
- 댓글(Comment): id·작성자·본문·점수·작성순서(seq)·removed.
- 금칙(Banned): 후보에서 빼는 조건(빈 문장·80자 초과·URL·금칙어·removed·점수<1·현재 시행 중 룰과 같은 문장).
- 일몰(Sunset): 룰이 만료일에 시행 목록에서 빠지는 일.
- 판례(Precedent): 만료된 룰 1줄 기록 `「문장」 N일 시행, D일차 만료`.
- 축적(Ledger): 룰 수(채택 누계)·만료 판례 수·무채택 일수·참여 댓글 수.
- 오늘의 룰: 시행 중 룰 중 가장 최근 채택된 것. 없으면 시드 룰.
- 종료 카드: 마지막 회차 뒤 축적을 문장으로 보여 주는 카드.

## 숫자 성공 조건
1. 시험 ≥ 20개 통과 (`python3 -m pytest tests`).
2. 18일 모의 진행(`python3 -m infrastructure.simulate`)이 룰 수·만료 판례 수·종료 카드 문구를 출력한다.
3. 같은 입력 → 같은 결과(결정성): 모의 2회 출력 동일.
4. 도메인은 프레임워크·SDK·I/O를 import하지 않는다(구조 시험이 검사).

## Given / When / Then
- G 댓글 점수 5·9·3 / W 회차 진행 / T 9점 댓글이 다음 룰.
- G 최고점 동점 / W 진행 / T 먼저 쓴 댓글(seq 작은 것), 그래도 같으면 id 사전순.
- G 최고 댓글이 금칙(URL·금칙어·80자 초과) / W 진행 / T 그것을 건너뛰고 다음 점수 댓글.
- G 적격 댓글 0개 / W 진행 / T 채택 없음, 무채택 일수 +1, 시행 룰 유지.
- G 룰 수명 3일, 1일차 채택 / W 4일차 진행 / T 시행 목록에서 빠지고 판례 1줄 생김(1일 채택 + 3 = 4일차 만료).
- G 18일 진행 / W 종료 / T 종료 카드가 룰 수·판례 수·무채택 일수를 문장으로 말한다.

## 비목표
UI·퍼즐·Devvit 업로드·playtest·개발자 등록·공개 게시·제출. Devvit 어댑터는 포트(인터페이스)와 가짜 구현만, 실물 호출은 계정 승인 뒤.
레딧 호출 한도·getComments 응답 시간은 미실측(실측/devvit-댓글읽기-2026-11-21.md).

## 구조 (역방향 import 금지)
domain ← application ← adapters ← infrastructure.
- domain/: 순수 규칙(rules.py)
- application/: 포트(ports.py)·회차 진행 유스케이스(daily_cycle.py)
- adapters/: 가짜 구현(fakes.py), Devvit 포트 대응표는 docs/devvit-ports.md
- infrastructure/: 모의 진행 스크립트(simulate.py), devvit.json 골격
레포 이름: rule-court (룰 법정 — 룰·판례·일몰의 비유).

## 단위 2 (2026-11-21) — TS 서버 어댑터·번들·첫 화면
- 비목표 갱신: 「UI」 중 **첫 화면 정적 렌더(오늘의 룰 한 줄 + 시작, 탭 대상 ≥44px)**만 연다. 퍼즐·인터랙션·Devvit 업로드·playtest·개발자 등록·게시·제출은 그대로 비목표.
- 구조(TS): `src/domain`(순수) ← `src/application`(포트·runTurn) ← `src/adapters`(`devvit/`: commentSource·stateStore·postPublisher·handlers + 가짜) ← `src/server`(Hono 진입).
- 숫자 성공 조건: TS 시험 ≥20(`npm test`) · Python 18일 모의 표·종료 카드와 TS 결과 글자 일치(fixtures/sim18.json) · `tsc` 오류 0 · `npm run build` 번들 생성(로그인 불필요) · 390×844 캡처 1장.
- 회차 규칙(Devvit): day회차에 읽는 댓글 = (day-1)일차에 올린 글의 getComments(top, 100). 글 id는 redis `rc:post:<day>`, 상태는 `rc:state`(JSON), 글별 댓글 수는 `rc:count:<postId>`.
- 한계: 실물 reddit·redis·scheduler 호출은 가짜로만 시험. 번들이 Devvit 런타임에서 부팅되는지는 계정 승인 뒤 playtest로만 확인된다.

## 단위 3 (2026-11-21) — 클라이언트 항목·트리거 페이로드·게시 재시도
- 비목표는 그대로: Devvit 로그인·업로드·playtest·개발자 등록·공개 게시·제출.
- 클라이언트 항목: `devvit.json`의 `post.dir=dist/client`, `post.entrypoints.default.entry=index.html`(height tall). 근거 = `node_modules/@devvit/shared-types/schemas/config-file.v1.json`(`post.dir`·`entrypoints`·`Entrypoint`). 검증 = `npm run validate-config`(스키마 + 참조 파일 존재).
- onCommentSubmit: 정의 = `@devvit/protos` events.d.ts `CommentSubmit{comment?, post?}`, `CommentV2{id, postId}`, `PostV2{id}` — 전부 선택 필드. 어댑터 `parseCommentSubmit`은 `post.id` 우선·없으면 `comment.postId`, 둘 중 하나라도 없으면 null이라 세지 않는다.
- 재시도 정책(Given/When/Then):
  - Given 게시가 3번 모두 실패 / When 일일 회차 / Then 상태 미저장(day 불변)·예외 전파, 다음 호출이 같은 날을 다시 한다.
  - Given 게시가 첫 시도만 실패 / Then 0.5s 뒤 재시도로 성공, day는 1만 오른다.
  - Given 게시 성공 뒤 상태 저장 실패 / When 다음 호출 / Then 게시자가 멱등(`rc:post:<day>` 있으면 재사용)이라 글은 하루 1개.
  - 순서: 읽기 → 진행(메모리) → 게시(≤3회, 500ms·1000ms 간격) → 저장.
- 숫자 성공 조건: TS 시험 ≥45 · tsc 오류 0 · 번들 빌드 성공 · `validate-config` 오류 0.
- 한계(계정 뒤): 실제 접두 형식(t3_)·scheduler 실발화·웹뷰 실제 표시·재시도 간격이 Devvit 실행 시간 한도 안인지는 미실측.

## 단위 4 (2026-11-21) — 18일 모의 카드·요약표·영상
- 목적: 「18일이면 룰·판례가 숫자로 쌓인다」를 계정 없이 눈에 보이게. 입력은 fixtures/sim18.json(새 규칙 0). 비목표: Devvit 로그인·업로드·playtest·개발자 등록·공개 게시·제출.
- 유비쿼터스 언어: 일차·시행 룰·채택·만료 판례·평균 수명(만료 룰의 만료일차−채택일차 평균, 만료 없으면 「-」)·오늘의 룰.
- Given 18일 모의 / When 카드 렌더 / Then 카드 18장(390 폭)·요약표 18행, 시행 룰·채택·판례·오늘의 룰이 패리티 표와 같고 18일차 = 채택 16 · 판례 11.
- 숫자 성공 조건: TS 시험 ≥48(실측 54) · 카드 18 · 영상 30초 무음 1개 · tsc 오류 0 · 카드 렌더 경로에 Devvit import 0.

### UI 수용기준 (notes/원칙-디자인 체크리스트 10 구체화 · 주 화면: mobile)
1. 모바일 퍼스트: 카드 폭 390, viewport 메타, 가로 스크롤 0. 2. 한 화면 한 질문: 입력 없음(읽기 전용 카드), 오늘의 룰 1줄이 주인공. 3. 타이포: 룰 26px 굵게 · 목록·판례 16px · 소제목 14px · 보조 13px(최소). 4. 여백: 간격 8·16·24 배수, 라운드 16. 5. 버튼: 해당 없음(정적 카드, 탭 대상 없음). 6. 숫자 먼저: 하단 누적 숫자 3칸 28px(채택·만료 판례·평균 수명). 7. 근거는 접힘: 해당 없음(표는 summary.md로 분리). 8. 마이크로카피: 「시행 중인 룰」「오늘 만료된 판례」 평문, 없으면 「오늘 만료된 룰 없음」. 9. 색: 흰 배경 + 파랑 #1b64da + 만료 빨강, 글자 대비 ≥4.5:1(`ui_audit` contrast). 10. 성능: 외부 폰트·CDN 0(`ui_audit` external_dep).

## 단위 6 (2026-11-21) — 계정 없이 도는 60초 한 판
- 목적: 모의 심사 공통 감점 「시작 버튼 뒤 60초 한 판 없음」을 닫는다. 로컬 브라우저에서 시작 → 오늘의 룰 읽기 → 댓글 후보 3개 중 1개 투표 → 내일의 룰 확정 + 판례 1줄까지 한 판. 입력은 fixtures/sim18.json(새 규칙 0), 댓글은 합성이다.
- 비목표: Devvit 로그인·업로드·playtest·개발자 등록·공개 게시·제출·가입·결제. 실제 레딧 댓글·실제 사용자 투표는 다루지 않는다(가짜 Devvit 어댑터 = 기존 FakeCommentSource).
- 유비쿼터스 언어: 한 판(Round) = 하루 회차 1개를 사람이 직접 진행. 후보(Candidate) = 그날 적격 댓글 중 문장이 서로 다른 점수 상위 3개(같은 문장은 높은 점수 1개). 내 표(Vote) = 고른 후보에 +5점(VOTE_BONUS)을 더해 도메인 advance가 채택을 정한다. 결과(Outcome) = 내일의 룰·그날 만료 판례·걸린 시간(elapsedMs). 단계(Phase) = ready → rule → vote → result.
- 구조: `src/application/round.ts`(상태 기계, 시계는 인자로 받음, domain만 import) ← `src/client/roundView.ts`(HTML 문자열 렌더, 순수) ← `src/client/roundMain.ts`(DOM 연결, 번들 `docs/play/play.js`). 도메인은 변경 없음.
- Given/When/Then:
  - G 단계 ready / W 시작 / T 단계 rule, 오늘의 룰 문장 표시.
  - G 단계 rule / W 후보 보기 / T 단계 vote, 후보 정확히 3개(문장 중복 0).
  - G 단계 vote, 후보 A·B·C / W B에 투표 / T 단계 result, B 점수 +5 반영한 advance 결과가 내일의 룰이 된다(B 원점수 + 5가 최고일 때 B가 채택).
  - G 그날 만료되는 룰이 있음 / W 결과 / T 판례 1줄 `「문장」 N일 시행, D일차 만료` 표시. 없으면 「오늘 만료된 룰 없음」.
  - G 시작~투표 사이 60초 초과 / W 투표 / T 결과는 나오되 within60s=false.
  - G 잘못된 단계에서 조작(ready에서 투표 등) / T 상태 불변.
- 숫자 성공 조건: TS 시험 ≥60(`npm test`) · tsc 오류 0 · build 성공 · 실제 클릭 한 판 걸린 시간 ≤60초(Playwright 녹화로 실측) · 390폭 캡처 3장(시작·투표·결과) · 가로 스크롤 0 · 탭 대상 ≥44px · 한 판 경로에 Devvit import 0.
- UI 수용기준(단위 4 기준 준용): 모바일 390 폭, 한 화면 한 질문(룰 읽기 / 3택 투표 / 결과), 버튼 높이 ≥56px, 외부 폰트·CDN 0, 글자 최소 13px.

## 단위 7 (2026-11-21) — 한 판을 devvit.json 클라이언트 진입점에 꽂기
- 목적: 단위 6 한 판이 별도 정적 페이지(`docs/play`)로만 돌았다. `devvit.json`의 `post.dir`(`dist/client`)·`entrypoints.default.entry`(`index.html`)가 가리키는 **같은 빌드 산출물 하나**에서 첫 화면 → 한 판 → 결과가 돌게 해, 계정 승인 즉시 playtest로 넘어갈 수 있게 한다. 상태 기계(`round.ts`)는 재사용, 새 규칙 0. 모의 심사 공통 감점 「합성 꼬리표」를 화면에서 없앤다.
- 비목표: Devvit 로그인·업로드·playtest·개발자 등록·공개 게시·제출·가입·결제. 실제 레딧 댓글·투표 연결(서버 API로 댓글을 받는 일)은 계정 뒤. 댓글은 여전히 fixtures/sim18.json 합성 데이터(데모 모드).
- 유비쿼터스 언어: 진입점(Entrypoint) = devvit.json `post.dir`+`entry`. 합성 꼬리표 = 합성 댓글 끝의 ` (일차-번호)`. 데모 설정(DemoConfig) = `{ day, voteBonus }` 한 곳(`src/client/demoConfig.ts`). 내 표 가산(voteBonus)은 데모 값이며 Round가 들고 다닌다.
- Given/When/Then:
  - G 빌드 / W `npm run build` / T `dist/client/index.html`이 `play.js`를 부르고, 두 파일이 devvit.json이 가리키는 경로에 있다(`dist/client/play.js`).
  - G 그 번들을 jsdom에서 부팅 / W 시작→후보 보기→투표 클릭 / T 첫 화면→룰→후보 3→결과가 이어지고 판례 1줄이 나온다.
  - G 어떤 단계든 / W 화면 글 / T 「(숫자-숫자)」 꼬리표 0개.
  - G voteBonus 설정을 바꾼 Round / W 투표 / T 결과가 그 값으로 계산되고 안내 문구도 그 값을 보인다(고정 「+5」 문구 0).
  - G 꼬리표를 떼서 같은 문장이 둘이 됨 / W 후보 / T 같은 문장은 높은 점수 1개(기존 후보 규칙).
- 숫자 성공 조건: TS 시험 ≥75 · tsc 오류 0 · build 성공(서버+클라이언트 한 명령) · validate-config 통과 · 화면 꼬리표 0 · 실제 클릭 한 판 ≤60초 · 390폭 캡처 3장(번들에서) · 진입 번들 시작~결과 클릭 경로에 Devvit import 0.
- 한계: Devvit 웹뷰에서의 부팅·서버 API 호출은 계정 승인 뒤 playtest로만 확인.

## 단위 8 (2026-11-25) — 룰이 플레이를 바꾸는 한 판 + 영어 화면 + README
- 목적: 모의 2판 공통 감점 「룰을 앱이 강제하지 않는다·즐기는 플레이가 없다」(D8)·화면 한국어(D12)·종료 카드 유도 없음(D7)·README 없음(D6)·만료 겹침 시험 없음(D10)을 닫는다.
- 놀이: 증거물(Exhibit = 색 4 × 모양 4 × 숫자 1~9) 12개를 시행 중인 법(최대 5개)에 비춰 ALLOW/BAN으로 판정한다. 60초. 새 법이 옛 법을 이긴다. 법이 만료되면 다음 날 판정이 바뀐다.
- 유비쿼터스 언어: 법안(Bill) = 정해진 문법에 맞는 댓글. 법(Law) = 채택된 법안. 판정(Verdict) = ban|allow. 사건 묶음(Docket) = 그날 증거물 12개(일차로 결정, 모두에게 같다). 시드 법 = `Ban red`.
- 문법: `(Ban|Allow) [even|odd] [red|blue|green|yellow] [circles|squares|triangles|stars]`, 속성 ≥1, 대소문자·단복수·끝 마침표 무시. 문법 밖 댓글은 잡담이라 법안이 아니다.
- Given/When/Then:
  - G 법 `Ban red`(1일) 뒤 `Allow red stars`(2일) / W 빨간 별 / T allow, 빨간 원 / T ban.
  - G 법 만료일과 새 채택일이 같은 날 / W advance / T 만료가 먼저라 같은 문장을 다시 채택할 수 있다.
  - G 문법 밖 최고 득표 댓글 / W 하루 회차 / T 건너뛰고 다음 법안.
  - G 같은 일차 / W Docket 두 번 / T 같다. 일차가 바뀌면 다르다(3회 날짜 경계).
  - G 법이 매치를 가른다 / T Docket은 ban 6 · allow 6(가능할 때).
  - G 60초 초과 / W 판정 / T 게임 종료, 그 판정은 세지 않는다.
  - G 같은 사용자가 같은 날 두 번 끝냄 / T 연속일·집계는 1번만.
  - G 지난 날 글 / W 열기 / T 닫힌 법정, 법안 제출 거부.
- 서버 API: GET /api/today · POST /api/finish · POST /api/bill(사용자가 「File」을 눌렀을 때만 그 사용자 이름으로 댓글 1개). 응답은 전부 서버가 판정.
- 숫자 성공 조건: 시험 ≥85 실패 0 · tsc 0 · build 성공 · validate-config 통과 · 클라이언트 번들 속 한글 0 · 390 가로 스크롤 0·버튼 ≥56px · 60일 Docket 전수에서 판정 양쪽 존재.
- 비목표: 개발자 등록·업로드·playtest·게시·제출.

### UI 수용기준 (주 화면: mobile)
한 화면 한 질문(증거물 1개) · 첫 화면 이름+날짜(Day N)+시작 버튼 · 본문 ≥16px · 버튼 ≥56px · 색은 이름도 함께 적는다(색각) · 외부 폰트·CDN 0 · 오답이면 어느 법이 갈랐는지 1줄.

## 단위 9 (2026-11-25) — 512px 인라인에 맞는 증거물 보관소 화면
- 목적: ① Devvit 인라인 높이 상한 512px(`devvit` config 스키마: 72~512)에서 플레이 화면이 626px라 판정 버튼이 화면 밖이던 결함을 없앤다. ② 모의 r3 공통 감점 「도형뿐, 테마·움직임 근거 없음」을 닫는다.
- 유비쿼터스 언어: 판정 기록(Ruling) = {증거물, 내 판정, 맞음, 가른 법}. 꼬리표(Tag) = 증거물 1개가 달린 종이. 도장(Stamp) = 직전 판정 표시. 판정표(Sheet) = 12개 판정 기록 요약.
- Given/When/Then:
  - G 한 판 / W n번 판정 / T `history` 길이 n, 각 행의 law가 `judge`와 같다. 시간 초과 판정은 안 남는다.
  - G ready / W 첫 화면 / T 예시 꼬리표 1개가 맨 위 법이 실제로 가르는 증거물이고 도장이 그 판정이다.
  - G 판정 직후 / W play 화면 / T 도장 1개 + 가른 법 줄이 강조된다(맞아도 틀려도). 법이 없으면 강조 0.
  - G done / W 결과 / T 판정표 12칸, 맞음 수 = correct, 안 한 칸은 빈칸.
  - G prefers-reduced-motion / T 움직임 0.
- 숫자 성공 조건: 4화면 × 폭 390·343·320 × 높이 512에서 scrollHeight ≤512 · 가로 넘침 0 · 모든 버튼 ≥44px · 시험 ≥78 실패 0 · tsc 0 · 본문 ≥16px · 그라디언트 0 · 외부 자원 0.
- 비목표: 소리, 레딧 테마 흉내(Snoo·karma), 업로드·등록·게시.

### 화면 흐름(과업 수)
| 화면 | 과업 수 | 과업 | 대안안(구성도) | 채택 |
|---|---|---|---|---|
| 시작 | 1 | 법 읽고 시작 | 예시 꼬리표 → 시작 | 유지(글 설명을 예시로 바꿈) |
| 판정 | 1 | Ban/Allow | 법 목록 화면 → 증거물 화면 분리 | 유지 — 법을 외우게 하면 부담(J2 지적) |
| 결과 | 1 | 결과 보고 법안 쓰기 | 결과 → 법안 목록 | 유지, 종료 화면 1개(공고 「Don't overwhelm players with multiple end screens」) |
| 법안 | 1 | 대상 고르고 File | 속성별 4스텝 | 유지 — 4탭이 1화면에 들어감 |

## 단위 11 (2026-11-25) — Devvit Rules 삭제 의무(조건표 93 선행)
- 목적: Devvit Rules 원문 「On PostDelete and CommentDelete event triggers, you must delete all content related to the post and/or comment … This includes data that is in the Redis/KVs」·「When a user account is deleted, the related user ID (t2_*) must be completely removed from your hosted datastores」(https://developers.reddit.com/docs/devvit_rules, raw/2026-11-25-실측-reddit-해커톤-수상작-유사게임.md)를 코드로 지킨다. 단위 10에서 찾은 결함(트리거 onCommentSubmit뿐·삭제 처리 0·Rule이 author 저장)을 닫는다.
- 유비쿼터스 언어: 출처(source) = 법(Rule)이 태어난 댓글 id(`commentId`). 잊기(forget) = 그 출처의 법을 시행 목록에서 빼고, 이미 판례가 됐으면 판례 문장을 「[deleted]」로 바꾸는 일 — 축적 숫자(채택 수·판례 수)는 내용이 아니라 그대로 둔다. 사용자 흔적 = `rc:streak:<t2_id>` 키.
- Given/When/Then:
  - G 댓글 c1에서 태어난 법이 시행 중 / W CommentDelete(c1) / T 시행 목록에 c1 법 0, 작성자 이름 0, 채택 수 불변.
  - G c1 법이 이미 판례 / W CommentDelete(c1) / T 판례 문장에 원문 0(「[deleted]」), 판례 수 불변.
  - G 관계없는 댓글 삭제 / W CommentDelete(c9) / T 상태 불변(저장 안 함도 허용).
  - G d일차 글 P에 rc:day·rc:count·rc:post:d 키, P 댓글에서 d+1일차 법 / W PostDelete(P) / T 세 키 삭제 + d+1일차 출처 법 잊기.
  - G 사용자 기록 / W finish / T `rc:streak:<id>`에 만료 3일(259200초)이 걸린다 — Devvit Web 0.15.4 설정 스키마에 계정 삭제 트리거가 없어(onAccountDelete 0개, config-file.v1.json 트리거 21종 실측) t2_ id는 마지막 플레이 3일 뒤 저장소에서 스스로 사라진다.
  - G 삭제 페이로드에 id 없음 / T null, 아무것도 안 함.
- 숫자 성공 조건: 시험 ≥87 실패 0 · tsc 0 · validate-config 0 · devvit.json 트리거에 onCommentDelete·onPostDelete.
- 비목표: 등록·업로드·playtest·게시. 실제 삭제 이벤트 페이로드 접두(t1_·t3_)는 playtest 전 미실측 — 양쪽 다 받는다.

## 단위 19 (2026-11-26) — 법 0개 날·작성자 미보관·선례 대비·근거 폭 (레드팀 2·3·4·6·7문)
- 목적: 레드팀 최대 패인 「앱 0 + 댓글 0이면 법 0 → 빈 판」(3문)과 난이도 곡선 없음(2문)을 닫고, 작성자 이름 보관(4문)·선례 1개만 댄 새로움 주장(6문)·1경로 결론(7문)을 없앤다.
- 유비쿼터스 언어: 집 법(House law) = 커뮤니티 법이 모자랄 때 개발자가 정해 둔 하루짜리 법, 커뮤니티 법 뒤(낮은 우선순위)에만 붙는다. 요일 난이도(HOUSE_CURVE) = 회차 주 7일의 최소 법 수 1·2·2·3·3·4·4. 집 법 사슬 = 일반 금지 → 예외 허용 순서 4개, 주마다 다음 사슬(3개 순환).
- Given/When/Then:
  - G 댓글 0인 60일 / W 매일 사건 묶음 / T 판정에 Ban·Allow가 둘 다 있다(전부 Allow 판 0).
  - G 댓글 0 / W 1~8일차 / T 법 수 1·2·2·3·3·4·4·1, 전부 house.
  - G 커뮤니티 법 2개, 6일차(목표 4) / T 커뮤니티 2개가 앞, 집 법 2개가 뒤. 커뮤니티 5개면 집 법 0. 같은 문장은 집 법에서 뺀다.
  - G 레딧 댓글 작성자 이름 / W 댓글 읽기→하루 회차→/api/today / T 상태·redis·API 어디에도 이름 0, laws 항목에 author 키 없음.
  - G README·폼 / T 「show off their score」「done well before」「text and author」 0, 선례 7개 이름, 비교표에 Hustlers·Crown N Chaos, 「not yet observed」「we have not played」 표기.
- 숫자 성공 조건: 시험 ≥112 실패 0 · tsc 0 · build 성공 · validate-config 0 · measure_viewport fail 0.
- 비목표: 등록·업로드·playtest·게시·제출. 집 법 난이도가 사람에게 실제로 알맞은지는 플레이 시험 전 미실측.

## 단위 22 (2026-12-03) — 모의 r6 열린 결함 E2·E3·E6 (닫힌 포스트·오늘 포스트 길·결과 공유)
- 목적: 지난 포스트를 연 사람이 그날의 법을 보고 한 번에 오늘 포스트로 가며, 판결 결과를 댓글 한 줄로 남겨 포스트에 글이 늘게 한다(반대편 도시에 N2 「Apps that lead to more posts are the ones that win」).
- 유비쿼터스 언어: 그날 법(laws of the day, `rc:laws:<day>` 스냅숏) · 오늘 포스트(today's post, `rc:post:<state.day>`) · 판결 공유(ruling share = 사용자가 누른 뒤 그 사용자 이름으로 달리는 결과 댓글 1개).
- Given/When/Then:
  - G 1일차 법 「Ban red」, 2일차에 커뮤니티 법 「Ban stars」 채택 / W 1일차 포스트를 연다 / T laws = 1일차 스냅숏(「Ban red」 맨 위), postDay=1, todayPostId=2일차 글 id.
  - G 스냅숏이 없는 옛 포스트 / W 연다 / T 지금 법으로 대신 보인다(빈 화면 없음).
  - G 닫힌 포스트 화면 / T 「Day N docket」 제목 + 「Go to today's court」 버튼(오늘 포스트 id 있을 때만).
  - G 판결 끝(12판정) / W Share 누름 / T 「Rule Court Day N: 10/12 in 23.4s」 + 🟩🟥 12칸 격자 댓글 1개(runAs USER), 같은 사용자·같은 날 두 번째는 거절.
  - G correct가 격자 🟩 수와 다르거나 칸 수 ≠ 12 / T 거절(bad share), 댓글 0.
  - G 공유 댓글 / W 하루 회차 / T 법안 문법이 아니라 채택 후보에서 빠진다.
  - G 공유 버튼 「Post my grid」(누르면 댓글이 올라감을 이름으로 밝힘), 누른 뒤 「Posted to the comments by the Rule Court app」(Devvit Rules 「Until your app is approved … posted from your Devvit app account」 — E7은 문구 유지, 12/03 개발자 본인 이름은 playtest 예외로 보고 사용자 이름이라 쓰지 않음).
- 숫자 성공 조건: 새 시험 ≥6 실패 먼저 → 통과 · 전체 TS 통과 · tsc 0 · build · validate-config 0.
- 함께 고침: 12/03 단위 21이 첫 화면에 견본·예시를 넣어 512px 인라인에서 「Take the bench」가 화면 밖(measure_viewport start·live-start FAIL 6) → 견본을 한 줄(44px 그림+이름+도장)로.
- 비목표: 공개 서브 게시·앱 publish·사람 모집(사람 몫), 법안 문법 확장(E10), 시각 연출(E4·E5).
