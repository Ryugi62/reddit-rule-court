import type { DayRow } from '../application/progress.ts';

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 하루치 정적 카드(390 폭). 오늘의 룰 · 시행 룰 · 오늘 만료된 판례 · 누적 숫자. Devvit 런타임을 모른다. */
export function renderDayCard(r: DayRow): string {
  const rules = r.remaining.map((x) => `<li><span>${esc(x.text)}</span><b>${x.left}일 남음</b></li>`).join('');
  const prec = r.newPrecedents.length
    ? r.newPrecedents.map((l) => `<p class="prec">${esc(l)}</p>`).join('')
    : '<p class="none">오늘 만료된 룰 없음</p>';
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>rule-court ${r.day}일차</title>
<style>
*{box-sizing:border-box}
body{margin:0;width:390px;min-height:760px;padding:24px;display:flex;flex-direction:column;gap:16px;
font-family:-apple-system,"Apple SD Gothic Neo",sans-serif;background:#fff;color:#191f28}
.day{font-size:14px;color:#6b7684;margin:0}
.rule{font-size:26px;line-height:1.4;font-weight:700;margin:0;word-break:keep-all}
h2{font-size:14px;color:#6b7684;margin:0 0 8px;font-weight:600}
ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
li{display:flex;justify-content:space-between;gap:8px;font-size:16px;background:#f2f4f6;border-radius:16px;padding:12px}
li b{color:#1b64da;white-space:nowrap}
.prec{font-size:16px;margin:0;padding:12px;border-radius:16px;background:#fff0f0;color:#c0392b;word-break:keep-all}
.none{font-size:16px;color:#6b7684;margin:0}
.nums{display:flex;gap:8px;margin-top:auto}
.nums div{flex:1;background:#e8f3ff;border-radius:16px;padding:12px;text-align:center}
.nums strong{display:block;font-size:28px;color:#1b64da}
.nums span{font-size:13px;color:#6b7684}
</style></head><body>
<p class="day">${r.day}일차 · 오늘의 룰</p>
<p class="rule">${esc(r.todayRule)}</p>
<section><h2>시행 중인 룰 ${r.activeRules}개</h2><ul>${rules}</ul></section>
<section><h2>오늘 만료된 판례</h2>${prec}</section>
<div class="nums"><div><strong>${r.adopted}</strong><span>채택한 룰</span></div><div><strong>${r.precedents}</strong><span>만료 판례</span></div><div><strong>${r.avgLifeDays === null ? '-' : r.avgLifeDays.toFixed(1)}</strong><span>평균 수명(일)</span></div></div>
</body></html>
`;
}
