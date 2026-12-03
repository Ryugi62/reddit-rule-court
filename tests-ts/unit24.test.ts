// 단위 24 — 증거표 판정 E1(2026-12-03) 표 밖 위험 1·Delightful UX 행: 글과 실물 불일치 0
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { render } from '../src/client/view.ts';

const story = readFileSync('docs/entry/devpost-form.md', 'utf8');
const readme = readFileSync('README.md', 'utf8');

test('unit24 폼: 종료 화면 버튼 수·이름이 실제 화면과 같다(Post my grid + Write a bill)', () => {
  const today = { day: 3, open: true, demo: false, laws: [{ text: 'Ban red', daysLeft: 4, house: false }], floor: [], adopted: 1, retired: 0 } as never;
  const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0, shared: false };
  const done = render(today, { phase: 'done', exhibits: [], history: [], correct: 7, elapsedMs: 30000 } as never, extra as never);
  assert.match(done, /Post my grid/);
  assert.match(done, /Write a bill/);
  assert.ok(!story.includes('one button: Write a bill'), '폼이 버튼 1개라고 쓴다 — 실물은 2개');
  assert.ok(story.includes('two buttons: Post my grid and Write a bill'));
  assert.ok(!/\bShare posts\b/.test(story), '폼의 버튼 이름 Share ≠ 화면 Post my grid');
});

test('unit24 README: 「Not yet run inside Devvit」 낡은 문장 0, 설치 사실과 일치', () => {
  assert.ok(!/not yet run inside devvit/i.test(readme));
  assert.match(readme, /r\/rule_court_dev/);
});
