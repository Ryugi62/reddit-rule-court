// 단위 19 (레드팀 2·3·4·6·7문): 법 0개 날의 집 법 + 요일 난이도 · 작성자 이름 미보관 · 선례 대비 차이 · 1경로 결론 표기.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { docket, judge, houseLaws, HOUSE_CURVE } from '../src/domain/law.ts';
import * as R from '../src/domain/rules.ts';
import { lawsInForce } from '../src/application/bills.ts';
import { DevvitCommentSource } from '../src/adapters/devvit/commentSource.ts';
import { handleDailyTurn } from '../src/adapters/devvit/handlers.ts';
import { today } from '../src/adapters/devvit/api.ts';
import { FakeReddit, FakeRedis } from '../src/adapters/devvit/fakeDevvit.ts';

const texts = (s: R.State): string[] => lawsInForce(s).map((l) => l.text);
const emptyDay = (day: number): R.State => ({ ...R.initialState(), day });

test('unit19 집 법: 댓글 0인 60일 내내 판에 Ban과 Allow가 둘 다 있다(전부 Allow 판 0)', () => {
  let allAllow = 0;
  for (let day = 1; day <= 60; day++) {
    const laws = texts(emptyDay(day));
    const v = docket(day, laws).map((e) => judge(laws, e).verdict);
    if (!v.includes('ban') || !v.includes('allow')) allAllow++;
  }
  assert.equal(allAllow, 0);
});

test('unit19 요일 난이도: 댓글 0이면 법 수가 1·2·2·3·3·4·4로 오르고 8일차에 1로 돌아간다', () => {
  assert.deepEqual(HOUSE_CURVE, [1, 2, 2, 3, 3, 4, 4]);
  const counts = [1, 2, 3, 4, 5, 6, 7, 8].map((d) => lawsInForce(emptyDay(d)).length);
  assert.deepEqual(counts, [1, 2, 2, 3, 3, 4, 4, 1]);
  assert.ok(lawsInForce(emptyDay(3)).every((l) => l.house));
});

test('unit19 집 법은 커뮤니티 법 뒤에만 채우고, 커뮤니티 법이 목표 수 이상이면 0개', () => {
  const rule = (id: string, text: string, adoptedDay: number): R.Rule =>
    ({ id, text, adoptedDay, lifespanDays: 5, author: '', score: 1 });
  const two = { ...R.initialState(), day: 6, active: [rule('a', 'Ban blue', 5), rule('b', 'Allow even stars', 4)] };
  const laws = lawsInForce(two);
  assert.equal(laws.length, HOUSE_CURVE[5]);
  assert.deepEqual(laws.slice(0, 2).map((l) => [l.text, l.house]), [['Ban blue', false], ['Allow even stars', false]]);
  assert.ok(laws.slice(2).every((l) => l.house));
  const five = { ...R.initialState(), day: 7, active: [1, 2, 3, 4, 5].map((d) => rule(`r${d}`, ['Ban red', 'Ban blue', 'Ban green', 'Ban yellow', 'Ban stars'][d - 1], d + 1)) };
  assert.equal(lawsInForce(five).filter((l) => l.house).length, 0);
  assert.deepEqual(houseLaws(7, ['Ban red']).includes('Ban red'), false, '커뮤니티 법과 같은 문장은 집 법에서 뺀다');
});

test('unit19 작성자: 레딧 댓글 작성자 이름을 상태·API 어디에도 남기지 않는다', async () => {
  const redis = new FakeRedis(), reddit = new FakeReddit();
  const deps = { redis, reddit, subredditName: 's' };
  const d1 = await handleDailyTurn(deps);
  reddit.commentsByPost.set(d1.postId, [{ id: 't1_x', authorName: 'secret_user_42', body: 'Ban stars', score: 9, createdAt: new Date(1), removed: false }]);
  const cs = await new DevvitCommentSource(reddit, redis).commentsOfPost(d1.postId);
  assert.equal(cs[0].author, '');
  const d2 = await handleDailyTurn(deps);
  const t = await today(deps, d2.postId);
  assert.equal(t.laws[0].text, 'Ban stars');
  assert.ok(!('author' in t.laws[0]));
  const dump = JSON.stringify([...redis.data.entries()]) + JSON.stringify(t);
  assert.doesNotMatch(dump, /secret_user_42/);
});

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const form = readFileSync(new URL('../docs/entry/devpost-form.md', import.meta.url), 'utf8');

test('unit19 선례: README가 같은 고리 선례 7개를 이름으로 대고, 비교표에 Hustlers·Crown N Chaos가 있다', () => {
  const novel = readme.split('## What is new here')[1].split('\n## ')[0];
  for (const name of ['Daily Dungeon', 'Hustlers', 'Crown N Chaos', 'Commune Critter', 'The Daily Zomble', 'ThreadRunner', 'The Daily Law']) {
    assert.ok(novel.includes(name), name);
  }
  const table = novel.split('\n').filter((l) => l.startsWith('| ['));
  assert.ok(table.some((l) => l.includes('Hustlers')) && table.some((l) => l.includes('Crown N Chaos')));
});

test('unit19 근거 폭: 1경로 결론 문장 0 — 실측 없는 통념·「done well」·단독 새로움 주장', () => {
  for (const doc of [readme, form]) {
    assert.doesNotMatch(doc, /show off their score/);
    assert.doesNotMatch(doc, /done well before/);
    assert.doesNotMatch(doc, /bill text, author name|text and author/);
  }
  assert.match(readme, /not yet observed/);
  assert.match(readme, /we have not played/i);
});
