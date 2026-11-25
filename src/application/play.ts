import { docket, judge, type Exhibit, type Verdict } from '../domain/law.ts';

/** 60초 한 판. 시계는 인자로 받는다(I/O 모름). */
export const LIMIT_MS = 60_000;
export interface Miss { exhibit: Exhibit; law: string | null; right: Verdict }
/** 판정 기록: 내가 내린 판정과 그것을 가른 법. */
export interface Ruling { exhibit: Exhibit; verdict: Verdict; ok: boolean; law: string | null }
export interface Game {
  phase: 'ready' | 'play' | 'done'; day: number; laws: string[]; exhibits: Exhibit[];
  index: number; correct: number; history: Ruling[]; last: 'right' | Miss | null; startedAt: number; elapsedMs: number;
}

export const newGame = (day: number, laws: string[]): Game =>
  ({ phase: 'ready', day, laws, exhibits: docket(day, laws), index: 0, correct: 0, history: [], last: null, startedAt: 0, elapsedMs: 0 });

export const start = (g: Game, now: number): Game => (g.phase === 'ready' ? { ...g, phase: 'play', startedAt: now } : g);

export function tick(g: Game, now: number): Game {
  return g.phase === 'play' && now - g.startedAt >= LIMIT_MS ? { ...g, phase: 'done', elapsedMs: LIMIT_MS } : g;
}

export function rule(g0: Game, v: Verdict, now: number): Game {
  const g = tick(g0, now);
  if (g.phase !== 'play') return g;
  const exhibit = g.exhibits[g.index];
  const j = judge(g.laws, exhibit);
  const ok = j.verdict === v;
  const index = g.index + 1;
  const done = index >= g.exhibits.length;
  return {
    ...g, index, correct: g.correct + (ok ? 1 : 0),
    history: [...g.history, { exhibit, verdict: v, ok, law: j.law }], last: ok ? 'right' : { exhibit, law: j.law, right: j.verdict },
    phase: done ? 'done' : 'play', elapsedMs: now - g.startedAt,
  };
}
