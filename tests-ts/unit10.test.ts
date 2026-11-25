import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const md = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

test('수상작 비교표: How to play보다 앞, 서로 다른 URL ≥3, 종료 카드 세 요소와 우리 줄', () => {
  const at = md.indexOf('| Game |');
  assert.ok(at > 0 && at < md.indexOf('## How to play'));
  const table = md.slice(at, md.indexOf('## How to play'));
  assert.ok(new Set(table.match(/https:\/\/devpost\.com\/software\/[a-z0-9-]+/g)).size >= 3);
  for (const w of ['Streak', 'Comments', 'Subscribe', 'Rule Court']) assert.ok(table.includes(w), w);
});
test('하루 목표: 목표라고 밝히고 곱셈이 맞다', () => {
  const m = /Goal, not a result: (\d+) players × (\d+)% who comment = (\d+) comments a day/.exec(md);
  assert.ok(m); assert.equal(Number(m[1]) * Number(m[2]) / 100, Number(m[3]));
});
test('README는 앞선 게임이 같은 고리를 썼다고 밝힌다', () => {
  assert.match(md, /Daily Dungeon/); assert.doesNotMatch(md, /\b(first ever|never been done|unique|only game)\b/i);
});
