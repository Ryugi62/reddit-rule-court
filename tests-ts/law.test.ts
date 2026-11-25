import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canonicalBill, docket, judge, parseBill } from '../src/domain/law.ts';
import { advance, initialState, type Comment } from '../src/domain/rules.ts';
import { newGame, rule, start, tick, LIMIT_MS } from '../src/application/play.ts';

test('문법: 속성 1개 이상, 대소문자·복수·마침표·공백 무시', () => {
  assert.equal(canonicalBill('  ban  EVEN red Circles. '), 'Ban even red circles');
  assert.equal(canonicalBill('allow star'), 'Allow stars');
  for (const t of ['ban', 'ban everything', 'lol', 'please ban red', 'ban red http://x.y', 'ban red blue']) assert.equal(parseBill(t), null, t);
});
test('판정: 새 법이 옛 법을 이긴다, 맞는 법이 없으면 allow', () => {
  const laws = ['Allow red stars', 'Ban red'];
  assert.equal(judge(laws, { color: 'red', shape: 'star', number: 1 }).verdict, 'allow');
  assert.deepEqual(judge(laws, { color: 'red', shape: 'circle', number: 1 }), { verdict: 'ban', law: 'Ban red' });
  assert.deepEqual(judge(laws, { color: 'blue', shape: 'circle', number: 1 }), { verdict: 'allow', law: null });
  assert.equal(judge([...laws].reverse(), { color: 'red', shape: 'star', number: 1 }).verdict, 'ban');
});
test('홀짝 판정', () => {
  assert.equal(judge(['Ban odd'], { color: 'red', shape: 'star', number: 3 }).verdict, 'ban');
  assert.equal(judge(['Ban odd'], { color: 'red', shape: 'star', number: 4 }).verdict, 'allow');
});
test('사건 묶음: 결정적, 날짜 경계 3회에서 매번 달라진다', () => {
  for (const d of [1, 9, 17]) {
    assert.deepEqual(docket(d, ['Ban red']), docket(d, ['Ban red']));
    assert.notDeepEqual(docket(d, ['Ban red']), docket(d + 1, ['Ban red']));
  }
});
test('사건 묶음: 60일 × 법 3벌 전수 — 12개·중복 0·ban 6', () => {
  for (const laws of [['Ban red'], ['Allow red stars', 'Ban red', 'Ban even'], ['Ban even blue circles', 'Ban triangles']])
    for (let d = 1; d <= 60; d++) {
      const x = docket(d, laws);
      assert.equal(x.length, 12);
      assert.equal(new Set(x.map((e) => JSON.stringify(e))).size, 12);
      assert.equal(x.filter((e) => judge(laws, e).verdict === 'ban').length, 6);
    }
});
test('사건 묶음: 한쪽 판정만 가능하거나 모자라도 12개를 채운다', () => {
  assert.equal(docket(1, ['Allow red']).length, 12);
  assert.equal(docket(1, ['Ban even', 'Ban odd']).length, 12);
  assert.equal(docket(1, ['Ban even red circles']).filter((e) => judge(['Ban even red circles'], e).verdict === 'ban').length, 4);
});
test('만료와 채택이 같은 날: 만료가 먼저라 같은 문장을 다시 채택한다', () => {
  const c: Comment = { id: 'a', author: 'u', body: 'Ban red', score: 3, seq: 0, removed: false };
  const s = { ...initialState(), day: 5, active: [{ id: 'r1', text: 'Ban red', adoptedDay: 1, lifespanDays: 5, author: 'u', score: 1 }] };
  const n = advance(s, [c]);
  assert.equal(n.precedents.length, 1);
  assert.deepEqual(n.active.map((r) => [r.text, r.adoptedDay]), [['Ban red', 6]]);
  assert.equal(advance({ ...s, day: 3 }, [c]).ledger.daysWithoutAdoption, 1); // 아직 시행 중이면 채택 안 됨
});
test('한 판: 정답만 치면 12점, 오답이면 갈랐던 법을 알려 준다', () => {
  let g = start(newGame(3, ['Ban red']), 0);
  for (const e of g.exhibits) g = rule(g, judge(g.laws, e).verdict, 1000);
  assert.deepEqual([g.phase, g.correct, g.elapsedMs], ['done', 12, 1000]);
  let w = start(newGame(3, ['Ban red']), 0);
  const j = judge(w.laws, w.exhibits[0]);
  w = rule(w, j.verdict === 'ban' ? 'allow' : 'ban', 10);
  assert.equal(w.correct, 0);
  assert.deepEqual(w.last, { exhibit: w.exhibits[0], law: j.law, right: j.verdict });
});
test('60초가 지나면 끝나고 그 판정은 세지 않는다 · 시작 전 조작은 무시', () => {
  const g = start(newGame(1, ['Ban red']), 0);
  const d = rule(g, 'ban', LIMIT_MS);
  assert.deepEqual([d.phase, d.index, d.correct], ['done', 0, 0]);
  assert.equal(tick(g, LIMIT_MS - 1).phase, 'play');
  const r = newGame(1, ['Ban red']);
  assert.deepEqual(rule(r, 'ban', 5), r);
});
