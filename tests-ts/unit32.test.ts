// 단위 32 (2026-12-08): Devpost 「About the project」 첫 문단이 핵심 고리(댓글 → 내일의 법 → 모두가 집행)를 60초 안에 읽히게 말한다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const form = readFileSync('docs/entry/devpost-form.md', 'utf8');
const about = form.split('## About the project')[1].split('### Inspiration')[0];
const first = about.trim().split(/\n\s*\n/)[0];

test('About 첫 문단 = 핵심 고리: 댓글이 법이 되고 모두가 그 법으로 판정한다', () => {
  assert.match(first, /top comment/i);
  assert.match(first, /law/i);
  assert.match(first, /upvote/i);
  assert.match(first, /Ban or Allow/);
  assert.doesNotMatch(first, /^Try it now/);
});

test('첫 문단은 짧다(≤70단어 — 60초 안에 고리와 예시까지 읽힌다)', () => {
  assert.ok(first.split(/\s+/).length <= 70, `${first.split(/\s+/).length} words`);
});

test('첫 문단의 예시는 실제 데모 포스트 법(Day 6 「Ban even stars」, 커뮤니티 법)이다', () => {
  assert.match(first, /Ban even stars/);
});
