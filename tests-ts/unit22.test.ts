// 단위 22 (모의 r6 E2·E3·E6): 닫힌 포스트는 그날 법 · 오늘 포스트로 가는 버튼 · 판결 공유 댓글 1개.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { share, today } from '../src/adapters/devvit/api.ts';
import { handleDailyTurn } from '../src/adapters/devvit/handlers.ts';
import { FakeReddit, FakeRedis } from '../src/adapters/devvit/fakeDevvit.ts';
import { onlyBills } from '../src/application/bills.ts';
import { render } from '../src/client/view.ts';

const mk = () => { const redis = new FakeRedis(), reddit = new FakeReddit(); return { redis, reddit, deps: { redis, reddit, subredditName: 's' } }; };
const com = (id: string, body: string, score: number) => ({ id, authorName: 'u' + id, body, score, createdAt: new Date(score), removed: false });
const marks = (ok: number) => Array.from({ length: 12 }, (_, i) => i < ok);
const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };

test('unit22 E2: 지난 포스트는 그날 법 스냅숏, 오늘 포스트 id가 따라온다', async () => {
  const { reddit, deps } = mk();
  const d1 = await handleDailyTurn(deps);
  const day1 = (await today(deps, d1.postId)).laws.map((l) => l.text);
  reddit.commentsByPost.set(d1.postId, [com('b', 'ban stars', 5)]);
  const d2 = await handleDailyTurn(deps);
  const past = await today(deps, d1.postId);
  assert.equal(past.open, false);
  assert.equal(past.postDay, 1);
  assert.deepEqual(past.laws.map((l) => l.text), day1);
  assert.ok(!past.laws.some((l) => l.text === 'Ban stars'));
  assert.equal(past.todayPostId, d2.postId);
  const now = await today(deps, d2.postId);
  assert.equal(now.laws[0].text, 'Ban stars');
  assert.equal(now.postDay, 2);
});

test('unit22 E2: 스냅숏 없는 옛 포스트는 지금 법으로 대신 보인다', async () => {
  const { redis, deps } = mk();
  const d1 = await handleDailyTurn(deps); await handleDailyTurn(deps);
  await redis.del('rc:laws:1');
  const past = await today(deps, d1.postId);
  assert.ok(past.laws.length > 0);
});

test('unit22 E3: 닫힌 화면은 「Day N docket」과 오늘 포스트 버튼', () => {
  const t = { day: 3, postDay: 1, todayPostId: 't3_x', open: false, laws: [{ text: 'Ban red', daysLeft: 1, house: true }], floor: [], adopted: 0, retired: 0, plays: 0 };
  const html = render(t as never, { phase: 'ready' } as never, extra as never);
  assert.match(html, /Day 1 docket/);
  assert.match(html, /id="today"/);
  assert.match(html, /Go to today's court/);
  assert.doesNotMatch(render({ ...t, todayPostId: undefined } as never, { phase: 'ready' } as never, extra as never), /id="today"/);
});

test('unit22 E6: 판결 공유 = 사용자 클릭 1번에 격자 댓글 1개, 같은 날 두 번째는 거절', async () => {
  const { reddit, redis, deps } = mk();
  const { postId } = await handleDailyTurn(deps);
  const r = await share(deps, postId, 'u1', { correct: 10, elapsedMs: 23400, marks: marks(10) });
  assert.equal(r.text, 'Rule Court Day 1: 10/12 in 23.4s\n\n🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟥🟥');
  assert.deepEqual(reddit.bills, [{ id: postId, text: r.text, runAs: 'USER' }]);
  await assert.rejects(() => share(deps, postId, 'u1', { correct: 10, elapsedMs: 23400, marks: marks(10) }), /already shared/);
  assert.equal(reddit.bills.length, 1);
  assert.equal(redis.ttl.get('rc:share:1:u1'), 3 * 24 * 60 * 60);
});

test('unit22 E6: 격자와 점수가 어긋나거나 칸 수가 틀리면 거절, 댓글 0', async () => {
  const { reddit, deps } = mk();
  const { postId } = await handleDailyTurn(deps);
  for (const bad of [
    { correct: 11, elapsedMs: 1000, marks: marks(10) },
    { correct: 3, elapsedMs: 1000, marks: marks(3).slice(0, 11) },
    { correct: 3, elapsedMs: -5, marks: marks(3) },
    { correct: 3, elapsedMs: 1000, marks: 'xx' },
  ]) await assert.rejects(() => share(deps, postId, 'u2', bad), /bad share/);
  assert.equal(reddit.bills.length, 0);
});

test('unit22 E6: 공유 댓글은 법안이 아니라 다음 날 법 후보에서 빠진다', () => {
  assert.deepEqual(onlyBills([{ id: 'a', author: 'x', body: 'Rule Court Day 1: 10/12 in 23.4s\n\n🟩🟥', score: 50, seq: 1, removed: false } as never]), []);
});

test('unit22 E6: 종료 화면에 Share 버튼, 연습 법정엔 없음, 공유 뒤엔 앱 계정 게시를 밝힌다', () => {
  const base = { day: 2, open: true, laws: [{ text: 'Ban red', daysLeft: 1, house: true }], floor: [], adopted: 0, retired: 0, plays: 0 };
  const done = { phase: 'done', exhibits: [], history: [], correct: 9, elapsedMs: 30000 };
  const html = render(base as never, done as never, extra as never);
  assert.match(html, /id="share">Post my grid</);
  assert.doesNotMatch(render({ ...base, demo: true } as never, done as never, extra as never), /id="share"/);
  const after = render(base as never, done as never, { ...extra, shared: true } as never);
  assert.doesNotMatch(after, /id="share"/);
  assert.match(after, /Posted to the comments by the Rule Court app/);
});
