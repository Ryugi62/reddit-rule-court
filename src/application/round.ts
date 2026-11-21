import { advance, eligible, normalize, todaysRuleText, type Comment, type State } from '../domain/rules.ts';

/** 한 판 = 하루 회차 1개를 사람이 직접 진행. 시계는 인자로 받는다(I/O 모름). */
export const VOTE_BONUS = 5;
export const WITHIN_MS = 60_000;
export const CANDIDATES = 3;

export type Phase = 'ready' | 'rule' | 'vote' | 'result';
export interface Outcome {
  votedId: string; nextRule: string | null; myPickWon: boolean; precedentLine: string;
  elapsedMs: number; within60s: boolean; nextState: State;
}
export interface Round {
  phase: Phase; state: State; comments: Comment[]; todaysRule: string;
  candidates: Comment[]; startedAt: number | null; outcome: Outcome | null; voteBonus: number;
}

export const NO_PRECEDENT = '오늘 만료된 룰 없음';

export function newRound(state: State, comments: Comment[], voteBonus: number = VOTE_BONUS): Round {
  return { phase: 'ready', state, comments, todaysRule: todaysRuleText(state), candidates: [], startedAt: null, outcome: null, voteBonus };
}

export function startRound(r: Round, now: number): Round {
  return r.phase === 'ready' ? { ...r, phase: 'rule', startedAt: now } : r;
}

/** 적격 댓글 중 문장이 다른 점수 상위 3개(같은 문장은 높은 점수 1개). */
export function pickCandidates(state: State, comments: Comment[]): Comment[] {
  const pool = comments.filter((c) => eligible(c, state.active))
    .sort((a, b) => b.score - a.score || a.seq - b.seq || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const seen = new Set<string>();
  const out: Comment[] = [];
  for (const c of pool) {
    const t = normalize(c.body);
    if (seen.has(t)) continue;
    seen.add(t);
    out.push(c);
    if (out.length === CANDIDATES) break;
  }
  return out;
}

export function showCandidates(r: Round): Round {
  return r.phase === 'rule' ? { ...r, phase: 'vote', candidates: pickCandidates(r.state, r.comments) } : r;
}

export function castVote(r: Round, id: string, now: number): Round {
  if (r.phase !== 'vote' || !r.candidates.some((c) => c.id === id)) return r;
  const boosted = r.comments.map((c) => (c.id === id ? { ...c, score: c.score + r.voteBonus } : c));
  const nextState = advance(r.state, boosted);
  const adopted = nextState.active.find((x) => x.adoptedDay === nextState.day) ?? null;
  const votedText = normalize(r.candidates.find((c) => c.id === id)!.body);
  const gone = nextState.precedents.slice(r.state.precedents.length);
  const elapsedMs = now - (r.startedAt ?? now);
  return {
    ...r, phase: 'result',
    outcome: {
      votedId: id, nextRule: adopted ? adopted.text : null, myPickWon: adopted !== null && adopted.text === votedText,
      precedentLine: gone.length > 0 ? gone[0].line : NO_PRECEDENT,
      elapsedMs, within60s: elapsedMs <= WITHIN_MS, nextState,
    },
  };
}
