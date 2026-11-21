# Devvit 포트 대응표 (실물 어댑터는 계정 승인 뒤 — 미구현)
| 포트 | Devvit 호출(원문: 실측/devvit-댓글읽기-2026-11-21.md) | 상태 |
|---|---|---|
| CommentSource.comments_for_day | `reddit.getComments({postId, sort:'top', limit, pageSize}).all()` 또는 onCommentSubmit 누적 | 미실측 |
| StateStore | `redis` (설치당 5MB 요청, 비공개 100MB) | 미실측 |
| 하루 회차 진입 | `scheduler.tasks.daily-turn` cron `0 0 * * *` → `/internal/scheduler/daily-turn` → application.daily_cycle.run_turn | 미실측 |
도메인 점수(`Comment.score`)는 Devvit `Comment.score`에 대응.
