import { runTurn } from '../../application/dailyCycle.ts';
import { todaysRuleText } from '../../domain/rules.ts';
import { DevvitCommentSource } from './commentSource.ts';
import { keyCount } from './keys.ts';
import { DevvitPostPublisher } from './postPublisher.ts';
import { RedisStateStore } from './stateStore.ts';
import type { Deps } from './types.ts';

/** /internal/triggers/comment-submit — 글별 댓글 수만 센다(채택 판정은 하루 회차에서). */
export async function handleCommentSubmit(d: Deps, e: { postId: string; commentId: string }): Promise<void> {
  await d.redis.incrBy(keyCount(e.postId), 1);
}

/** /internal/scheduler/daily-turn — 상태를 먼저 저장한 뒤 새 글을 올린다(글 게시가 실패하면 day만 앞선 상태로 남는다 — 재시도 정책은 계정 뒤 실측). */
export async function handleDailyTurn(d: Deps): Promise<{ day: number; todaysRule: string; postId: string }> {
  const state = await runTurn(new DevvitCommentSource(d.reddit, d.redis), new RedisStateStore(d.redis));
  const rule = todaysRuleText(state);
  const postId = await new DevvitPostPublisher(d.reddit, d.redis, d.subredditName).publish(state.day, rule);
  return { day: state.day, todaysRule: rule, postId };
}
