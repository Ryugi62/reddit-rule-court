// 단위 26 — 조건표 행 93 독립 평가자 3명 복기(2026-12-03): 3/3이 헷갈린 2개 — 결과 격자 ✓/✗ 뜻, 상위 법안 「point」 뜻
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/client/view.ts';

const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };
const base = { day: 3, open: true, demo: false, laws: [{ text: 'Ban red', daysLeft: 4, house: false }], floor: [{ text: 'Ban even stars', score: 1 }], adopted: 0, retired: 0 };
const done = { phase: 'done', exhibits: [], history: [], correct: 6, elapsedMs: 17900 };

test('unit26 종료 화면: 격자 기호 뜻(✓ right · ✗ wrong)을 글로 밝힌다', () => {
  const html = render(base as never, done as never, extra as never);
  assert.match(html, /✓ right, ✗ wrong/);
});

test('unit26 종료 화면: 상위 법안 점수가 추천 수라는 것을 제목에 밝힌다', () => {
  const html = render(base as never, done as never, extra as never);
  assert.match(html, /Leading bills for tomorrow, by upvotes/);
});

test('unit26 닫힌 포스트도 같은 제목·기호 설명을 쓴다', () => {
  const html = render({ ...base, open: false } as never, done as never, extra as never);
  assert.match(html, /Leading bills, by upvotes/);
});
