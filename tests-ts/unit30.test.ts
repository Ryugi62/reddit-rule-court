import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
// @ts-expect-error 타입 선언 없음
import { JSDOM } from 'jsdom';
// @ts-expect-error 순수 mjs 스크립트
import { buildClient } from '../scripts/lib/client-bundle.mjs';
import { docket, judge } from '../src/domain/law.ts';
import { practice } from '../src/client/demo.ts';

// 조건표 6·31: 심사자가 로그인 없이 여는 연습 법정(docs/play = GitHub Pages)은 지금 빌드와 같고, 입력 → 판정이 돈다.
const PAGES = 'https://ryugi62.github.io/reddit-rule-court/play/index.html';

test('unit30 docs/play는 지금 클라이언트 빌드와 바이트가 같다', async () => {
  const out = mkdtempSync(join(tmpdir(), 'rc-play-'));
  await buildClient(out);
  for (const f of ['index.html', 'play.js']) {
    assert.equal(readFileSync(`docs/play/${f}`, 'utf8'), readFileSync(join(out, f), 'utf8'), `docs/play/${f} 낡음`);
  }
});

test('unit30 서버 없이 docs/play: 시작 → 증거물 탭 → 도장 → 12판정 끝 → 법안 작성·접수', async () => {
  const html = readFileSync('docs/play/index.html', 'utf8').replace('<script src="play.js"></script>', '');
  const dom = new JSDOM(html, { runScripts: 'outside-only' });
  // GitHub Pages에는 /api가 없다 → 404 → 연습 법정(main.ts boot)
  (dom.window as any).fetch = () => Promise.resolve({ status: 404, ok: false, json: async () => ({}) });
  dom.window.setInterval = (() => 0) as any;
  dom.window.eval(readFileSync('docs/play/play.js', 'utf8'));
  await new Promise((r) => setTimeout(r, 20));
  const d = dom.window.document, app = () => d.getElementById('app').textContent as string;
  assert.match(app(), /Practice court/);
  const p = practice(), laws = p.laws.map((l) => l.text);
  d.querySelector('#start').click();
  const ex = docket(p.day, laws);
  d.querySelector(`[data-v=${judge(laws, ex[0]).verdict}]`).click();
  assert.match(app(), /Upheld/);
  for (const e of ex.slice(1)) d.querySelector(`[data-v=${judge(laws, e).verdict}]`).click();
  assert.match(app(), /12 of 12/);
  d.querySelector('#build').click();
  d.querySelector('[data-k=color][data-val=red]')?.click();
  d.querySelector('#file').click();
  await new Promise((r) => setTimeout(r, 20));
  assert.match(app(), /red/i);
});

test('unit30 README·폼 첫 줄에 로그인 없는 연습 법정 주소', () => {
  const readme = readFileSync('README.md', 'utf8').split('\n').slice(0, 8).join('\n');
  assert.ok(readme.includes(PAGES), 'README 첫 8줄');
  const form = readFileSync('docs/entry/devpost-form.md', 'utf8');
  const about = form.split('## About the project')[1].split('\n## ')[0];
  assert.ok(about.includes(PAGES), '폼 About 절');
});
