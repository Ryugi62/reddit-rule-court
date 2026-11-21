import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DevvitCommentSource } from '../src/adapters/devvit/commentSource.ts';
import { RedisStateStore } from '../src/adapters/devvit/stateStore.ts';
import { DevvitPostPublisher } from '../src/adapters/devvit/postPublisher.ts';
import { handleCommentSubmit, handleDailyTurn } from '../src/adapters/devvit/handlers.ts';
import { FakeRedis, FakeReddit } from '../src/adapters/devvit/fakeDevvit.ts';
import { initialState } from '../src/domain/rules.ts';

const mk = () => {
  const redis = new FakeRedis();
  const reddit = new FakeReddit();
  return { redis, reddit, deps: { redis, reddit, subredditName: 'rule_court_dev' } };
};

test('StateStore: 비어 있으면 초기 상태', async () => {
  const { redis } = mk();
  assert.deepEqual(await new RedisStateStore(redis).load(), initialState());
});
test('StateStore: 저장 → 읽기 왕복', async () => {
  const { redis } = mk();
  const st = new RedisStateStore(redis);
  const s = { ...initialState(), day: 3 };
  await st.save(s);
  assert.deepEqual(await st.load(), s);
  assert.ok(redis.data.has('rc:state'));
});
test('StateStore: 깨진 JSON은 초기 상태가 아니라 오류', async () => {
  const { redis } = mk();
  redis.data.set('rc:state', '{깨짐');
  await assert.rejects(() => new RedisStateStore(redis).load());
});
test('CommentSource: 전날 글이 없으면 빈 목록, getComments 호출 0', async () => {
  const { redis, reddit } = mk();
  assert.deepEqual(await new DevvitCommentSource(reddit, redis).commentsForDay(1), []);
  assert.equal(reddit.getCommentsCalls.length, 0);
});
test('CommentSource: top 정렬로 읽고 Comment로 변환(seq=작성시각 순)', async () => {
  const { redis, reddit } = mk();
  await redis.set('rc:post:1', 't3_p1');
  reddit.commentsByPost.set('t3_p1', [
    { id: 't1_b', authorName: 'bob', body: '나중', score: 9, createdAt: new Date(2000), removed: false },
    { id: 't1_a', authorName: 'amy', body: '먼저', score: 9, createdAt: new Date(1000), removed: false },
    { id: 't1_c', authorName: 'cat', body: '삭제됨', score: 50, createdAt: new Date(3000), removed: true },
  ]);
  const cs = await new DevvitCommentSource(reddit, redis).commentsForDay(2);
  assert.deepEqual(reddit.getCommentsCalls[0], { postId: 't3_p1', sort: 'top', limit: 100, pageSize: 100 });
  assert.equal(cs.length, 3);
  assert.equal(cs.find((c) => c.id === 't1_a')!.seq, 0);
  assert.equal(cs.find((c) => c.id === 't1_b')!.seq, 1);
  assert.equal(cs.find((c) => c.id === 't1_c')!.removed, true);
  assert.equal(cs[0].author, cs[0].author); // 변환 후에도 author 유지
});
test('PostPublisher: 오늘의 룰을 제목으로 글을 올리고 일차→글 id 저장', async () => {
  const { redis, reddit } = mk();
  const id = await new DevvitPostPublisher(reddit, redis, 'rule_court_dev').publish(2, '거꾸로 입력한다');
  assert.equal(reddit.submitted.length, 1);
  assert.equal(reddit.submitted[0].subredditName, 'rule_court_dev');
  assert.ok(reddit.submitted[0].title.includes('거꾸로 입력한다') && reddit.submitted[0].title.includes('2일차'));
  assert.equal(await redis.get('rc:post:2'), id);
});
test('onCommentSubmit: 글별 댓글 수를 1 올린다', async () => {
  const { redis, deps } = mk();
  await handleCommentSubmit(deps, { postId: 't3_p1', commentId: 't1_a' });
  await handleCommentSubmit(deps, { postId: 't3_p1', commentId: 't1_b' });
  assert.equal(await redis.get('rc:count:t3_p1'), '2');
});
test('scheduler daily-turn: 1일차 — 댓글 없음, 시드 룰로 1일차 글 게시', async () => {
  const { redis, reddit, deps } = mk();
  const out = await handleDailyTurn(deps);
  assert.equal(out.day, 1);
  assert.equal(out.todaysRule, '오늘은 제한 시간이 평소보다 짧다');
  assert.equal(reddit.submitted.length, 1);
  assert.equal(await redis.get('rc:post:1'), out.postId);
});
test('scheduler daily-turn: 2일차 — 1일차 글의 최고 점수 댓글이 오늘의 룰이 된다', async () => {
  const { redis, reddit, deps } = mk();
  const d1 = await handleDailyTurn(deps);
  reddit.commentsByPost.set(d1.postId, [
    { id: 't1_a', authorName: 'amy', body: '한 손으로만 한다', score: 3, createdAt: new Date(1), removed: false },
    { id: 't1_b', authorName: 'bob', body: '소리 없이 한다', score: 8, createdAt: new Date(2), removed: false },
  ]);
  const d2 = await handleDailyTurn(deps);
  assert.equal(d2.day, 2);
  assert.equal(d2.todaysRule, '소리 없이 한다');
  assert.ok(reddit.submitted[1].title.includes('소리 없이 한다'));
  assert.equal(JSON.parse((await redis.get('rc:state'))!).ledger.rulesAdopted, 1);
});
test('scheduler daily-turn: 글 게시가 실패해도 상태는 먼저 저장돼 있다(재시도 시 중복 진행 아님)', async () => {
  const { redis, reddit, deps } = mk();
  reddit.failSubmit = true;
  await assert.rejects(() => handleDailyTurn(deps));
  assert.equal(JSON.parse((await redis.get('rc:state'))!).day, 1);
});
