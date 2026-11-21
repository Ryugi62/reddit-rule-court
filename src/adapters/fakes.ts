import type { CommentSource, StateStore } from '../application/ports.ts';
import { initialState, type Comment, type State } from '../domain/rules.ts';

export class FakeCommentSource implements CommentSource {
  private byDay: Record<number, Comment[]>;
  constructor(byDay: Record<number, Comment[]>) { this.byDay = byDay; }
  async commentsForDay(day: number): Promise<Comment[]> { return [...(this.byDay[day] ?? [])]; }
}

export class InMemoryStateStore implements StateStore {
  private s: State = initialState();
  saves = 0;
  async load(): Promise<State> { return this.s; }
  async save(s: State): Promise<void> { this.s = s; this.saves += 1; }
}
