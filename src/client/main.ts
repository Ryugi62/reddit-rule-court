import type { Today } from '../application/bills.ts';
import { LIMIT_MS, newGame, rule, start, tick, type Game } from '../application/play.ts';
import type { Verdict } from '../domain/law.ts';
import { practice } from './demo.ts';
import { draftText, render, withFiled, type Extra } from './view.ts';

const root = document.getElementById('app')!;
let t: Today = practice();
let g: Game = newGame(t.day, t.laws.map((l) => l.text));
const x: Extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };
let sent = false;

async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? 'The court is busy. Try again.');
  return j as T;
}

/** Devvit 클라이언트는 버튼을 눌렀을 때만 불러온다(연습 법정·정적 서버에서 부팅을 깨지 않게). */
async function goToPost(id: string): Promise<void> {
  try { (await import('./devvitNav.ts')).toPost(id); }
  catch { x.error = 'Open today\'s post from the subreddit.'; paint(); }
}

async function send(): Promise<void> {
  if (sent || t.demo) return;
  sent = true;
  try { Object.assign(x, await post<object>('/api/finish', { correct: g.correct })); }
  catch (e) { x.error = `Score not saved: ${(e as Error).message}`; }
  paint();
}

function clock(): void {
  const el = document.getElementById('clock');
  const left = Math.max(0, LIMIT_MS - (Date.now() - g.startedAt));
  if (el) el.textContent = `${Math.ceil(left / 1000)} s`;
  const fuse = document.getElementById('fuse');
  if (fuse) fuse.style.width = `${(100 * left) / LIMIT_MS}%`;
}

function paint(): void {
  root.innerHTML = render(t, g, x);
  clock();
  const on = (sel: string, fn: (el: HTMLElement) => void): void =>
    root.querySelectorAll<HTMLElement>(sel).forEach((el) => el.addEventListener('click', () => fn(el)));
  on('#start', () => { g = start(g, Date.now()); paint(); });
  on('[data-v]', (el) => { g = rule(g, el.dataset.v as Verdict, Date.now()); paint(); if (g.phase === 'done') void send(); });
  on('#today', () => { if (t.todayPostId) void goToPost(t.todayPostId); });
  on('#share', async (el) => {
    (el as HTMLButtonElement).disabled = true;
    try { await post('/api/share', { correct: g.correct, elapsedMs: g.elapsedMs, marks: g.history.map((h) => h.ok) }); x.shared = true; x.error = ''; }
    catch (e) { x.error = `Not shared: ${(e as Error).message}`; }
    paint();
  });
  on('#back', () => { x.building = false; x.error = ''; paint(); });
  on('#build', () => { x.building = true; x.error = ''; paint(); });
  on('[data-k]', (el) => {
    const d = x.draft as unknown as Record<string, string | undefined>, k = el.dataset.k!, v = el.dataset.val!;
    d[k] = d[k] === v && k !== 'verdict' ? undefined : v;
    paint();
  });
  on('#file', async (el) => {
    const text = draftText(x.draft);
    if (!text) return;
    (el as HTMLButtonElement).disabled = true;
    try {
      x.filed = t.demo ? text : (await post<{ text: string }>('/api/bill', { text })).text; x.building = false; x.error = '';
      if (!t.demo) t = withFiled(t, x.filed);
    }
    catch (e) { x.error = (e as Error).message; }
    paint();
  });
}

setInterval(() => {
  if (g.phase !== 'play') return;
  g = tick(g, Date.now());
  if ((g.phase as string) === 'done') { paint(); void send(); } else clock();
}, 250);

/** 로컬 파일·정적 서버처럼 API가 아예 없을 때만 연습 법정. 서버가 오류를 내면 오류를 보인다. */
async function boot(): Promise<void> {
  if (typeof fetch === 'function') {
    try {
      const r = await fetch('/api/today');
      if (r.status !== 404) {
        if (!r.ok) throw new Error('down');
        t = (await r.json()) as Today;
        g = newGame(t.day, t.laws.map((l) => l.text));
      }
    } catch {
      root.innerHTML = '<h1>The court is out</h1><p>Today\'s laws did not load. Close the post and open it again.</p>';
      return;
    }
  }
  paint();
}
void boot();
