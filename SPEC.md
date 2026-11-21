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
