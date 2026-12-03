// 단위 29 — v8 시청 심사 3관점(2026-12-03) 공통: 도장이 방금 판정한 증거물이 아니라 새로 뜬 카드 옆에 붙어 보인다 ·
// 「newer wins」가 도장에서 안 보인다. 도장 줄에 판정한 증거물 그림·이름, 새 법이 옛 법을 이겼으면 「beats older "…"」.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/client/view.ts';

const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };
const e = (color: string, shape: string, number: number) => ({ color, shape, number });
const laws = [{ text: 'Ban yellow circles', daysLeft: 5, house: false }, { text: 'Allow even blue squares', daysLeft: 4, house: false },
  { text: 'Ban blue squares', daysLeft: 3, house: false }];
const t = { day: 6, open: true, demo: true, laws, floor: [], adopted: 0, retired: 0 };
const play = (h: object) => ({ phase: 'play', exhibits: [e('blue', 'square', 4), e('green', 'star', 4)], history: [h], index: 1, correct: 1, last: 'right' });
const note = (html: string): string => html.slice(html.indexOf('class="note"'), html.indexOf('class="bar"'));

test('unit29 도장 줄: 방금 판정한 증거물의 작은 그림과 이름이 붙는다', () => {
  const html = note(render(t as never, play({ exhibit: e('blue', 'square', 4), verdict: 'allow', ok: true, law: 'Allow even blue squares' }) as never, extra as never));
  assert.match(html, /class="mini"[^]*aria-label="blue square 4"/);
  assert.match(html, /blue square 4/);
});

test('unit29 도장 줄: 새 법이 맞는 옛 법을 이기면 「beats older」로 둘을 함께 부른다', () => {
  const html = note(render(t as never, play({ exhibit: e('blue', 'square', 4), verdict: 'allow', ok: true, law: 'Allow even blue squares' }) as never, extra as never));
  assert.match(html, /"Allow even blue squares" beats older "Ban blue squares"/);
});

test('unit29 도장 줄: 겨루는 옛 법이 없으면 「beats」가 없다', () => {
  const html = note(render(t as never, play({ exhibit: e('yellow', 'circle', 9), verdict: 'ban', ok: true, law: 'Ban yellow circles' }) as never, extra as never));
  assert.doesNotMatch(html, /beats/);
  assert.match(html, /yellow circle 9/);
});
