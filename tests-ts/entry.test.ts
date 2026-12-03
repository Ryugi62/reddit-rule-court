import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
// @ts-expect-error 타입 선언 없음
import { JSDOM } from 'jsdom';
// @ts-expect-error 순수 mjs 스크립트
import { buildClient } from '../scripts/lib/client-bundle.mjs';
import { docket, judge } from '../src/domain/law.ts';
import { practice } from '../src/client/demo.ts';

const tickOnce = () => new Promise((r) => setTimeout(r, 20));
async function boot(fetchImpl?: unknown): Promise<any> {
  await buildClient('dist/client');
  const html = readFileSync('dist/client/index.html', 'utf8').replace('<script src="play.js"></script>', '');
  const dom = new JSDOM(html, { runScripts: 'outside-only' });
  if (fetchImpl) (dom.window as any).fetch = fetchImpl;
  dom.window.setInterval = (() => 0) as any;
  dom.window.eval(readFileSync('dist/client/play.js', 'utf8'));
  await tickOnce();
  return dom.window.document;
}
const click = (d: any, s: string) => d.querySelector(s).click();
const play = (d: any, day: number, laws: string[]) => { click(d, '#start'); for (const e of docket(day, laws)) click(d, `[data-v=${judge(laws, e).verdict}]`); };

test('진입점 파일이 devvit.json과 같고 번들에 한글이 없다', async () => {
  await buildClient('dist/client');
  const c = JSON.parse(readFileSync('devvit.json', 'utf8'));
  for (const f of [c.post.entrypoints.default.entry, 'play.js']) {
    assert.ok(existsSync(`${c.post.dir}/${f}`));
    const s = readFileSync(`${c.post.dir}/${f}`, 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    // 엔진의 채택 로그용 한글 상수는 화면에 안 나온다 — 화면 글은 아래 조작 시험에서 검사
    if (f !== 'play.js') assert.doesNotMatch(s, /[\uac00-\ud7a3]/);
  }
});
test('연습 법정: 이름·날짜·시작 → 12판정 → 점수 → 법안 작성까지, 화면 한글 0', async () => {
  const d = await boot(); const p = practice(); const laws = p.laws.map((l) => l.text);
  const seen: string[] = []; const see = () => seen.push(d.getElementById('app').textContent);
  see(); assert.match(seen[0], /Day 6.*Practice court.*Rule Court/s); assert.equal(d.querySelectorAll('button').length, 1);
  play(d, p.day, laws); see();
  assert.match(seen[1], /12 of 12/);
  click(d, '#build'); see(); assert.equal(d.querySelector('#file').disabled, true);
  click(d, '[data-val=blue]'); click(d, '[data-val=star]'); see(); assert.match(seen[3], /Ban blue stars/);
  click(d, '#file'); await tickOnce(); see(); assert.match(seen[4], /Practice only, not posted: Ban blue stars/);
  for (const s of seen) assert.doesNotMatch(s, /[\uac00-\ud7a3]/);
});
test('오답: 갈랐던 법을 보여 준다', async () => {
  const d = await boot(); const p = practice(); const laws = p.laws.map((l) => l.text);
  click(d, '#start');
  const right = judge(laws, docket(p.day, laws)[0]).verdict;
  click(d, `[data-v=${right === 'ban' ? 'allow' : 'ban'}]`);
  assert.match(d.querySelector('.note').textContent, /Overturned\./);
});
test('서버 연결: 실제 법으로 놀고 finish·bill이 1번씩 간다', async () => {
  const calls: string[] = [];
  const live = { ...practice(), demo: undefined, day: 9, laws: [{ text: 'Ban stars', author: 'u', daysLeft: 2 }] };
  const d = await boot(async (u: string, o?: any) => { calls.push(u + (o?.body ?? ''));
    return { ok: true, status: 200, json: async () => (u === '/api/today' ? live : u === '/api/finish' ? { streak: 3, plays: 8, courtAccuracy: 71 } : { text: 'Ban odd' }) }; });
  play(d, 9, ['Ban stars']); await tickOnce();
  assert.match(d.getElementById('app').textContent, /3-day streak.*8 judges today.*71%/s);
  click(d, '#build'); click(d, '[data-val=odd]'); click(d, '#file'); await tickOnce();
  assert.match(d.getElementById('app').textContent, /Filed: Ban odd/);
  assert.deepEqual(calls, ['/api/today', '/api/finish{"correct":12}', '/api/bill{"text":"Ban odd"}']);
});
test('서버 오류는 연습 법정으로 속이지 않는다 · 404면 연습 법정', async () => {
  assert.match((await boot(async () => ({ ok: false, status: 500 }))).getElementById('app').textContent, /court is out/);
  assert.match((await boot(async () => ({ ok: false, status: 404 }))).getElementById('app').textContent, /Practice court/);
});
test('지난 날 글은 닫힌 법정, 시작 버튼 없음', async () => {
  const d = await boot(async () => ({ ok: true, status: 200, json: async () => ({ ...practice(), open: false }) }));
  assert.match(d.getElementById('app').textContent, /Court adjourned/); assert.equal(d.querySelector('#start'), null);
});

test('단수: 1명이면 "1 judge today", "laws"도 1이면 단수 (12/03 데모 포스트 실측 「1 judges」)', async () => {
  const live = { ...practice(), demo: undefined, day: 2, laws: [{ text: 'Ban stars', author: 'u', daysLeft: 2 }] };
  const d = await boot(async (u: string) => ({ ok: true, status: 200, json: async () => (u === '/api/today' ? live : { streak: 1, plays: 1, courtAccuracy: 50 }) }));
  play(d, 2, ['Ban stars']); await tickOnce();
  const t = d.getElementById('app').textContent;
  assert.match(t, /1 judge today averages 50%/);
  assert.doesNotMatch(t, /1 judges/);
});
