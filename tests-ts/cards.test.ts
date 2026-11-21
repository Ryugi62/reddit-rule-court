// 18일 카드·요약표: 패리티 표(fixtures/sim18.json)와 같은 숫자에서 나와야 하고, Devvit 없이 돈다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FakeCommentSource, InMemoryStateStore } from '../src/adapters/fakes.ts';
import { runDays } from '../src/application/dailyCycle.ts';
import { progress, summaryTable } from '../src/application/progress.ts';
import { renderDayCard } from '../src/client/dayCard.ts';

const fx = JSON.parse(readFileSync(new URL('./fixtures/sim18.json', import.meta.url), 'utf8'));
async function rows() {
  const by: Record<number, any[]> = {};
  for (const [d, v] of Object.entries(fx.comments)) by[Number(d)] = v as any[];
  return progress(await runDays(new FakeCommentSource(by), new InMemoryStateStore(), 18, fx.lifespan));
}

test('요약 숫자가 패리티 18일 표와 같다(시행 룰·채택·판례·오늘의 룰)', async () => {
  const py = (fx.render as string).split('\n').slice(2, 20).map((l) => l.split('|').map((x) => x.trim()).slice(1, 6));
  const mine = (await rows()).map((r) => [String(r.day), String(r.activeRules), String(r.adopted), String(r.precedents), r.todayRule]);
  assert.deepEqual(mine, py);
});
test('18일 끝: 채택 16 · 만료 판례 11 · 평균 수명은 수명 설정 5일', async () => {
  const r = await rows();
  assert.equal(r.length, 18);
  assert.equal(r[17].adopted, 16);
  assert.equal(r[17].precedents, 11);
  assert.equal(r[17].avgLifeDays, fx.lifespan);
  assert.equal(r[0].avgLifeDays, null);
});
test('카드 18장: 390 폭 · 오늘의 룰 · 숫자 포함', async () => {
  const cards = (await rows()).map(renderDayCard);
  assert.equal(cards.length, 18);
  for (const c of cards) assert.ok(c.includes('width:390px'));
  assert.ok(cards[5].includes('6일차'));
  assert.ok(cards[5].includes('5일 시행, 6일차 만료'));
  assert.ok(cards[0].includes('오늘 만료된 룰 없음'));
});
test('카드: 룰 문장은 HTML 이스케이프', () => {
  const h = renderDayCard({ day: 1, activeRules: 1, adopted: 1, precedents: 0, newPrecedents: [], avgLifeDays: null,
    todayRule: '<script>x</script>', remaining: [{ text: '<b>', left: 3 }] });
  assert.ok(!h.includes('<script>x') && h.includes('&lt;b&gt;') && h.includes('&lt;script&gt;'));
});
test('요약표: 머리줄 2 + 18행', async () => {
  assert.equal(summaryTable(await rows()).split('\n').length, 20);
});
test('카드 렌더 경로는 Devvit 런타임을 import하지 않는다(kill 조건 반증)', () => {
  for (const f of ['src/client/dayCard.ts', 'src/application/progress.ts', 'scripts/cards-entry.ts'])
    assert.ok(!/@devvit|devvit\//.test(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')), f);
});
