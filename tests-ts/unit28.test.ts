// 단위 28 — 영상 v7 시청 심사 Y2(2026-12-03): 「newer wins」를 보여 줄 증거물이 연습 법정 docket에 0개.
// docket()의 주석은 「ban에 걸렸다가 새 allow로 풀린 증거물을 먼저」인데 구현은 allow 법에 걸리기만 하면 넣었다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docket, judge, matches, parseBill, type Exhibit } from '../src/domain/law.ts';
import { practice } from '../src/client/demo.ts';

/** 새 allow 법이 가르고, 그보다 오래된 ban 법도 이 증거물에 맞는다 = 법이 실제로 다툰다. */
const overrides = (laws: string[], e: Exhibit): boolean => {
  const j = judge(laws, e);
  if (j.verdict !== 'allow' || j.law === null) return false;
  return laws.slice(laws.indexOf(j.law) + 1).some((t) => { const b = parseBill(t); return !!b && b.verdict === 'ban' && matches(b, e); });
};

test('unit28 연습 법정: 새 allow가 옛 ban을 이기는 증거물이 docket에 ≥1개', () => {
  const t = practice();
  const laws = t.laws.map((l) => l.text);
  assert.ok(docket(t.day, laws).some((e) => overrides(laws, e)));
});

test('unit28 다툼이 가능한 법 묶음이면 60일 전부 docket에 「새 법이 이긴」 증거물 ≥1개', () => {
  for (const laws of [['Allow red stars', 'Ban red', 'Ban even'], ['Allow even blue squares', 'Ban blue squares', 'Ban yellow']])
    for (let d = 1; d <= 60; d++) assert.ok(docket(d, laws).some((e) => overrides(laws, e)), `day ${d} ${laws}`);
});
