// 단위 27 — 조건표 행 93 평가자 복기(2026-12-03) 2/3 혼동 3개: 판 화면 집 법 표시 · 틀린 이유 · 짝홀 뜻
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/client/view.ts';

const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };
const e = (color: string, shape: string, number: number) => ({ color, shape, number });
const today = (laws: { text: string; daysLeft: number; house: boolean }[]) => ({ day: 3, open: true, demo: false, laws, floor: [], adopted: 0, retired: 0 });

test('unit27 판 화면: 집 법은 법 목록에 「house」 표시가 붙고 커뮤니티 법은 안 붙는다', () => {
  const t = today([{ text: 'Ban blue', daysLeft: 4, house: false }, { text: 'Ban red', daysLeft: 1, house: true }]);
  const g = { phase: 'play', exhibits: [e('red', 'star', 3), e('blue', 'circle', 2)], history: [], index: 0, correct: 0, last: null };
  const html = render(t as never, g as never, extra as never);
  assert.match(html, /<span>Ban red<\/span><small>house<\/small>/);
  assert.doesNotMatch(html, /<span>Ban blue<\/span><small>/);
});

test('unit27 종료 화면: 첫 오답의 이유(가른 법·정답)를 한 줄로 보여 준다', () => {
  const t = today([{ text: 'Allow red stars', daysLeft: 4, house: false }, { text: 'Ban red', daysLeft: 1, house: true }]);
  const g = { phase: 'done', exhibits: [e('blue', 'circle', 2), e('red', 'star', 3)], correct: 1, elapsedMs: 9000,
    history: [{ exhibit: e('blue', 'circle', 2), verdict: 'allow', ok: true, law: null }, { exhibit: e('red', 'star', 3), verdict: 'ban', ok: false, law: 'Allow red stars' }] };
  const html = render(t as never, g as never, extra as never);
  assert.match(html, /First miss: red star 3\. "Allow red stars" allows it\./);
});

test('unit27 종료 화면: 법이 없는 오답은 「No law covers it, so allow」', () => {
  const t = today([{ text: 'Ban red', daysLeft: 1, house: true }]);
  const g = { phase: 'done', exhibits: [e('blue', 'circle', 2)], correct: 0, elapsedMs: 9000,
    history: [{ exhibit: e('blue', 'circle', 2), verdict: 'ban', ok: false, law: null }] };
  assert.match(render(t as never, g as never, extra as never), /First miss: blue circle 2\. No law covers it, so allow\./);
});

test('unit27 종료 화면: 다 맞히면 이유 줄이 없다', () => {
  const t = today([{ text: 'Ban red', daysLeft: 1, house: true }]);
  const g = { phase: 'done', exhibits: [e('red', 'circle', 2)], correct: 1, elapsedMs: 9000,
    history: [{ exhibit: e('red', 'circle', 2), verdict: 'ban', ok: true, law: 'Ban red' }] };
  assert.doesNotMatch(render(t as never, g as never, extra as never), /First miss/);
});

test('unit27 첫 화면: 법에 even/odd가 있으면 짝홀이 증거물 숫자라는 것을 밝힌다', () => {
  const g = { phase: 'ready', exhibits: [], history: [], index: 0, correct: 0, last: null };
  const withParity = render(today([{ text: 'Ban odd squares', daysLeft: 1, house: true }, { text: 'Ban red', daysLeft: 1, house: true }]) as never, g as never, extra as never);
  assert.match(withParity, /Even\/odd means the exhibit's number\./);
  const without = render(today([{ text: 'Ban red', daysLeft: 1, house: true }]) as never, g as never, extra as never);
  assert.doesNotMatch(without, /Even\/odd/);
});
