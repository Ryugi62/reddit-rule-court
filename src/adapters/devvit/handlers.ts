import { runTurnAndPublish, type PublishOptions } from '../../application/dailyCycle.ts';
import { headline, lawsInForce, onlyBills } from '../../application/bills.ts';
import { DevvitCommentSource } from './commentSource.ts';
import { forget } from '../../domain/rules.ts';
import { keyCount, keyDay, keyLaws, keyPost } from './keys.ts';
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
    new DevvitPostPublisher(d.reddit, d.redis, d.subredditName), headline, { prepare: onlyBills, ...o });
  await d.redis.set(keyLaws(state.day), JSON.stringify(lawsInForce(state)));
  return { day: state.day, todaysRule: headline(state), postId };
}

const sameComment = (a?: string, b?: string): boolean => !!a && !!b && a.replace(/^t1_/, '') === b.replace(/^t1_/, '');

/** /internal/triggers/comment-delete — 그 댓글에서 난 법·판례 원문·작성자를 저장소에서 지운다(Devvit Rules). */
export async function handleCommentDelete(d: Deps, e: { commentId: string; postId: string }): Promise<void> {
  const store = new RedisStateStore(d.redis);
  const s = await store.load();
  const f = forget(s, (src) => sameComment(src.commentId, e.commentId));
  if (f !== s) await store.save(f);
}

/** /internal/triggers/post-delete — 글 키(rc:day·rc:count·rc:post:<d>)를 지우고, 그 글 댓글에서 난 법(d+1일차 채택)을 잊는다. */
export async function handlePostDelete(d: Deps, e: { postId: string }): Promise<void> {
  const rawDay = await d.redis.get(keyDay(e.postId));
  const day = rawDay === undefined || rawDay === null ? null : Number(rawDay);
  const keys = [keyDay(e.postId), keyCount(e.postId)];
  if (day !== null && (await d.redis.get(keyPost(day))) === e.postId) keys.push(keyPost(day));
  await d.redis.del(...keys);
  if (day === null) return;
  const store = new RedisStateStore(d.redis);
  const s = await store.load();
  const f = forget(s, (src) => src.adoptedDay === day + 1);
  if (f !== s) await store.save(f);
}
