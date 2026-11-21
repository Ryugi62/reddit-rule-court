import { expiresDay, todaysRuleText, type State } from '../domain/rules.ts';

export interface DayRow {
  day: number; activeRules: number; adopted: number; precedents: number;
  newPrecedents: string[]; avgLifeDays: number | null; todayRule: string;
  /** 오늘 시행 중인 룰마다 남은 일수(만료일−오늘). */
  remaining: { text: string; left: number }[];
}

/** 평균 수명 = 지금까지 만료된 룰의 (만료일차 − 채택일차) 평균. 만료가 없으면 null. */
export function progress(states: State[]): DayRow[] {
  const adoptedDay = new Map<string, number>();
  const life: number[] = [];
  let seenPrec = 0;
  return states.map((s) => {
    for (const r of s.active) adoptedDay.set(r.id, r.adoptedDay);
    const fresh = s.precedents.slice(seenPrec);
    seenPrec = s.precedents.length;
    for (const p of fresh) life.push(p.expiredDay - (adoptedDay.get(p.ruleId) ?? p.expiredDay));
    return {
      day: s.day, activeRules: s.active.length, adopted: s.ledger.rulesAdopted, precedents: s.ledger.precedents,
      newPrecedents: fresh.map((p) => p.line),
      avgLifeDays: life.length ? life.reduce((a, b) => a + b, 0) / life.length : null,
      todayRule: todaysRuleText(s),
      remaining: [...s.active].sort((a, b) => b.adoptedDay - a.adoptedDay).map((r) => ({ text: r.text, left: expiresDay(r) - s.day })),
    };
  });
}

export function summaryTable(rows: DayRow[]): string {
  const head = '| 일차 | 시행 룰 수 | 누적 채택 | 누적 만료 판례 | 평균 수명(일) | 오늘의 룰 |\n|---|---|---|---|---|---|';
  const body = rows.map((r) => `| ${r.day} | ${r.activeRules} | ${r.adopted} | ${r.precedents} | ${r.avgLifeDays === null ? '-' : r.avgLifeDays.toFixed(1)} | ${r.todayRule} |`);
  return [head, ...body].join('\n');
}
