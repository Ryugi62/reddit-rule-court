// Python 코어가 낸 18일 모의(fixtures/sim18.json)와 TS 도메인 결과가 글자 단위로 같아야 한다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FakeCommentSource, InMemoryStateStore } from '../src/adapters/fakes.ts';
import { runDays } from '../src/application/dailyCycle.ts';
import { endCard, todaysRuleText } from '../src/domain/rules.ts';

const fx = JSON.parse(readFileSync(new URL('./fixtures/sim18.json', import.meta.url), 'utf8'));

async function sim() {
  const by: Record<number, any[]> = {};
  for (const [d, v] of Object.entries(fx.comments)) by[Number(d)] = v as any[];
  return runDays(new FakeCommentSource(by), new InMemoryStateStore(), 18, fx.lifespan);
}

test('18일 종료 카드가 Python과 같다', async () => {
  const states = await sim();
  assert.equal(endCard(states[states.length - 1]), fx.end_card);
});
test('18일 표 행(시행 룰 수·채택·판례·오늘의 룰)이 Python과 같다', async () => {
  const states = await sim();
  const rows = states.map((s) => `| ${s.day} | ${s.active.length} | ${s.ledger.rulesAdopted} | ${s.ledger.precedents} | ${todaysRuleText(s)} |`);
  const pyRows = (fx.render as string).split('\n').slice(2, 20);
  assert.deepEqual(rows, pyRows);
});
test('모의 2회 결과 동일(결정성)', async () => {
  assert.deepEqual(await sim(), await sim());
});
