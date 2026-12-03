import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileBill, finish, today } from '../src/adapters/devvit/api.ts';
import { handleDailyTurn } from '../src/adapters/devvit/handlers.ts';
import { FakeReddit, FakeRedis } from '../src/adapters/devvit/fakeDevvit.ts';

const mk = () => { const redis = new FakeRedis(), reddit = new FakeReddit(); return { redis, reddit, deps: { redis, reddit, subredditName: 's' } }; };
const com = (id: string, body: string, score: number) => ({ id, authorName: 'u' + id, body, score, createdAt: new Date(score), removed: false });

test('today: 1일차는 시드 법, 상정 법안은 문법에 맞는 댓글만 점수순', async () => {
  const { reddit, deps } = mk();
  const { postId } = await handleDailyTurn(deps);
  reddit.commentsByPost.set(postId, [com('a', 'lol nice', 99), com('b', 'ban star', 5), com('c', 'BAN STARS.', 9), com('d', 'Allow red', 3)]);
  const t = await today(deps, postId);
  assert.deepEqual([t.day, t.open, t.laws[0].text], [1, true, 'Ban red']);
  assert.deepEqual(t.floor, [{ text: 'Ban stars', score: 9 }, { text: 'Allow red', score: 3 }]);
});
test('하루 회차: 최고 득표 잡담을 건너뛰고 다음 법안이 법이 된다', async () => {
  const { reddit, deps } = mk();
  const d1 = await handleDailyTurn(deps);
  reddit.commentsByPost.set(d1.postId, [com('a', 'lol nice', 99), com('b', 'ban star', 5)]);
  const d2 = await handleDailyTurn(deps);
  assert.equal(d2.todaysRule, 'Ban stars');
  const t = await today(deps, d2.postId);
  assert.deepEqual(t.laws.filter((l) => !l.house), [{ text: 'Ban stars', daysLeft: 5, house: false }]);
  assert.equal((await today(deps, d1.postId)).open, false);
  await assert.rejects(() => fileBill(deps, d1.postId, 'Ban red'), /adjourned/);
  await assert.rejects(() => finish(deps, d1.postId, 'u', 3), /adjourned/);
});
test('finish: 같은 날 두 번은 1번만, 다음 날 이어지면 연속 2, 거르면 1', async () => {
  const { deps } = mk();
  const d1 = await handleDailyTurn(deps);
  assert.deepEqual(await finish(deps, d1.postId, 'u', 6), { streak: 1, plays: 1, courtAccuracy: 50, replay: false });
  assert.deepEqual(await finish(deps, d1.postId, 'u', 12), { streak: 1, plays: 1, courtAccuracy: 50, replay: true });
  const d2 = await handleDailyTurn(deps);
  assert.equal((await finish(deps, d2.postId, 'u', 12)).streak, 2);
  await handleDailyTurn(deps); const d4 = await handleDailyTurn(deps);
  assert.equal((await finish(deps, d4.postId, 'u', 1)).streak, 1);
});
test('finish: 범위 밖 점수는 거부', async () => {
  const { deps } = mk(); const { postId } = await handleDailyTurn(deps);
  for (const v of [-1, 13, 1.5, '3', null]) await assert.rejects(() => finish(deps, postId, 'u', v), /bad score/);
});
test('fileBill: 표준 문장으로 사용자 이름 댓글 1개, 문법 밖은 거부', async () => {
  const { reddit, deps } = mk(); const { postId } = await handleDailyTurn(deps);
  assert.deepEqual(await fileBill(deps, postId, 'ban blue star'), { text: 'Ban blue stars' });
  assert.deepEqual(reddit.bills, [{ id: postId, text: 'Ban blue stars', runAs: 'USER' }]);
  await assert.rejects(() => fileBill(deps, postId, 'hello'), /not a bill/);
  assert.equal(reddit.bills.length, 1);
});
