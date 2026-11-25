import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 레드팀 4문(2026-11-26): Devvit Rules 「Until your app is approved … posted from your Devvit app account」·「do not mislead」
// — 승인 전에는 댓글이 앱 계정으로 올라가므로 화면이 「당신 이름으로 올라간다」고 말하면 안 된다.
const SURFACES = ['src/client/view.ts', 'README.md', 'docs/entry/devpost-form.md'];
const MISLEADING = [/as your comment/i, /as my comment/i, /your own comment/i, /under your name/i];

test('화면·README·폼: 승인 전 댓글 작성자를 사용자로 표시하는 문구 0', () => {
  for (const f of SURFACES) {
    const s = readFileSync(f, 'utf8');
    for (const re of MISLEADING) assert.equal(re.test(s), false, `${f} ${re}`);
  }
});

test('view.ts: 법안 제출 화면은 앱 계정 게시를 밝힌다', () => {
  assert.match(readFileSync('src/client/view.ts', 'utf8'), /Posted by the Rule Court app/);
});
