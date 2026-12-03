import { floor, lawsInForce, type LawInForce, type Today } from '../../application/bills.ts';
import { canonicalBill, DOCKET_SIZE } from '../../domain/law.ts';
import { DevvitCommentSource } from './commentSource.ts';
import { keyCorrect, keyDay, keyLaws, keyPlays, keyPost, keyShare, keyStreak, STREAK_TTL_SECONDS } from './keys.ts';
import { RedisStateStore } from './stateStore.ts';
import type { Deps } from './types.ts';

async function load(d: Deps, postId: string) {
  const s = await new RedisStateStore(d.redis).load();
  const postDay = Number(await d.redis.get(keyDay(postId)));
  return { s, postDay, open: postDay === s.day };
}

/** GET /api/today */
export async function today(d: Deps, postId: string): Promise<Today> {
  const { s, postDay, open } = await load(d, postId);
  const cs = open ? await new DevvitCommentSource(d.reddit, d.redis).commentsOfPost(postId) : [];
  const snap = open ? undefined : await d.redis.get(keyLaws(postDay));
  const todayPostId = open ? undefined : await d.redis.get(keyPost(s.day));
  return {
    day: s.day, open, laws: snap ? (JSON.parse(snap) as LawInForce[]) : lawsInForce(s), floor: floor(s, cs),
    adopted: s.ledger.rulesAdopted, retired: s.ledger.precedents, plays: Number(await d.redis.get(keyPlays(s.day)) ?? 0),
    ...(postDay > 0 ? { postDay } : {}), ...(todayPostId && todayPostId !== postId ? { todayPostId } : {}),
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

/** POST /api/share — 사용자가 Share를 눌렀을 때만, 판결 격자 댓글 1개(같은 사용자·같은 날 1번). 법안 문법이 아니라 채택 후보가 아니다. */
export async function share(d: Deps, postId: string, userId: string, body: { correct?: unknown; elapsedMs?: unknown; marks?: unknown }): Promise<{ text: string }> {
  const { s, open } = await load(d, postId);
  if (!open) throw new Error('court adjourned');
  const { correct, elapsedMs, marks } = body;
  const ok = Array.isArray(marks) && marks.length === DOCKET_SIZE && marks.every((m) => typeof m === 'boolean')
    && Number.isInteger(correct) && (correct as number) === marks.filter(Boolean).length
    && typeof elapsedMs === 'number' && Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs <= 60_000;
  if (!ok) throw new Error('bad share');
  const key = keyShare(s.day, userId);
  if (await d.redis.get(key)) throw new Error('already shared today');
  const text = `Rule Court Day ${s.day}: ${correct}/${DOCKET_SIZE} in ${((elapsedMs as number) / 1000).toFixed(1)}s\n\n${(marks as boolean[]).map((m) => (m ? '\u{1F7E9}' : '\u{1F7E5}')).join('')}`;
  await d.reddit.submitComment({ id: postId as `t3_${string}`, text, runAs: 'USER' });
  await d.redis.set(key, '1');
  await d.redis.expire(key, STREAK_TTL_SECONDS);
  return { text };
}
