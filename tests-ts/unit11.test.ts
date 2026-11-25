import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advance, forget, initialState, type Comment } from '../src/domain/rules.ts';
import { finish } from '../src/adapters/devvit/api.ts';
import { handleCommentDelete, handlePostDelete } from '../src/adapters/devvit/handlers.ts';
import { FakeRedis, FakeReddit } from '../src/adapters/devvit/fakeDevvit.ts';
import { parseCommentDelete, parsePostDelete } from '../src/adapters/devvit/triggerPayload.ts';
import { keyCount, keyDay, keyPost, keyStreak, KEY_STATE, STREAK_TTL_SECONDS } from '../src/adapters/devvit/keys.ts';
import { readFileSync } from 'node:fs';

const C = (id: string, body: string, score: number, author = 'alice'): Comment => ({ id, author, body, score, seq: 0, removed: false });
const mk = () => { const redis = new FakeRedis(); const reddit = new FakeReddit(); return { redis, reddit, deps: { redis, reddit, subredditName: 'rc_dev' } }; };

test('unit11 domain: 법은 출처 댓글 id를 기억한다', () => {
  const s = advance(initialState(), [C('t1_a', 'Ban red', 5)], 5);
  assert.equal(s.active[0].commentId, 't1_a');
});
test('unit11 domain: 시행 중인 법의 댓글이 지워지면 법·작성자가 빠지고 채택 수는 그대로', () => {
  const s = advance(initialState(), [C('t1_a', 'Ban red', 5)], 5);
  const f = forget(s, (r) => r.commentId === 't1_a');
  assert.equal(f.active.length, 0);
  assert.ok(!JSON.stringify(f).includes('alice'));
  assert.ok(!JSON.stringify(f).includes('Ban red'));
  assert.equal(f.ledger.rulesAdopted, 1);
});
test('unit11 domain: 판례가 된 법의 댓글이 지워지면 판례 원문 0, 판례 수 그대로', () => {
  let s = advance(initialState(), [C('t1_a', 'Ban red', 5)], 1);
  s = advance(s, [], 1);
  assert.equal(s.precedents.length, 1);
  const f = forget(s, (r) => r.commentId === 't1_a');
  assert.ok(!f.precedents[0].line.includes('Ban red'));
  assert.ok(f.precedents[0].line.includes('[deleted]'));
  assert.equal(f.ledger.precedents, 1);
});
test('unit11 domain: 관계없는 삭제는 상태 불변·입력 불변', () => {
  const s = advance(initialState(), [C('t1_a', 'Ban red', 5)], 5);
  const before = JSON.stringify(s);
  assert.deepEqual(forget(s, (r) => r.commentId === 't1_zzz'), s);
  assert.equal(JSON.stringify(s), before);
});
test('unit11 payload: 삭제 페이로드 파싱(id 없으면 null, 접두 정규화)', () => {
  assert.deepEqual(parseCommentDelete({ commentId: 'abc', postId: 't3_p' } as never), { commentId: 't1_abc', postId: 't3_p' });
  assert.equal(parseCommentDelete({ postId: 't3_p' } as never), null);
  assert.deepEqual(parsePostDelete({ postId: 'p' } as never), { postId: 't3_p' });
  assert.equal(parsePostDelete({} as never), null);
});
test('unit11 handler: CommentDelete → 저장된 상태에서 그 댓글 내용 0', async () => {
  const { redis, deps } = mk();
  await redis.set(KEY_STATE, JSON.stringify(advance(initialState(), [C('t1_a', 'Ban red', 5)], 5)));
  await handleCommentDelete(deps, { commentId: 't1_a', postId: 't3_p' });
  const raw = redis.data.get(KEY_STATE)!;
  assert.ok(!raw.includes('Ban red') && !raw.includes('alice'));
});
test('unit11 handler: PostDelete → 글 키 3개 삭제 + 그 글 댓글에서 난 법 잊기', async () => {
  const { redis, deps } = mk();
  // 1일차 글 t3_p1, 그 댓글에서 2일차 법이 태어남
  let s = advance(initialState(), [], 5);
  s = advance(s, [C('t1_x', 'Allow blue', 4, 'bob')], 5);
  await redis.set(KEY_STATE, JSON.stringify(s));
  await redis.set(keyPost(1), 't3_p1'); await redis.set(keyDay('t3_p1'), '1'); await redis.set(keyCount('t3_p1'), '7');
  await handlePostDelete(deps, { postId: 't3_p1' });
  assert.equal(redis.data.has(keyPost(1)), false);
  assert.equal(redis.data.has(keyDay('t3_p1')), false);
  assert.equal(redis.data.has(keyCount('t3_p1')), false);
  const raw = redis.data.get(KEY_STATE)!;
  assert.ok(!raw.includes('Allow blue') && !raw.includes('bob'));
});
test('unit11 api: finish가 사용자 id 키에 만료 3일을 건다(계정 삭제 트리거 부재 대응)', async () => {
  const { redis, deps } = mk();
  const s = advance(initialState(), [], 5);
  await redis.set(KEY_STATE, JSON.stringify(s)); await redis.set(keyDay('t3_p'), String(s.day));
  await finish(deps, 't3_p', 't2_u', 3);
  assert.equal(STREAK_TTL_SECONDS, 259200);
  assert.equal(redis.ttl.get(keyStreak('t2_u')), 259200);
});
test('unit11 config: devvit.json 트리거에 onCommentDelete·onPostDelete', () => {
  const cfg = JSON.parse(readFileSync(new URL('../devvit.json', import.meta.url), 'utf8'));
  assert.ok(cfg.triggers.onCommentDelete && cfg.triggers.onPostDelete);
});

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
test('unit11 README: 저장하는 데이터·보관 기간·삭제 처리를 밝힌다(Devvit Rules 투명성)', () => {
  assert.match(readme, /## Data and deletion/);
  assert.match(readme, /3 days/);
  assert.match(readme, /CommentDelete|deleted on Reddit/);
});
test('unit11 README: 모더레이터 설치 방법과 신고 경로가 있다(App README requirements·Provide a way to report)', () => {
  assert.match(readme, /## Install on a subreddit/);
  assert.match(readme, /devvit install/);
  assert.match(readme, /## Report a problem/);
});
test('unit11 README: 개요가 1,000단어 이하', () => {
  const overview = readme.split('\n## ')[0];
  assert.ok(overview.split(/\s+/).length <= 1000);
});
