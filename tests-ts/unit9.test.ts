import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIMIT_MS, newGame, rule, start } from '../src/application/play.ts';
import { judge, parseBill, matches } from '../src/domain/law.ts';
import { practice } from '../src/client/demo.ts';
import { CSS, render, sample, type Extra } from '../src/client/view.ts';

const x: Extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };
const t = practice(); const laws = t.laws.map((l) => l.text);
const fresh = () => start(newGame(t.day, laws), 0);

test('판정 기록: 길이 = 판정 수, law = judge', () => {
  let g = fresh();
  for (let i = 0; i < 12; i++) g = rule(g, i % 2 ? 'ban' : 'allow', 10);
  assert.equal(g.history.length, 12);
  for (const h of g.history) {
    const j = judge(laws, h.exhibit);
    assert.equal(h.law, j.law); assert.equal(h.ok, h.verdict === j.verdict);
  }
  assert.equal(g.history.filter((h) => h.ok).length, g.correct);
});
test('시간 초과 판정은 기록에 없다', () => { assert.equal(rule(fresh(), 'ban', LIMIT_MS).history.length, 0); });
test('예시 꼬리표는 맨 위 법이 실제로 가르는 증거물', () => {
  for (const ls of [laws, ['Allow yellow', 'Ban red'], ['Ban odd']]) {
    const s = sample(ls)!;
    assert.ok(matches(parseBill(ls[0])!, s)); assert.equal(judge(ls, s).law, ls[0]);
  }
  assert.equal(render(t, newGame(t.day, laws), x).match(/class="note sample"/g)?.length, 1); // 단위 22: 512px에 맞게 견본은 한 줄
});
test('판정 직후 도장 1개, 가른 법 줄 강조는 judge와 같다(없으면 0)', () => {
  let g = fresh();
  for (let i = 0; i < 11; i++) {
    const want = judge(laws, g.exhibits[g.index]).law;
    g = rule(g, 'ban', 10);
    const h = render(t, g, x);
    assert.equal(h.match(/class="stamp/g)?.length, 1);
    assert.equal(h.match(/<li class="hit"/g)?.length ?? 0, want ? 1 : 0);
  }
});
test('판정표 12칸, 안 한 칸은 빈칸', () => {
  let g = fresh(); for (let i = 0; i < 4; i++) g = rule(g, 'ban', 10);
  const h = render(t, { ...g, phase: 'done' }, x);
  assert.equal(h.match(/class="cell/g)?.length, 12);
  assert.equal(h.match(/class="cell none/g)?.length, 8);
});
test('움직임 끄기 존중 · 그라디언트·외부 자원 0', () => {
  assert.match(CSS, /prefers-reduced-motion/); assert.doesNotMatch(CSS, /gradient|url\(|@import/);
});
