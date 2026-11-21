import { advance, DEFAULT_LIFESPAN, type State } from '../domain/rules.ts';
import type { CommentSource, StateStore } from './ports.ts';

/** scheduler가 하루 한 번 부르는 진입점. 어제 글의 댓글을 읽어 상태를 한 칸 진행하고 저장한다. */
export async function runTurn(source: CommentSource, store: StateStore, lifespanDays = DEFAULT_LIFESPAN): Promise<State> {
  const state = await store.load();
  const next = advance(state, await source.commentsForDay(state.day + 1), lifespanDays);
  await store.save(next);
  return next;
}

export async function runDays(source: CommentSource, store: StateStore, days: number, lifespanDays = DEFAULT_LIFESPAN): Promise<State[]> {
  const out: State[] = [];
  for (let i = 0; i < days; i++) out.push(await runTurn(source, store, lifespanDays));
  return out;
}
