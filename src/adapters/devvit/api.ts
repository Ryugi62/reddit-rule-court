import { floor, lawsInForce, type Today } from '../../application/bills.ts';
import { canonicalBill, DOCKET_SIZE } from '../../domain/law.ts';
import { DevvitCommentSource } from './commentSource.ts';
import { keyCorrect, keyDay, keyPlays, keyStreak, STREAK_TTL_SECONDS } from './keys.ts';
import { RedisStateStore } from './stateStore.ts';
import type { Deps } from './types.ts';

async function load(d: Deps, postId: string) {
  const s = await new RedisStateStore(d.redis).load();
  return { s, open: Number(await d.redis.get(keyDay(postId))) === s.day };
}

/** GET /api/today */
export async function today(d: Deps, postId: string): Promise<Today> {
  const { s, open } = await load(d, postId);
  const cs = open ? await new DevvitCommentSource(d.reddit, d.redis).commentsOfPost(postId) : [];
  return {
    day: s.day, open, laws: lawsInForce(s), floor: floor(s, cs),
    adopted: s.ledger.rulesAdopted, retired: s.ledger.precedents, plays: Number(await d.redis.get(keyPlays(s.day)) ?? 0),
  };
}

/** POST /api/finish — 같은 사용자의 같은 날은 1번만 센다. */
export async function finish(d: Deps, postId: string, userId: string, correct: unknown): Promise<{ streak: number; plays: number; courtAccuracy: number; replay: boolean }> {
  const { s, open } = await load(d, postId);
  if (!open) throw new Error('court adjourned');
  if (!Number.isInteger(correct) || (correct as number) < 0 || (correct as number) > DOCKET_SIZE) throw new Error('bad score');
  const raw = await d.redis.get(keyStreak(userId));
  const prev = raw ? (JSON.parse(raw) as { day: number; streak: number }) : { day: 0, streak: 0 };
  let streak = prev.streak;
  if (prev.day !== s.day) {
    streak = prev.day === s.day - 1 && prev.day > 0 ? prev.streak + 1 : 1;
    await d.redis.set(keyStreak(userId), JSON.stringify({ day: s.day, streak }));
    await d.redis.expire(keyStreak(userId), STREAK_TTL_SECONDS);
    await d.redis.incrBy(keyPlays(s.day), 1);
    await d.redis.incrBy(keyCorrect(s.day), correct as number);
  }
  const plays = Number(await d.redis.get(keyPlays(s.day)) ?? 0);
  const total = Number(await d.redis.get(keyCorrect(s.day)) ?? 0);
  return { streak, plays, courtAccuracy: plays ? Math.round((100 * total) / (plays * DOCKET_SIZE)) : 0, replay: prev.day === s.day };
}

/** POST /api/bill — 사용자가 File을 눌렀을 때만, 그 사용자 이름의 댓글 1개. */
export async function fileBill(d: Deps, postId: string, text: unknown): Promise<{ text: string }> {
  const { open } = await load(d, postId);
  if (!open) throw new Error('court adjourned');
  const t = typeof text === 'string' ? canonicalBill(text) : null;
  if (!t) throw new Error('not a bill');
  await d.reddit.submitComment({ id: postId as `t3_${string}`, text: t, runAs: 'USER' });
  return { text: t };
}
