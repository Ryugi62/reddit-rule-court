// 순수 도메인(Python domain/rules.py와 같은 규칙). 프레임워크·SDK·I/O를 import하지 않는다.
export const MAX_LEN = 80;
export const MIN_SCORE = 1;
export const DEFAULT_LIFESPAN = 5;
export const SEED_RULE_TEXT = '오늘은 제한 시간이 평소보다 짧다';
export const BANNED_WORDS = ['씨발', '병신', 'fuck', 'shit', 'nsfw'];
const URL_RE = /(https?:\/\/|www\.)/i;

export interface Comment { id: string; author: string; body: string; score: number; seq: number; removed: boolean }
export interface Rule { id: string; text: string; adoptedDay: number; lifespanDays: number; author: string; score: number; commentId?: string }
export interface Precedent { ruleId: string; expiredDay: number; line: string; commentId?: string; adoptedDay?: number }
export interface Ledger { rulesAdopted: number; precedents: number; daysWithoutAdoption: number; commentsSeen: number }
export interface State { day: number; active: Rule[]; precedents: Precedent[]; ledger: Ledger }

export const initialState = (): State => ({
  day: 0, active: [], precedents: [],
  ledger: { rulesAdopted: 0, precedents: 0, daysWithoutAdoption: 0, commentsSeen: 0 },
});

export const normalize = (t: string): string => t.split(/\s+/).filter(Boolean).join(' ');
export const expiresDay = (r: Rule): number => r.adoptedDay + r.lifespanDays;

// Python len()은 코드포인트 수 — 같게 센다.
const cpLen = (s: string): number => Array.from(s).length;

export function isBanned(c: Comment): boolean {
  const t = normalize(c.body);
  if (c.removed || !t || cpLen(t) > MAX_LEN) return true;
  if (URL_RE.test(t)) return true;
  const low = t.toLowerCase();
  return BANNED_WORDS.some((w) => low.includes(w));
}

export function eligible(c: Comment, active: Rule[]): boolean {
  if (isBanned(c) || c.score < MIN_SCORE) return false;
  const t = normalize(c.body);
  return active.every((r) => normalize(r.text) !== t);
}

const cmpStr = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** 점수 최고 → 동점이면 먼저 쓴 것(seq) → id 사전순. */
export function pickWinner(comments: Comment[], active: Rule[] = []): Comment | null {
  const pool = comments.filter((c) => eligible(c, active));
  if (pool.length === 0) return null;
  return [...pool].sort((a, b) => b.score - a.score || a.seq - b.seq || cmpStr(a.id, b.id))[0];
}

export const precedentLine = (r: Rule, day: number): string =>
  `「${normalize(r.text)}」 ${r.lifespanDays}일 시행, ${day}일차 만료`;

export function sunset(active: Rule[], day: number): { keep: Rule[]; gone: Precedent[] } {
  const keep: Rule[] = [];
  const gone: Precedent[] = [];
  for (const r of active) {
    if (expiresDay(r) <= day) gone.push({ ruleId: r.id, expiredDay: day, line: precedentLine(r, day), commentId: r.commentId, adoptedDay: r.adoptedDay });
    else keep.push(r);
  }
  return { keep, gone };
}

export function todaysRuleText(s: State): string {
  if (s.active.length === 0) return SEED_RULE_TEXT;
  const newest = [...s.active].sort((a, b) => b.adoptedDay - a.adoptedDay || cmpStr(a.id, b.id))[0];
  return normalize(newest.text);
}

/** 한 회차 진행: day+1 → 일몰 → 댓글에서 다음 룰 채택 → 축적 갱신. 입력을 바꾸지 않는다. */
export function advance(s: State, comments: Comment[], lifespanDays: number = DEFAULT_LIFESPAN): State {
  const day = s.day + 1;
  const { keep, gone } = sunset(s.active, day);
  const winner = pickWinner(comments, keep);
  let active = keep;
  let { rulesAdopted, daysWithoutAdoption } = s.ledger;
  if (winner === null) daysWithoutAdoption += 1;
  else {
    active = [...keep, { id: `r${rulesAdopted + 1}`, text: normalize(winner.body), adoptedDay: day,
      lifespanDays, author: winner.author, score: winner.score, commentId: winner.id }];
    rulesAdopted += 1;
  }
  return {
    day, active, precedents: [...s.precedents, ...gone],
    ledger: { rulesAdopted, daysWithoutAdoption, precedents: s.ledger.precedents + gone.length,
      commentsSeen: s.ledger.commentsSeen + comments.length },
  };
}

export const DELETED_LINE = '[deleted]';

/** 법·판례의 출처(잊기 조건이 보는 면). */
export interface Source { commentId?: string; adoptedDay?: number }

/** Devvit Rules 삭제 의무: 출처가 지워진 법은 시행 목록에서 빼고, 판례가 된 것은 원문·출처를 지운다. 축적 숫자는 내용이 아니라 그대로. 입력 불변. */
export function forget(s: State, isGone: (src: Source) => boolean): State {
  const active = s.active.filter((r) => !isGone(r));
  let touched = active.length !== s.active.length;
  const precedents = s.precedents.map((p) => {
    if (p.line === DELETED_LINE || !isGone(p)) return p;
    touched = true;
    return { ruleId: p.ruleId, expiredDay: p.expiredDay, line: DELETED_LINE };
  });
  return touched ? { ...s, active, precedents } : s;
}

export function endCard(s: State): string {
  const L = s.ledger;
  return `${s.day}일 동안 룰 ${L.rulesAdopted}개가 댓글에서 태어났고, ${L.precedents}개는 수명이 다해 판례가 됐습니다. `
    + `댓글 ${L.commentsSeen}개를 읽었고 새 룰이 없던 날은 ${L.daysWithoutAdoption}일입니다. 오늘의 룰: 「${todaysRuleText(s)}」`;
}
