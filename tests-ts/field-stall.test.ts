// 현장 표본(r/DailyDungeon 최근 100글 중 댓글 0이 99글, 같은 「Day 39」가 76번 반복):
// 댓글이 없어도 우리 판은 멈추지 않는다 — 날이 넘어가고 증거물이 바뀐다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/domain/rules.ts';
import { docket } from '../src/domain/law.ts';

test('30 zero-comment days still advance with a fresh docket each day', () => {
  let s = R.initialState();
  const seen = new Set<string>();
  for (let i = 0; i < 30; i++) {
    s = R.advance(s, []);
    seen.add(JSON.stringify(docket(s.day, [])));
  }
  assert.equal(s.day, 30);
  assert.equal(s.ledger.daysWithoutAdoption, 30);
  assert.equal(seen.size, 30);
});
