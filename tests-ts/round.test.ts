import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newRound, startRound, showCandidates, castVote, VOTE_BONUS, WITHIN_MS } from '../src/application/round.ts';
import { advance, initialState, SEED_RULE_TEXT, type Comment, type State } from '../src/domain/rules.ts';
import { renderRound } from '../src/client/roundView.ts';

const c = (id: string, body: string, score: number, seq = 0): Comment => ({ id, author: 'u', body, score, seq, removed: false });
const base = (): State => initialState();
const cs = [c('a', '하나', 9, 0), c('b', '둘', 8, 1), c('c', '셋', 7, 2), c('d', '넷', 1, 3), c('e', '둘', 3, 4)];

test('ready에서 시작하면 rule 단계, 오늘의 룰 문장이 시드', () => {
  const r = startRound(newRound(base(), cs), 1000);
  assert.equal(r.phase, 'rule');
  assert.equal(r.todaysRule, SEED_RULE_TEXT);
});
test('후보는 정확히 3개, 같은 문장은 높은 점수 1개', () => {
  const r = showCandidates(startRound(newRound(base(), cs), 0));
  assert.equal(r.phase, 'vote');
  assert.deepEqual(r.candidates.map((x) => x.id), ['a', 'b', 'c']);
  assert.equal(new Set(r.candidates.map((x) => x.body)).size, 3);
});
test('금칙·점수<1 댓글은 후보가 아니다', () => {
  const r = showCandidates(startRound(newRound(base(), [c('x', 'https://a.b', 99), c('y', '정상', 5), c('z', '영점', 0)]), 0));
  assert.deepEqual(r.candidates.map((x) => x.id), ['y']);
});
test('내 표는 +5점: 3등에 투표해 격차 2면 3등이 채택', () => {
  const r0 = showCandidates(startRound(newRound(base(), cs), 0));
  const r = castVote(r0, 'c', 20_000);
  assert.equal(r.phase, 'result');
  assert.equal(r.outcome!.nextRule, '셋');
  assert.equal(VOTE_BONUS, 5);
});
test('격차가 보너스보다 크면 내 표로도 못 뒤집는다(정직하게 표시)', () => {
  const big = [c('a', '하나', 30, 0), c('b', '둘', 8, 1), c('c', '셋', 7, 2)];
  const r = castVote(showCandidates(startRound(newRound(base(), big), 0)), 'c', 1000);
  assert.equal(r.outcome!.nextRule, '하나');
  assert.equal(r.outcome!.myPickWon, false);
});
test('결과 = 내 표 가산 입력으로 domain advance 한 결과와 같다', () => {
  const r = castVote(showCandidates(startRound(newRound(base(), cs), 0)), 'b', 5000);
  const manual = advance(base(), cs.map((x) => (x.id === 'b' ? { ...x, score: x.score + VOTE_BONUS } : x)));
  assert.deepEqual(r.outcome!.nextState, manual);
});
test('만료 룰이 있으면 판례 1줄, 없으면 「오늘 만료된 룰 없음」', () => {
  const none = castVote(showCandidates(startRound(newRound(base(), cs), 0)), 'a', 1);
  assert.equal(none.outcome!.precedentLine, '오늘 만료된 룰 없음');
  const s: State = { ...base(), day: 4, active: [{ id: 'r1', text: '옛 룰', adoptedDay: 0, lifespanDays: 5, author: 'u', score: 3 }],
    ledger: { rulesAdopted: 1, precedents: 0, daysWithoutAdoption: 0, commentsSeen: 0 } };
  const exp = castVote(showCandidates(startRound(newRound(s, cs), 0)), 'a', 1);
  assert.equal(exp.outcome!.precedentLine, '「옛 룰」 5일 시행, 5일차 만료');
});
test('60초 안이면 within60s true, 초과면 false지만 결과는 나온다', () => {
  const mk = (t: number) => castVote(showCandidates(startRound(newRound(base(), cs), 1000)), 'a', 1000 + t);
  assert.equal(mk(WITHIN_MS).outcome!.within60s, true);
  assert.equal(mk(WITHIN_MS + 1).outcome!.within60s, false);
  assert.equal(mk(WITHIN_MS + 1).phase, 'result');
  assert.equal(mk(12_345).outcome!.elapsedMs, 12_345);
});
test('잘못된 단계 조작은 상태를 바꾸지 않는다', () => {
  const r0 = newRound(base(), cs);
  assert.equal(castVote(r0, 'a', 1), r0);
  assert.equal(showCandidates(r0), r0);
  const r1 = startRound(r0, 0);
  assert.equal(startRound(r1, 5), r1);
  const r2 = showCandidates(r1);
  assert.equal(castVote(r2, 'nope', 5), r2);
  const done = castVote(r2, 'a', 5);
  assert.equal(castVote(done, 'b', 6), done);
});
test('입력 상태·댓글을 바꾸지 않는다', () => {
  const before = JSON.stringify([base(), cs]);
  castVote(showCandidates(startRound(newRound(base(), cs), 0)), 'c', 1);
  assert.equal(JSON.stringify([base(), cs]), before);
});
test('렌더: 단계별 화면, 390 뷰포트 메타, 탭 대상 56px, 외부 의존 0', () => {
  let r = newRound(base(), cs);
  const h0 = renderRound(r);
  assert.match(h0, /id="start"/);
  assert.match(h0, /width=device-width/);
  assert.match(h0, /min-height:56px/);
  assert.doesNotMatch(h0, /https?:\/\//);
  r = startRound(r, 0);
  assert.match(renderRound(r), /id="next"/);
  r = showCandidates(r);
  const hv = renderRound(r);
  assert.equal((hv.match(/data-vote=/g) ?? []).length, 3);
  const res = renderRound(castVote(r, 'b', 7000));
  assert.match(res, /내일의 룰/);
  assert.match(res, /7\.0초/);
});
test('렌더: 댓글 본문의 HTML은 이스케이프', () => {
  const r = showCandidates(startRound(newRound(base(), [c('x', '<b>굵게</b>', 5)]), 0));
  assert.doesNotMatch(renderRound(r), /<b>굵게/);
});
test('한 판 경로(round·roundView·roundMain)에 Devvit import 0, application은 domain만', () => {
  for (const f of ['src/application/round.ts', 'src/client/roundView.ts', 'src/client/roundMain.ts']) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /devvit|adapters\/devvit|hono/i, f);
  }
  const app = readFileSync(new URL('../src/application/round.ts', import.meta.url), 'utf8');
  assert.deepEqual([...app.matchAll(/from '([^']+)'/g)].map((m) => m[1]), ['../domain/rules.ts']);
});
