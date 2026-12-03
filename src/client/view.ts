import type { Today } from '../application/bills.ts';
import type { Game } from '../application/play.ts';
import { billText, COLORS, judge, matches, PARITIES, parseBill, SHAPES, type Bill, type Exhibit } from '../domain/law.ts';

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const INK: Record<string, string> = { red: '#c8321f', blue: '#1f5fae', green: '#2c7a3f', yellow: '#e0a800' };
const PATHS: Record<string, string> = {
  circle: '<circle cx="60" cy="60" r="50"/>', square: '<rect x="14" y="14" width="92" height="92" rx="4"/>',
  triangle: '<path d="M60 10 112 104H8z"/>', star: '<path d="m60 6 15 36 39 3-30 25 9 38-33-20-33 20 9-38L6 45l39-3z"/>',
};

export const CSS = `*{box-sizing:border-box}html{background:#143a30}
body{margin:0;font-family:ui-sans-serif,system-ui,-apple-system,Roboto,"Segoe UI",Arial,sans-serif;color:#fbf3df;background:#143a30;overflow-x:hidden}
#app{max-width:440px;height:100vh;height:100dvh;max-height:760px;min-height:512px;margin:0 auto;padding:12px 16px;display:flex;flex-direction:column;gap:8px}
h1{font-size:32px;line-height:1.1;margin:0;font-weight:800}.kick{font-size:16px;line-height:20px;margin:0;color:#d9c79a}
p{font-size:16px;line-height:24px;margin:0}.big{font-size:40px;line-height:40px;font-weight:800;margin:0}
ol{list-style:none;margin:0;padding:4px 12px;background:#fbf3df;color:#1d1a14;border-radius:4px}
li{display:flex;justify-content:space-between;gap:8px;font-size:16px;line-height:24px}li+li{border-top:1px solid #cdbd92}
li small{font-size:14px;background:inherit;color:inherit;white-space:nowrap}
li.hit{background:#ffd34d;font-weight:700;margin:0 -8px;padding:0 8px}
button{min-height:56px;border:0;border-radius:4px;background:#fbf3df;color:#1d1a14;font:700 18px ui-sans-serif,system-ui,-apple-system,Roboto,Arial,sans-serif;padding:4px 16px;cursor:pointer;transition:transform .08s}
button:active{transform:translateY(2px)}button:focus-visible{outline:3px solid #ffd34d;outline-offset:2px}button[disabled]{opacity:.5}
.go{background:#ffd34d;width:100%}.bar{margin-top:auto;display:flex;gap:8px}.bar button{flex:1}
.ban{background:#b3261a;color:#fff}.allow{background:#fbf3df}
.desk{flex:1;min-height:136px;display:flex;align-items:center;justify-content:center;position:relative}
.tag{width:160px;height:136px;background:#e6c78d;color:#1d1a14;border-radius:24px 24px 4px 4px;padding:24px 8px 4px;position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;animation:drop .16s ease-out}
.tag:before{content:"";position:absolute;top:8px;left:74px;width:12px;height:12px;border-radius:50%;background:#143a30}
.tag svg{width:76px;height:76px;background:#fff;border-radius:4px;padding:4px}
.tag p{font:600 14px/20px ui-monospace,Menlo,Consolas,monospace}svg text{font:800 34px system-ui,Arial,sans-serif;text-anchor:middle}
.stamp{position:absolute;right:0;top:50%;padding:4px 8px;border:3px solid;border-radius:4px;font:800 18px/24px ui-monospace,Menlo,Consolas,monospace;background:#fbf3df;transform:translateY(-50%) rotate(-8deg);animation:thump .18s ease-out}
.stamp.b{background:#fbf3df;color:#a3180c}.stamp.a{background:#fbf3df;color:#1c5a30}
.note{min-height:48px;display:flex;align-items:center;gap:12px}.note .stamp{position:static;flex:none;transform:rotate(-4deg);animation-name:thumpin}.desk .stamp{right:calc(50% - 148px)}.sample{min-height:48px}.mini svg{width:44px;height:44px;background:#fff;border-radius:4px;padding:2px;display:block}.sample .stamp{font-size:14px;line-height:20px}.bad{color:#ffb4a6;font-weight:700}.ok{color:#a8e6b4;font-weight:700}
.sheet{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}.cell{height:40px;border-radius:4px;background:#fbf3df;display:flex;align-items:center;justify-content:center;gap:4px;color:#1d1a14;font:800 16px system-ui,sans-serif}
.cell svg{width:20px;height:20px}.cell.miss{background:#f3b8ab}.cell.none{background:#2c5548}
.picks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.picks button{font-size:14px;padding:4px;min-height:48px}
.picks button[aria-pressed=true]{background:#ffd34d;box-shadow:inset 0 0 0 3px #1d1a14}
.pips{display:flex;gap:4px}.pip{flex:1;height:8px;border-radius:2px;background:#2c5548}.pip.ok{background:#a8e6b4}.pip.no{background:#f3b8ab}.pip.now{background:#fbf3df}
.timer{height:6px;border-radius:3px;background:#2c5548;overflow:hidden}.timer i{display:block;height:100%;width:100%;background:#ffd34d;transition:width .25s linear}
.verdict{display:flex;align-items:center;justify-content:space-between;gap:8px}.rank{flex:none;padding:4px 8px;border:3px solid;border-radius:4px;font:800 18px/24px ui-monospace,Menlo,Consolas,monospace;background:#fbf3df;color:#a3180c;transform:rotate(-6deg);animation:thumpin .28s ease-out}.rank.top{color:#1c5a30}
@keyframes drop{from{transform:translateY(-24px) rotate(-4deg);opacity:0}}
@keyframes thump{from{transform:translateY(-50%) rotate(-8deg) scale(1.3);opacity:0}}@keyframes thumpin{from{transform:rotate(-4deg) scale(1.2);opacity:0}}
@media (max-width:360px){h1{font-size:28px}.big{font-size:32px;line-height:32px}.cell{height:36px}#app{padding:8px 12px;gap:6px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

const name = (e: Exhibit): string => `${e.color} ${e.shape} ${e.number}`;
/** days: true = 남은 날·집 법 · 'house' = 집 법 표시만(판 화면) · false = 표시 없음. */
const lawList = (t: Today, hit: string | null = null, days: boolean | 'house' = true): string => `<ol>${t.laws.map((l) => {
  const tag = days === true ? (l.house ? 'house law' : `${l.daysLeft} day${l.daysLeft === 1 ? '' : 's'} left`) : days === 'house' && l.house ? 'house' : '';
  return `<li${l.text === hit ? ' class="hit"' : ''}><span>${esc(l.text)}</span>${tag ? `<small>${tag}</small>` : ''}</li>`;
}).join('')}</ol>`;

const figure = (e: Exhibit, number: boolean): string => `<svg viewBox="0 0 120 120" fill="${INK[e.color]}" stroke="#1d1a14" stroke-width="3" role="img" aria-label="${name(e)}">${PATHS[e.shape]}`
  + (number ? `<text x="60" y="${e.shape === 'triangle' ? 92 : 72}" stroke="none" fill="${e.color === 'yellow' ? '#1d1a14' : '#fff'}">${e.number}</text>` : '') + '</svg>';

export const exhibit = (e: Exhibit, stamp = ''): string => `<div class="desk"><div class="tag">${figure(e, true)}<p>${name(e)}</p></div>${stamp}</div>`;
/** 가른 법보다 오래된 법 중 같은 증거물에 맞고 판결이 반대인 첫 법 → 「 beats older "…"」(새 법 우선이 보이게). */
const beats = (t: Today, law: string, e: Exhibit): string => {
  const texts = t.laws.map((l) => l.text), b = parseBill(law);
  const old = b && texts.slice(texts.indexOf(law) + 1).find((x) => { const o = parseBill(x); return !!o && o.verdict !== b.verdict && matches(o, e); });
  return old ? ` beats older "${esc(old)}"` : '';
};
const stampOf = (v: Bill['verdict']): string => `<span class="stamp ${v === 'ban' ? 'b' : 'a'}">${v === 'ban' ? 'BANNED' : 'ALLOWED'}</span>`;

/** 맨 위 법이 실제로 가르는 증거물 1개(첫 화면 예시). */
export function sample(laws: string[]): Exhibit | null {
  for (const color of COLORS) for (const shape of SHAPES) for (let number = 1; number <= 9; number++) {
    const e = { color, shape, number };
    if (judge(laws, e).law === laws[0]) return e;
  }
  return null;
}
const sheet = (g: Game): string => `<div class="sheet">${g.exhibits.map((e, i) => {
  const h = g.history[i];
  return `<div class="cell ${h ? (h.ok ? 'hit' : 'miss') : 'none'}" aria-label="${name(e)}: ${h ? (h.ok ? 'right' : 'wrong') : 'not ruled'}">${h ? figure(e, false) + (h.ok ? '\u2713' : '\u2717') : ''}</div>`;
}).join('')}</div>`;

/** 점수에 맞는 법관 직함(종료 화면 도장). */
export const rank = (correct: number): string => (correct >= 12 ? 'Chief Justice' : correct >= 10 ? 'Senior Judge' : correct >= 7 ? 'Judge' : 'Clerk');
const pips = (g: Game): string => `<div class="pips" aria-hidden="true">${g.exhibits.map((_, i) => {
  const h = g.history[i];
  return `<i class="pip${h ? (h.ok ? ' ok' : ' no') : i === g.index ? ' now' : ''}"></i>`;
}).join('')}</div>`;

/** 첫 오답 1개의 이유: 가른 법과 정답(오답이면 정답 = 내 판정의 반대). */
const firstMiss = (g: Game): string => {
  const m = g.history.find((h) => !h.ok);
  if (!m) return '';
  const right = m.verdict === 'ban' ? 'allow' : 'ban';
  return ` First miss: ${name(m.exhibit)}. ${m.law ? `"${esc(m.law)}" ${right === 'ban' ? 'bans' : 'allows'} it.` : 'No law covers it, so allow.'}`;
};
const floorOf = (t: Today): string => `<ol>${t.floor.map((f) => `<li><span>${esc(f.text)}</span><small>${f.score} ${f.score === 1 ? 'point' : 'points'}</small></li>`).join('')}</ol>`;
const tally = (t: Today): string => (t.adopted || t.retired ? ` ${t.adopted} ${t.adopted === 1 ? 'law' : 'laws'} passed, ${t.retired} retired.` : '');

/** 방금 낸 법안을 새로고침 없이 상위 법안 목록에 반영한다(새 댓글은 1점, 상위 3개만). */
export const withFiled = (t: Today, text: string): Today => (t.floor.some((f) => f.text === text) ? t
  : { ...t, floor: [...t.floor, { text, score: 1 }].sort((a, b) => b.score - a.score).slice(0, 3) });

export interface Draft { verdict: Bill['verdict']; parity?: Bill['parity']; color?: Bill['color']; shape?: Bill['shape'] }
export interface Extra { draft: Draft; filed: string; error: string; building: boolean; streak: number; courtAccuracy: number; plays: number; replay?: boolean; shared?: boolean }

export function draftText(d: Draft): string | null { return d.parity || d.color || d.shape ? billText(d as Bill) : null; }

/** 첫 증거물 화면에서만 보이는 규칙 한 줄(첫 화면 대신 손으로 배운다, 단위 31). */
const hint = (t: Today): string => `Ban or Allow it. The newer law wins: it sits higher. If no law covers it, allow.${t.laws.some((l) => /\b(even|odd)\b/i.test(l.text)) ? ' Even/odd means its number.' : ''}`;

export function render(t: Today, g: Game, x: Extra): string {
  if (!t.open) return `<p class="kick">Day ${t.postDay ?? t.day} docket</p><h1>Court adjourned</h1><p>This docket is closed. Open today's post to rule on Day ${t.day}.</p>
<p class="kick">Laws that day</p>${lawList(t, null, false)}${t.floor.length ? `<p class="kick">Leading bills, by upvotes</p>${floorOf(t)}` : ''}${tally(t) ? `<p>${tally(t)}</p>` : ''}${t.todayPostId ? `<div class="bar"><button class="go" id="today">Go to today's court</button></div>` : ''}`;
  if (g.phase === 'ready') {
    const e = sample(t.laws.map((l) => l.text));
    return `<p class="kick">Day ${t.day}${t.demo ? ' · Practice court, sample laws' : ''}</p><h1>Rule Court</h1>
<p>Rule on 12 exhibits in 60 seconds. If two laws clash, the newer one wins: it sits higher on the list.</p>${lawList(t, t.laws[0].text)}
${e ? `<p class="note sample"><span class="mini">${figure(e, true)}</span><span>Sample exhibit: ${name(e)}</span>${stampOf(judge([t.laws[0].text], e).verdict)}</p>` : ''}
<p>${t.laws.some((l) => /\b(even|odd)\b/i.test(l.text)) ? 'Even/odd means the exhibit\'s number. ' : ''}Then write tomorrow's law, like "Ban even red circles".</p>
<div class="bar"><button class="go" id="start">Take the bench</button></div>`;
  }
  if (g.phase === 'play') {
    const prev = g.history.at(-1);
    const n = !prev || g.last === null ? '' : g.last === 'right' ? `<span class="ok">Upheld.</span> ${name(prev.exhibit)}: ${prev.law ? `"${esc(prev.law)}"${beats(t, prev.law, prev.exhibit)}` : 'no law covers it.'}`
      : `<span class="bad">Overturned.</span> ${g.last.law ? `"${esc(g.last.law)}": ${g.last.right} the ${name(g.last.exhibit)}.` : `No law covers the ${name(g.last.exhibit)}: allow.`}`;
    return `<p class="kick">Exhibit ${g.index + 1} of ${g.exhibits.length} · <span id="clock"></span></p><div class="timer"><i id="fuse"></i></div>${pips(g)}${lawList(t, prev?.law ?? null, 'house')}
${exhibit(g.exhibits[g.index])}
<p class="note" aria-live="polite">${prev ? `<span class="mini">${figure(prev.exhibit, true)}</span>${stampOf(prev.verdict)}` : ''}<span>${prev ? n : hint(t)}</span></p><div class="bar"><button class="ban" data-v="ban">Ban</button><button class="allow" data-v="allow">Allow</button></div>`;
  }
  if (x.building) {
    const row = (k: string, vals: readonly string[], cur?: string): string =>
      `<div class="picks">${vals.map((v) => `<button data-k="${k}" data-val="${v}" aria-pressed="${cur === v}">${v}</button>`).join('')}</div>`;
    const txt = draftText(x.draft);
    return `<p class="kick">Write tomorrow's law</p><h1>${txt ? esc(txt) : 'Pick a target'}</h1>
${row('verdict', ['ban', 'allow'], x.draft.verdict)}${row('parity', PARITIES, x.draft.parity)}${row('color', COLORS, x.draft.color)}${row('shape', SHAPES, x.draft.shape)}
${x.error ? `<p class="bad">${esc(x.error)}</p>` : ''}${x.error ? '' : '<p>Posted by the Rule Court app as a comment on today\'s post. The top bill is law tomorrow.</p>'}
<div class="bar"><button id="back">Back</button><button class="go" id="file" ${txt ? '' : 'disabled'}>File this bill</button></div>`;
  }
  const floorList = t.floor.length ? floorOf(t) : '<p>No bills yet. Yours would lead.</p>';
  const expiring = t.laws.filter((l) => !l.house && l.daysLeft === 1).map((l) => `"${esc(l.text)}"`).join(', ');
  return `<p class="kick">Day ${t.day} ruling${x.streak ? ` · ${x.streak}-day streak` : ''}</p><div class="verdict"><p class="big">${g.correct} of ${g.exhibits.length}</p><span class="rank${g.correct >= 10 ? ' top' : ''}">${rank(g.correct)}</span></div>${sheet(g)}
<p>\u2713 right, \u2717 wrong. ${(g.elapsedMs / 1000).toFixed(1)} seconds.${firstMiss(g)}${x.replay ? ' Replay, not counted: only your first ruling today counts.' : ''}${x.plays ? ` ${x.plays} ${x.plays === 1 ? 'judge today averages' : 'judges today average'} ${x.courtAccuracy}%.` : ''}${tally(t)}${expiring ? ` Expires tonight: ${expiring}.` : ''}</p>
${x.error ? `<p class="bad">${esc(x.error)}</p>` : ''}<p class="kick">Leading bills for tomorrow, by upvotes</p>${floorList}
${x.filed ? `<p class="ok">${t.demo ? 'Practice only, not posted' : 'Filed'}: ${esc(x.filed)}</p>` : ''}
${!t.demo && x.shared ? '<p class="ok">Posted to the comments by the Rule Court app.</p>' : ''}
<div class="bar">${!t.demo && !x.shared ? '<button id="share">Post my grid</button>' : ''}<button class="go" id="build">${x.filed ? 'Write another bill' : 'Write a bill'}</button></div>`;
}
