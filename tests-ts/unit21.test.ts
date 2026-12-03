// 단위 21 (모의 r5 지적 J1-2·3·4·5 / J2-2·3 / J3-3): 규칙 문장 통일 · 0건 문장 숨김 · 법안 예시 · 견본 표시 · 닫힌 포스트 요약.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { render } from '../src/client/view.ts';

const form = readFileSync(new URL('../docs/entry/devpost-form.md', import.meta.url), 'utf8');
const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };
const base = { day: 3, open: true, demo: false, laws: [{ text: 'Ban red', daysLeft: 4, house: false }], floor: [], adopted: 0, retired: 0 };
const done = { phase: 'done', exhibits: [], history: [], correct: 0, elapsedMs: 1000 };

test('unit21 첫 화면: 원고와 같은 「newer one wins」, 견본 표시, 법안 예시 한 줄', () => {
  const ready = render(base as never, { phase: 'ready' } as never, extra as never);
  assert.match(ready, /the newer one wins/);
  assert.doesNotMatch(ready, /higher one wins/);
  assert.match(ready, /Sample exhibit/);
  assert.match(ready, /Ban even red circles/);
  assert.ok(form.includes('If two laws clash, the newer one wins'));
});

test('unit21 종료 카드: 통과·폐지가 0이면 그 문장을 쓰지 않는다', () => {
  const zero = render(base as never, done as never, extra as never);
  assert.doesNotMatch(zero, /0 laws passed/);
  const some = render({ ...base, adopted: 2, retired: 1 } as never, done as never, extra as never);
  assert.match(some, /2 laws passed, 1 retired/);
});

test('unit21 닫힌 포스트: 그날 법·상위 법안·오늘 포스트 안내가 남는다', () => {
  const closed = render({ ...base, open: false, adopted: 1, floor: [{ text: 'Ban even stars', score: 5 }] } as never, done as never, extra as never);
  assert.match(closed, /Court adjourned/);
  assert.match(closed, /Laws that day/);
  assert.match(closed, /Ban red/);
  assert.match(closed, /Ban even stars/);
  assert.match(closed, /5 points/);
  assert.match(closed, /Open today's post/);
});

test('unit21 법안 제출 직후: 상위 법안 목록에 내 법안이 1점으로 바로 보인다', async () => {
  const { withFiled } = await import('../src/client/view.ts');
  const t = withFiled(base as never, 'Ban even stars');
  assert.deepEqual(t.floor, [{ text: 'Ban even stars', score: 1 }]);
  const full = { ...base, floor: [{ text: 'Ban blue', score: 9 }, { text: 'Ban odd', score: 4 }, { text: 'Allow green', score: 2 }] };
  assert.equal(withFiled(full as never, 'Ban blue').floor.length, 3);
  assert.equal(withFiled(full as never, 'Ban even stars').floor.at(-1)!.text, 'Allow green');
  const html = render(t, done as never, { ...extra, filed: 'Ban even stars' } as never);
  assert.doesNotMatch(html, /No bills yet/);
  assert.match(html, /1 point</);
  assert.doesNotMatch(html, /1 points/);
});

test('unit21 재도전: 첫 판만 집계됨을 밝혀 「12 of 12」와 평균이 어긋나 보이지 않는다', () => {
  const g = { ...done, correct: 12, exhibits: Array(12).fill(null) };
  const html = render(base as never, { ...g, exhibits: [] } as never, { ...extra, plays: 1, courtAccuracy: 50, replay: true } as never);
  assert.match(html, /Replay, not counted/);
  const first = render(base as never, done as never, { ...extra, plays: 1, courtAccuracy: 50, replay: false } as never);
  assert.doesNotMatch(first, /Replay/);
});
