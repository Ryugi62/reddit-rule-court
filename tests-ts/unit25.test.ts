// 단위 25 — 조건표 행 6·51: 심사자가 README 첫 화면에서 앱 목록과 데모 포스트로 바로 간다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readme = readFileSync('README.md', 'utf8');
const top = readme.split('\n').slice(0, 6).join('\n');

test('unit25 README 앞 6줄에 앱 목록 URL과 데모 서브레딧 URL이 있다', () => {
  assert.match(top, /https:\/\/developers\.reddit\.com\/apps\/rule-court/);
  assert.match(top, /https:\/\/www\.reddit\.com\/r\/rule_court_dev\//);
});

test('unit25 README 앞 6줄이 데모 서브레딧 접근 조건(비공개·admin-approve)을 밝힌다', () => {
  assert.match(top, /private/i);
  assert.match(top, /dr-admin-approve/);
});
