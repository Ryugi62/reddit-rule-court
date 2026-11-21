import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/domain/rules.ts';
import type { Comment, Rule } from '../src/domain/rules.ts';

const C = (id: string, body: string, score: number, seq = 0, removed = false): Comment =>
  ({ id, author: 'u', body, score, seq, removed });
const rule = (id: string, text: string, day: number, life: number): Rule =>
  ({ id, text, adoptedDay: day, lifespanDays: life, author: '', score: 0 });

test('highest score wins', () => assert.equal(R.pickWinner([C('a', '가', 5), C('b', '나', 9), C('c', '다', 3)])?.id, 'b'));
test('tie earlier seq wins', () => assert.equal(R.pickWinner([C('a', '가', 9, 2), C('b', '나', 9, 1)])?.id, 'b'));
test('tie same seq id order', () => assert.equal(R.pickWinner([C('b', '가', 9, 1), C('a', '나', 9, 1)])?.id, 'a'));
test('url banned skipped', () => assert.equal(R.pickWinner([C('a', 'http://x.y', 99), C('b', '정상', 2)])?.id, 'b'));
test('banned word skipped', () => assert.equal(R.pickWinner([C('a', 'NSFW 룰', 50), C('b', '정상', 1)])?.id, 'b'));
test('too long banned', () => {
  assert.ok(R.isBanned(C('a', '가'.repeat(81), 5)));
  assert.ok(!R.isBanned(C('a', '가'.repeat(80), 5)));
});
test('empty and removed banned', () => {
  assert.ok(R.isBanned(C('a', '   ', 5)));
  assert.ok(R.isBanned(C('a', 'ok', 5, 0, true)));
});
test('score below min ineligible', () => assert.equal(R.pickWinner([C('a', '가', 0), C('b', '나', -3)]), null));
test('no comments no winner', () => assert.equal(R.pickWinner([]), null));
test('duplicate of active rule skipped', () => {
  const w = R.pickWinner([C('a', '거꾸로 한다', 50), C('b', '다른 룰', 2)], [rule('r1', '거꾸로  한다', 1, 5)]);
  assert.equal(w?.id, 'b');
});
test('expires day', () => assert.equal(R.expiresDay(rule('r1', 'x', 1, 3)), 4));
test('sunset boundary not yet', () => {
  const { keep, gone } = R.sunset([rule('r1', 'x', 1, 3)], 3);
  assert.equal(keep.length, 1); assert.equal(gone.length, 0);
});
test('sunset on expiry day makes precedent', () => {
  const { keep, gone } = R.sunset([rule('r1', 'x', 1, 3)], 4);
  assert.equal(keep.length, 0); assert.equal(gone[0].line, '「x」 3일 시행, 4일차 만료');
});
test('advance adopts and counts', () => {
  const s = R.advance(R.initialState(), [C('a', '룰A', 5)], 3);
  assert.equal(s.day, 1); assert.equal(s.active[0].text, '룰A');
  assert.equal(s.ledger.rulesAdopted, 1); assert.equal(s.ledger.commentsSeen, 1);
});
test('advance no adoption counts empty day', () => {
  const s = R.advance(R.initialState(), [], 3);
  assert.equal(s.ledger.daysWithoutAdoption, 1); assert.equal(s.ledger.rulesAdopted, 0);
  assert.equal(R.todaysRuleText(s), R.SEED_RULE_TEXT);
});
test('rule lifecycle three day lifespan', () => {
  let s = R.advance(R.initialState(), [C('a', '룰A', 5)], 3);
  for (let i = 0; i < 2; i++) s = R.advance(s, [], 3);
  assert.equal(s.active.length, 1); assert.equal(s.ledger.precedents, 0);
  s = R.advance(s, [], 3);
  assert.equal(s.active.length, 0); assert.equal(s.ledger.precedents, 1);
  assert.ok(s.precedents[0].line.endsWith('4일차 만료'));
});
test('todays rule is newest adopted', () => {
  let s = R.advance(R.initialState(), [C('a', '룰A', 5)], 9);
  s = R.advance(s, [C('b', '룰B', 5)], 9);
  assert.equal(R.todaysRuleText(s), '룰B');
});
test('end card numbers', () => {
  let s = R.advance(R.initialState(), [C('a', '룰A', 5)], 1);
  s = R.advance(s, [], 1);
  const card = R.endCard(s);
  assert.ok(card.includes('2일 동안 룰 1개') && card.includes('1개는 수명이 다해 판례') && card.includes('1일입니다'));
});
test('advance is pure', () => {
  const s0 = R.initialState();
  R.advance(s0, [C('a', '룰A', 5)], 3);
  assert.equal(s0.day, 0); assert.equal(s0.active.length, 0);
});
test('whitespace normalized in rule', () => {
  assert.equal(R.advance(R.initialState(), [C('a', '  룰   A ', 5)], 3).active[0].text, '룰 A');
});
