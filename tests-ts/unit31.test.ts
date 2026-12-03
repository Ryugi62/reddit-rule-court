// 단위 31 (조건표 행 99 — 심사위원 J1 「understand everything … by interacting with example posts」).
// 맞대기(raw/첨부/reddit-first-screen-ab-2026-12-04): 최소 첫 화면 B는 0/3, 지금 첫 화면 A 3/3 승.
// 3명 공통 빈틈 = 「법이 없으면 Allow」가 화면에 없고 첫 증거물엔 안내가 없다 → 첫 증거물에만 한 줄.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/client/view.ts';

const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };
const base = { day: 3, open: true, demo: false, laws: [{ text: 'Ban even red circles', daysLeft: 4, house: false }, { text: 'Allow red', daysLeft: 2, house: true }], floor: [], adopted: 0, retired: 0 };
const ex = { color: 'red', shape: 'circle', number: 2 };

test('unit31 첫 화면은 그대로(맞대기 A 3/3 승): 규칙 문장·견본이 남는다', () => {
  const ready = render(base as never, { phase: 'ready' } as never, extra as never);
  assert.match(ready, /the newer one wins/);
  assert.match(ready, /Sample exhibit/);
});

test('unit31 첫 증거물 화면: 새 법 우선·법 없으면 허용·짝홀 뜻을 첫 판정 전에만 보인다', () => {
  const g0 = { phase: 'play', index: 0, exhibits: [ex, ex], history: [], last: null, correct: 0 };
  const first = render(base as never, g0 as never, extra as never);
  assert.match(first, /newer law wins/i);
  assert.match(first, /no law covers/i);
  assert.match(first, /even\/odd/i);
  const g1 = { ...g0, index: 1, history: [{ exhibit: ex, verdict: 'ban', ok: true, law: 'Ban even red circles' }], last: 'right' };
  assert.doesNotMatch(render(base as never, g1 as never, extra as never), /newer law wins/i);
});
