import { FakeCommentSource, InMemoryStateStore } from '../src/adapters/fakes.ts';
import { runDays } from '../src/application/dailyCycle.ts';
import { progress, summaryTable } from '../src/application/progress.ts';
import { renderDayCard } from '../src/client/dayCard.ts';

export async function makeCards(fx: any) {
  const by: Record<number, any[]> = {};
  for (const [d, v] of Object.entries(fx.comments)) by[Number(d)] = v as any[];
  const states = await runDays(new FakeCommentSource(by), new InMemoryStateStore(), 18, fx.lifespan);
  const rows = progress(states);
  return { cards: rows.map(renderDayCard), summary: summaryTable(rows) };
}
