import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
// @ts-expect-error 타입 선언 없음
import { JSDOM } from 'jsdom';
// @ts-expect-error 순수 mjs 스크립트
import { buildClient } from '../scripts/lib/client-bundle.mjs';
import { newRound, startRound, showCandidates, castVote } from '../src/application/round.ts';
import { initialState, type Comment } from '../src/domain/rules.ts';
import { renderBody } from '../src/client/roundView.ts';
import { DEMO_CONFIG, stripSyntheticTag } from '../src/client/demoConfig.ts';

const c = (id: string, body: string, score: number, seq = 0): Comment => ({ id, author: 'u', body, score, seq, removed: false });
const TAG = /\(\d+-\d+\)/;

test('합성 꼬리표 제거: 끝의 (일차-번호)만 떼고 본문은 그대로', () => {
  assert.equal(stripSyntheticTag('이모지 없이 답한다 (11-1)'), '이모지 없이 답한다');
  assert.equal(stripSyntheticTag('그냥 (괄호) 문장'), '그냥 (괄호) 문장');
});

test('진입점: devvit.json이 가리키는 파일이 같은 빌드에서 나오고 index.html이 play.js를 부른다', async () => {
  await buildClient('dist/client');
  const cfg = JSON.parse(readFileSync('devvit.json', 'utf8'));
  const dir = cfg.post.dir, entry = cfg.post.entrypoints.default.entry;
  assert.ok(existsSync(`${dir}/${entry}`));
  assert.ok(existsSync(`${dir}/play.js`));
  const html = readFileSync(`${dir}/${entry}`, 'utf8');
  assert.match(html, /<script src="play\.js"><\/script>/);
  assert.match(html, /width=device-width/);
});

test('진입 번들을 부팅해 시작→후보→투표까지 클릭하면 결과, 화면 꼬리표 0', async () => {
  await buildClient('dist/client');
  const html = readFileSync('dist/client/index.html', 'utf8').replace('<script src="play.js"></script>', '');
  const dom = new JSDOM(html, { runScripts: 'outside-only' });
  dom.window.eval(readFileSync('dist/client/play.js', 'utf8'));
  const doc = dom.window.document;
  const text = (): string => doc.getElementById('app')!.textContent!;
  assert.ok(doc.querySelector('#start'));
  const seen = [text()];
  (doc.querySelector('#start') as HTMLElement).click(); seen.push(text());
  (doc.querySelector('#next') as HTMLElement).click(); seen.push(text());
  const votes = doc.querySelectorAll('[data-vote]');
  assert.equal(votes.length, 3);
  (votes[1] as HTMLElement).click(); seen.push(text());
  assert.ok(doc.querySelector('.prec'));
  assert.match(doc.querySelector('.prec')!.textContent!, /일 시행, \d+일차 만료|오늘 만료된 룰 없음/);
  for (const s of seen) assert.ok(!TAG.test(s), '꼬리표: ' + s);
});

test('voteBonus는 설정 한 곳: Round가 들고 있고 문구·결과가 그 값을 따른다', () => {
  assert.equal(DEMO_CONFIG.voteBonus, 5);
  const cs = [c('a', '하나', 10, 0), c('b', '둘', 8, 1), c('c', '셋', 7, 2)];
  const r0 = showCandidates(startRound(newRound(initialState(), cs, 1), 0));
  assert.match(renderBody(r0), /\+1점/);
  assert.doesNotMatch(renderBody(r0), /\+5점/);
  assert.equal(castVote(r0, 'c', 1).outcome!.myPickWon, false); // 7+1=8 < 10
  const big = showCandidates(startRound(newRound(initialState(), cs, 9), 0));
  assert.equal(castVote(big, 'c', 1).outcome!.myPickWon, true); // 7+9=16
});

test('꼬리표를 뗀 같은 문장은 후보에서 높은 점수 1개', () => {
  const cs = ['실수하면 처음부터', '실수하면 처음부터', '다른 문장'].map((b, i) => c('x' + i, stripSyntheticTag(b + ` (3-${i})`), 10 - i, i));
  const r = showCandidates(startRound(newRound(initialState(), cs), 0));
  assert.deepEqual(r.candidates.map((x) => x.body), ['실수하면 처음부터', '다른 문장']);
});

async function boot(): Promise<Document> {
  await buildClient('dist/client');
  const html = readFileSync('dist/client/index.html', 'utf8').replace('<script src="play.js"></script>', '');
  const dom = new JSDOM(html, { runScripts: 'outside-only' });
  dom.window.eval(readFileSync('dist/client/play.js', 'utf8'));
  return dom.window.document;
}

test('데모 일차 9: 2위에 투표하면 1위를 뒤집고 판례 1줄(꼬리표 없는 데이터로)', async () => {
  const doc = await boot();
  (doc.querySelector('#start') as HTMLElement).click();
  (doc.querySelector('#next') as HTMLElement).click();
  (doc.querySelectorAll('[data-vote]')[1] as HTMLElement).click();
  const t = doc.getElementById('app')!.textContent!;
  assert.match(t, /내 표가 룰이 됐습니다/);
  assert.match(doc.querySelector('.prec')!.textContent!, /「.+」 \d+일 시행, \d+일차 만료/);
  assert.ok(!TAG.test(t));
});

test('첫 화면(ready): 오늘의 룰 한 줄 + 시작 버튼 하나', async () => {
  const doc = await boot();
  assert.equal(doc.querySelectorAll('.rule').length, 1);
  assert.equal(doc.querySelector('#start')!.textContent, '시작');
  assert.equal(doc.querySelectorAll('button').length, 1);
});

test('고정 「+5」 문구가 코드에 남지 않았다(설정 한 곳)', () => {
  for (const f of ['src/client/roundView.ts', 'src/client/roundMain.ts', 'src/application/round.ts'])
    assert.doesNotMatch(readFileSync(f, 'utf8'), /\+\s?5점/, f);
});
