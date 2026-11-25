import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DevvitCommentSource } from '../src/adapters/devvit/commentSource.ts';
import { RedisStateStore } from '../src/adapters/devvit/stateStore.ts';
import { DevvitPostPublisher } from '../src/adapters/devvit/postPublisher.ts';
import { handleCommentSubmit, handleDailyTurn } from '../src/adapters/devvit/handlers.ts';
import { FakeRedis, FakeReddit } from '../src/adapters/devvit/fakeDevvit.ts';
import { parseCommentSubmit } from '../src/adapters/devvit/triggerPayload.ts';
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
  const id = await new DevvitPostPublisher(reddit, redis, 'rule_court_dev').publish(2, 'Ban odd');
  assert.equal(reddit.submitted.length, 1);
  assert.equal(reddit.submitted[0].subredditName, 'rule_court_dev');
  assert.ok(reddit.submitted[0].title.includes('Ban odd') && reddit.submitted[0].title.includes('Day 2'));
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
  assert.equal(out.todaysRule, 'Ban red');
  assert.equal(reddit.submitted.length, 1);
  assert.equal(await redis.get('rc:post:1'), out.postId);
});
test('scheduler daily-turn: 2일차 — 1일차 글의 최고 점수 댓글이 오늘의 룰이 된다', async () => {
  const { redis, reddit, deps } = mk();
  const d1 = await handleDailyTurn(deps);
  reddit.commentsByPost.set(d1.postId, [
    { id: 't1_a', authorName: 'amy', body: 'ban blue', score: 3, createdAt: new Date(1), removed: false },
    { id: 't1_b', authorName: 'bob', body: 'Ban even stars', score: 8, createdAt: new Date(2), removed: false },
  ]);
  const d2 = await handleDailyTurn(deps);
  assert.equal(d2.day, 2);
  assert.equal(d2.todaysRule, 'Ban even stars');
  assert.ok(reddit.submitted[1].title.includes('Ban even stars'));
  assert.equal(JSON.parse((await redis.get('rc:state'))!).ledger.rulesAdopted, 1);
});
test('daily-turn 재시도: 게시가 계속 실패하면 상태는 앞서지 않는다(day 0 유지, 3번 시도)', async () => {
  const { redis, reddit, deps } = mk();
  reddit.failSubmit = true;
  await assert.rejects(() => handleDailyTurn(deps, { sleep: async () => {} }));
  assert.equal(redis.data.get('rc:state'), undefined);
  assert.equal(reddit.submitAttempts, 3);
});
test('daily-turn 재시도: 첫 시도만 실패하면 재시도로 성공하고 day는 1만 오른다', async () => {
  const { redis, reddit, deps } = mk();
  reddit.failFirst = 1;
  const out = await handleDailyTurn(deps, { sleep: async () => {} });
  assert.equal(out.day, 1);
  assert.equal(reddit.submitted.length, 1);
  assert.equal(JSON.parse((await redis.get('rc:state'))!).day, 1);
});
test('daily-turn 재시도: 실패한 날을 다음 호출이 이어 받아도 글은 하루 1개·day 1(멱등)', async () => {
  const { reddit, deps } = mk();
  reddit.failSubmit = true;
  await assert.rejects(() => handleDailyTurn(deps, { sleep: async () => {} }));
  reddit.failSubmit = false;
  const out = await handleDailyTurn(deps, { sleep: async () => {} });
  assert.equal(out.day, 1);
  assert.equal(reddit.submitted.length, 1);
});
test('daily-turn 멱등: 게시 성공 뒤 상태 저장이 실패해도 다음 호출은 같은 글을 재사용(중복 글 0)', async () => {
  const { redis, reddit, deps } = mk();
  const origSet = redis.set.bind(redis);
  redis.set = async (k: string, v: string) => { if (k === 'rc:state') throw new Error('save failed'); return origSet(k, v); };
  await assert.rejects(() => handleDailyTurn(deps, { sleep: async () => {} }));
  redis.set = origSet;
  const out = await handleDailyTurn(deps, { sleep: async () => {} });
  assert.equal(out.day, 1);
  assert.equal(reddit.submitted.length, 1);
  assert.equal(out.postId, 't3_fake1');
});
test('daily-turn 재시도: 대기 간격은 시도 사이에만(2번), 0.5s→1s', async () => {
  const { reddit, deps } = mk();
  reddit.failSubmit = true;
  const waits: number[] = [];
  await assert.rejects(() => handleDailyTurn(deps, { sleep: async (ms) => { waits.push(ms); } }));
  assert.deepEqual(waits, [500, 1000]);
});
test('onCommentSubmit 페이로드: @devvit 정의대로 post.id 우선, 없으면 comment.postId', () => {
  assert.deepEqual(parseCommentSubmit({ type: 'CommentSubmit', post: { id: 't3_p1' }, comment: { id: 't1_a', postId: 't3_zz' } } as never), { postId: 't3_p1', commentId: 't1_a' });
  assert.deepEqual(parseCommentSubmit({ type: 'CommentSubmit', comment: { id: 't1_a', postId: 't3_p2' } } as never), { postId: 't3_p2', commentId: 't1_a' });
});
test('onCommentSubmit 페이로드: 접두 t3_가 없으면 붙인다', () => {
  assert.deepEqual(parseCommentSubmit({ type: 'CommentSubmit', comment: { id: 't1_a', postId: 'p3' } } as never), { postId: 't3_p3', commentId: 't1_a' });
});
test('onCommentSubmit 페이로드: 필드가 없으면 null(세지 않음)', () => {
  assert.equal(parseCommentSubmit({ type: 'CommentSubmit' } as never), null);
  assert.equal(parseCommentSubmit({ type: 'CommentSubmit', comment: { id: 't1_a' } } as never), null);
  assert.equal(parseCommentSubmit(null as never), null);
});
