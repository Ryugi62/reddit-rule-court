import { advance, DEFAULT_LIFESPAN, type State } from '../domain/rules.ts';
import type { Comment } from '../domain/rules.ts';
import type { CommentSource, PostPublisher, StateStore } from './ports.ts';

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

export interface PublishOptions { attempts?: number; baseDelayMs?: number; sleep?: (ms: number) => Promise<void>; lifespanDays?: number; prepare?: (cs: Comment[]) => Comment[] }

/**
 * 하루 회차 = 읽기 → 진행(메모리) → 글 게시(최대 attempts번, 0.5s→1s 간격) → 마지막에 상태 저장.
 * 게시가 끝내 실패하면 상태는 저장되지 않아 day가 글보다 앞서지 않고, 다음 호출이 같은 날을 다시 한다.
 * (게시 성공 뒤 저장만 실패하면 publisher가 멱등이라 다음 호출이 같은 글을 재사용한다.)
 */
export async function runTurnAndPublish(
  source: CommentSource, store: StateStore, publisher: PostPublisher,
  ruleOf: (s: State) => string, o: PublishOptions = {},
): Promise<{ state: State; postId: string }> {
  const attempts = o.attempts ?? 3, base = o.baseDelayMs ?? 500;
  const sleep = o.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const state = await store.load();
  const read = await source.commentsForDay(state.day + 1);
  const next = advance(state, o.prepare ? o.prepare(read) : read, o.lifespanDays ?? DEFAULT_LIFESPAN);
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const postId = await publisher.publish(next.day, ruleOf(next));
      await store.save(next);
      return { state: next, postId };
    } catch (e) {
      lastErr = e;
      if (i < attempts - 1) await sleep(base * 2 ** i);
    }
  }
  throw lastErr;
}
