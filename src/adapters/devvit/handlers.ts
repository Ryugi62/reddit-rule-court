import { runTurnAndPublish, type PublishOptions } from '../../application/dailyCycle.ts';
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

/** /internal/scheduler/daily-turn — 게시가 성공한 뒤에만 상태를 저장한다(실패 시 day 불변, 재시도 3회·멱등. SPEC 단위 3). */
export async function handleDailyTurn(d: Deps, o: PublishOptions = {}): Promise<{ day: number; todaysRule: string; postId: string }> {
  const { state, postId } = await runTurnAndPublish(
    new DevvitCommentSource(d.reddit, d.redis), new RedisStateStore(d.redis),
    new DevvitPostPublisher(d.reddit, d.redis, d.subredditName), todaysRuleText, o);
  return { day: state.day, todaysRule: todaysRuleText(state), postId };
}
