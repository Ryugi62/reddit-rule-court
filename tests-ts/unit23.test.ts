// 단위 23 (모의 r6 E4·E5·E12·E13): 판 화면 시간 막대·판결 띠 · 종료 화면 법관 직함 · 법안 화면 Back · 좁은 폭 캡처.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { render, rank } from '../src/client/view.ts';
import { newGame, rule, start } from '../src/application/play.ts';

const today = { day: 2, open: true, laws: [{ text: 'Ban red', daysLeft: 1, house: true }], floor: [], adopted: 0, retired: 0, plays: 0 };
const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };

test('unit23 E4: 판 화면에 12칸 판결 띠(내린 판정 수만큼 채움)와 시간 막대', () => {
  let g = start(newGame(2, ['Ban red']), 0);
  g = rule(g, 'ban', 1000); g = rule(g, 'allow', 2000);
  const html = render(today as never, g, extra as never);
  const pips = html.match(/<i class="pip[^"]*"/g) ?? [];
  assert.equal(pips.length, 12);
  assert.equal(pips.filter((p) => /pip (ok|no)$/.test(p.slice(0, -1))).length, 2);
  assert.match(html, /class="timer"/);
  assert.match(html, /id="fuse"/);
});

test('unit23 E5: 종료 화면은 점수에 맞는 법관 직함을 도장으로 찍는다', () => {
  assert.equal(rank(12), 'Chief Justice');
  assert.equal(rank(10), 'Senior Judge');
  assert.equal(rank(7), 'Judge');
  assert.equal(rank(0), 'Clerk');
  const done = { phase: 'done', exhibits: [], history: [], correct: 12, elapsedMs: 30000 };
  const html = render(today as never, done as never, extra as never);
  assert.match(html, /class="rank[^"]*"[^>]*>Chief Justice</);
});

test('unit23 E12: 법안 화면에 Back 버튼(종료 화면으로 돌아감)', () => {
  const done = { phase: 'done', exhibits: [], history: [], correct: 9, elapsedMs: 30000 };
  const html = render(today as never, done as never, { ...extra, building: true } as never);
  assert.match(html, /id="back"[^>]*>Back</);
  assert.match(readFileSync('src/client/main.ts', 'utf8'), /on\('#back'/);
});

test('unit23 E13: 512px 높이 캡처가 343·320 폭에도 남는다', () => {
  const src = readFileSync('scripts/measure_viewport.py', 'utf8');
  assert.match(src, /inline\{w\}x512-/);
  for (const w of [343, 320]) for (const tag of ['start', 'play', 'result', 'bill']) {
    assert.ok(existsSync(`docs/entry/inline${w}x512-${tag}.png`), `${w} ${tag}`);
  }
});
