import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DOCKET_SIZE } from '../src/domain/law.ts';
import { DEFAULT_LIFESPAN, advance, initialState, type Comment } from '../src/domain/rules.ts';
import { LIMIT_MS } from '../src/application/play.ts';
import { STREAK_TTL_SECONDS } from '../src/adapters/devvit/keys.ts';

// 조건표 7·20: README 속 숫자는 코드 상수와 같아야 한다(문서 간 불일치 0).
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const WORDS: Record<number, string> = { 3: 'three', 5: 'five', 12: 'twelve' };

test('unit12 README: 증거물 수·제한 시간이 코드 상수와 같다', () => {
  assert.ok(readme.includes(`Rule on ${DOCKET_SIZE} exhibits in ${LIMIT_MS / 1000} seconds`));
});
test('unit12 README: 법 수명 일수가 DEFAULT_LIFESPAN과 같다', () => {
  assert.ok(readme.includes(`becomes law for ${DEFAULT_LIFESPAN} days`));
  assert.ok(readme.includes(`expires after ${WORDS[DEFAULT_LIFESPAN]} days`));
  assert.ok(readme.includes(`Until the law expires (${DEFAULT_LIFESPAN} days)`));
});
test('unit12 README: 「Up to five laws stack」는 도메인 실행 결과와 같다(하루 1법 × 수명)', () => {
  assert.ok(readme.includes(`Up to ${WORDS[DEFAULT_LIFESPAN]} laws stack`));
  let s = initialState();
  let peak = 0;
  for (let d = 0; d < DEFAULT_LIFESPAN * 3; d++) {
    const c: Comment = { id: `t1_${d}`, author: 'a', body: `${d % 2 ? 'Allow' : 'Ban'} ${['red', 'blue', 'green', 'yellow'][d % 4]} ${['circles', 'squares', 'triangles', 'stars'][Math.floor(d / 4) % 4]}`, score: 5, seq: 0, removed: false };
    s = advance(s, [c], DEFAULT_LIFESPAN);
    peak = Math.max(peak, s.active.length);
  }
  assert.equal(peak, DEFAULT_LIFESPAN);
});
test('unit12 README: 연속일 만료 일수가 STREAK_TTL_SECONDS와 같다', () => {
  assert.ok(readme.includes(`Expires ${STREAK_TTL_SECONDS / 86400} days after your last play`));
});
test('unit12 README: 통념 반박 문장과 원문 링크가 「What is new here」 안에 있다', () => {
  const sec = readme.split('## What is new here')[1].split('\n## ')[0];
  // 단위 19: 「comments are only where people show off」는 실측 0경로라 폐기(레드팀 7문) — 대신 실측 원문 위 통념 반박
  assert.match(sec, /Talking about a puzzle is not the same as changing it/);
  assert.match(sec, /https:\/\/arxiv\.org\/abs\/2506\.05415/);
  assert.match(sec, /weak signal/);
});
