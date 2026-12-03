import { canonicalBill, houseLaws } from '../domain/law.ts';
import { eligible, todaysRuleText, type Comment, type State } from '../domain/rules.ts';

/** 댓글 중 법안만 표준 문장으로 남긴다. 잡담은 채택 후보가 아니다. */
export function onlyBills(cs: Comment[]): Comment[] {
  return cs.flatMap((c) => { const t = canonicalBill(c.body); return t ? [{ ...c, body: t }] : []; });
}

export interface LawInForce { text: string; daysLeft: number; house: boolean }

/** 시행 중인 법(커뮤니티 법이 새 것부터 앞, 모자라면 뒤에 집 법 — 하루짜리). 작성자 이름은 싣지 않는다. */
export function lawsInForce(s: State): LawInForce[] {
  const community = [...s.active].sort((a, b) => b.adoptedDay - a.adoptedDay)
    .map((r) => ({ text: r.text, daysLeft: r.adoptedDay + r.lifespanDays - s.day, house: false }));
  return [...community, ...houseLaws(s.day, community.map((l) => l.text)).map((text) => ({ text, daysLeft: 1, house: true }))];
}

export const headline = (s: State): string => (s.active.length === 0 ? lawsInForce(s)[0].text : todaysRuleText(s));

/** 지금 상정된 법안: 문장이 다른 점수 상위 3개. */
export function floor(s: State, cs: Comment[]): Array<{ text: string; score: number }> {
  const seen = new Set<string>();
  return onlyBills(cs).filter((c) => eligible(c, s.active)).sort((a, b) => b.score - a.score || a.seq - b.seq)
    .filter((c) => !seen.has(c.body) && seen.add(c.body)).slice(0, 3).map((c) => ({ text: c.body, score: c.score }));
}

export interface Today {
  day: number; open: boolean; laws: ReturnType<typeof lawsInForce>; floor: ReturnType<typeof floor>;
  adopted: number; retired: number; plays: number; demo?: boolean;
  /** 이 포스트의 일차(닫힌 포스트면 day보다 작다). */ postDay?: number;
  /** 닫힌 포스트에서 오늘 포스트로 가는 id. */ todayPostId?: string;
}
