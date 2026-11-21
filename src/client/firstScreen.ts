const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 심사자가 데모 글에서 처음 보는 화면: 오늘의 룰 한 줄 + 시작. 탭 대상 ≥44px, 모바일 우선. */
export function renderFirstScreen(ruleText: string): string {
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>rule-court</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:flex;flex-direction:column;justify-content:center;gap:24px;padding:24px;
font-family:-apple-system,"Apple SD Gothic Neo",sans-serif;background:#fff;color:#191f28}
.label{font-size:14px;color:#6b7684;margin:0}
.rule{font-size:28px;line-height:1.4;font-weight:700;margin:0;word-break:keep-all}
button{min-height:56px;width:100%;border:0;border-radius:16px;background:#3182f6;color:#fff;font-size:18px;font-weight:700}
</style></head><body>
<p class="label">오늘의 룰</p>
<p class="rule">${esc(ruleText)}</p>
<button type="button" id="start">시작</button>
</body></html>
`;
}
