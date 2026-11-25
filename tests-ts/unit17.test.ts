import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DOCKET_SIZE } from '../src/domain/law.ts';
import { DEFAULT_LIFESPAN } from '../src/domain/rules.ts';
import { LIMIT_MS } from '../src/application/play.ts';
import { STREAK_TTL_SECONDS } from '../src/adapters/devvit/keys.ts';

// 조건표 7·14·20: Devpost 폼 글 속 숫자는 코드·시험 실물과 같고, 내부 흔적은 0이다.
const form = readFileSync(new URL('../docs/entry/devpost-form.md', import.meta.url), 'utf8');
const story = form.split('## Fields filled at submission')[0];
const WORDS: Record<number, string> = { 3: 'three', 5: 'five', 12: 'twelve' };

test('unit17 폼: 증거물 수·제한 시간·법 수명·연속일 만료가 코드 상수와 같다', () => {
  assert.ok(story.includes(`Rule on ${DOCKET_SIZE} exhibits in ${LIMIT_MS / 1000} seconds`));
  assert.ok(story.includes(`you rule on ${DOCKET_SIZE} exhibits`));
  assert.ok(story.includes(`up to ${WORDS[DEFAULT_LIFESPAN]} community-written laws`));
  assert.ok(story.includes(`becomes law for ${DEFAULT_LIFESPAN} days`));
  assert.ok(story.includes(`expires each law after ${WORDS[DEFAULT_LIFESPAN]} days`));
  assert.ok(story.includes(`expire ${STREAK_TTL_SECONDS / 86400} days after your last play`));
});

test('unit17 폼: 「N automated tests」가 tests-ts의 test() 실물 수와 같다', () => {
  const dir = new URL('../tests-ts/', import.meta.url);
  const n = readdirSync(dir)
    .filter((f) => f.endsWith('.test.ts'))
    .map((f) => (readFileSync(new URL(f, dir), 'utf8').match(/^\s*test\(/gm) ?? []).length)
    .reduce((a, b) => a + b, 0);
  const m = story.match(/covered by (\d+) automated tests/);
  assert.ok(m, '시험 수 문장이 없다');
  assert.equal(Number(m[1]), n);
});

test('unit17 폼: 엘리베이터 피치 ≤200자', () => {
  const pitch = story.split('## Elevator pitch')[1].split('\n## ')[0].trim();
  assert.ok(pitch.length <= 200, `${pitch.length}자`);
});

test('unit17 폼: 내부 흔적 0 — 한글·위키링크·볼트 경로·자리표시자', () => {
  assert.doesNotMatch(story, /[가-힣]/);
  assert.doesNotMatch(story, /\[\[|projects\/|handoff\/|TODO|TBD|\[확인|placeholder/i);
});

test('unit17 폼: README와 같은 사실을 쓴다(피치·비교 대상·통념 반박 원문)', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(readme, /Yesterday's top comment becomes today's law/);
  assert.match(story, /Yesterday's top comment becomes today's law/);
  for (const s of ['arXiv 2506.05415', 'weak signal', 'Daily Dungeon']) {
    assert.ok(story.includes(s) && readme.includes(s.replace('arXiv ', '')), s);
  }
});
