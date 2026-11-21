import type { Round } from '../application/round.ts';

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const ROUND_CSS = `*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:flex;flex-direction:column;justify-content:center;gap:16px;padding:24px;
font-family:-apple-system,"Apple SD Gothic Neo",sans-serif;background:#fff;color:#191f28;overflow-x:hidden}
.label{font-size:14px;color:#6b7684;margin:0}
.rule{font-size:28px;line-height:1.4;font-weight:700;margin:0;word-break:keep-all}
.hint{font-size:16px;line-height:1.5;color:#4e5968;margin:0}
button{min-height:56px;width:100%;border:0;border-radius:16px;background:#1b64da;color:#fff;font-size:18px;font-weight:700;padding:8px 16px;text-align:left}
button.go{text-align:center}
button.cand{background:#f2f4f6;color:#191f28;font-size:18px;display:flex;justify-content:space-between;align-items:center;gap:8px}
button.cand small{font-size:13px;color:#6b7684;font-weight:400;white-space:nowrap}
.prec{font-size:16px;line-height:1.5;color:#b42318;margin:0;padding:16px;border-radius:16px;background:#fff1f0}
.time{font-size:13px;color:#6b7684;margin:0}`;

const page = (body: string): string => `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>rule-court 한 판</title>
<style>
${ROUND_CSS}
</style></head><body>
${body}
</body></html>
`;

/** 단계별 본문. 한 화면 한 질문. */
export function renderBody(r: Round): string {
  if (r.phase === 'ready') {
    return `<p class="label">오늘의 룰</p>
<p class="rule">${esc(r.todaysRule)}</p>
<p class="hint">60초 한 판. 댓글 3개 중 내일의 룰을 하나 고르세요.</p>
<button type="button" class="go" id="start">시작</button>`;
  }
  if (r.phase === 'rule') {
    return `<p class="label">오늘 이 룰로 한 판 합니다</p>
<p class="rule">${esc(r.todaysRule)}</p>
<button type="button" class="go" id="next">댓글 후보 보기</button>`;
  }
  if (r.phase === 'vote') {
    const items = r.candidates.map((c) =>
      `<button type="button" class="cand" data-vote="${esc(c.id)}"><span>${esc(c.body)}</span><small>${c.score}점</small></button>`).join('\n');
    return `<p class="label">내일의 룰로 올릴 댓글 하나에 표를 주세요 (내 표 +${r.voteBonus}점)</p>
${items}`;
  }
  const o = r.outcome!;
  const secs = (o.elapsedMs / 1000).toFixed(1);
  const verdict = o.nextRule === null ? '적격 댓글이 없어 새 룰이 없습니다' : o.myPickWon ? '내 표가 룰이 됐습니다' : '내 표로는 못 뒤집었습니다';
  return `<p class="label">내일의 룰 · ${esc(verdict)}</p>
<p class="rule">${esc(o.nextRule ?? r.todaysRule)}</p>
<p class="prec">${esc(o.precedentLine)}</p>
<p class="time">한 판 ${secs}초 · ${o.within60s ? '60초 안' : '60초 초과'}</p>`;
}

export function renderRound(r: Round): string { return page(renderBody(r)); }
