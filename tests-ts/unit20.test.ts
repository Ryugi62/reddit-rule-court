// 단위 20 (모의 r4 지적 2·3·4·5): 첫 화면·종료 카드 문장 · 집 법은 빈 자리만 · File this bill · 법정 테마 캡처가 맨 앞.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as R from '../src/domain/rules.ts';
import { lawsInForce } from '../src/application/bills.ts';
import { render } from '../src/client/view.ts';

const form = readFileSync(new URL('../docs/entry/devpost-form.md', import.meta.url), 'utf8');
const story = form.split('## Fields filled at submission')[0];
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const POOL = ['Ban blue', 'Allow even stars', 'Ban green', 'Allow yellow', 'Ban odd triangles'];

function week(k: number): { house: number; total: number; below: number } {
  let house = 0, total = 0, below = 0;
  for (let day = 1; day <= 7; day++) {
    const active = POOL.slice(0, k).map((text, i) => ({ id: `r${i}`, text, adoptedDay: day, lifespanDays: 5, author: '', score: 1 }));
    const laws = lawsInForce({ ...R.initialState(), day, active });
    house += laws.filter((l) => l.house).length; total += laws.length;
    const first = laws.findIndex((l) => l.house);
    if (first >= 0 && laws.slice(first).some((l) => !l.house)) below++;
  }
  return { house, total, below };
}

test('unit20 집 법: 커뮤니티 법 1·3·4개인 한 주의 집 법 비율이 폼·README 숫자와 같고, 집 법 아래 커뮤니티 법이 오는 날 0', () => {
  for (const k of [0, 1, 2, 3, 4, 5]) assert.equal(week(k).below, 0, `k=${k}`);
  assert.equal(week(4).house, 0);
  assert.equal(week(5).house, 0);
  const one = week(1), three = week(3);
  const s1 = `with one community law in force, house laws are ${one.house} of the ${one.total} law-days`;
  const s3 = `with three, ${three.house} of ${three.total}`;
  for (const doc of [story, readme]) {
    assert.ok(doc.includes(s1), s1);
    assert.ok(doc.includes(s3), s3);
    assert.ok(doc.includes('with four or more, none'));
  }
});

test('unit20 폼: 첫 화면·종료 화면 문장이 실제 화면의 버튼 이름과 같다', () => {
  const today = { day: 3, open: true, demo: false, laws: [{ text: 'Ban red', daysLeft: 4, house: false }], floor: [], adopted: 1, retired: 0 } as never;
  const extra = { draft: { verdict: 'ban' }, filed: '', error: '', building: false, streak: 0, courtAccuracy: 0, plays: 0 };
  const ready = render(today, { phase: 'ready' } as never, extra as never);
  assert.match(ready, /Take the bench/);
  assert.match(ready, /BANNED|ALLOWED/);
  assert.ok(story.includes('a single button: Take the bench'));
  const building = render(today, { phase: 'done' } as never, { ...extra, building: true } as never);
  assert.match(building, /File this bill/);
  assert.ok(story.includes("File this bill posts it as a comment on today's post"));
  assert.ok(story.includes('two buttons: Post my grid and Write a bill'));
  assert.ok(story.includes('BANNED') && story.includes('ALLOWED'));
});

test('unit20 테마: README 첫 그림이 첫 화면 캡처이고, 폼 갤러리 파일 4개가 전부 실재한다', () => {
  const firstImg = readme.match(/<img src="([^"]+)"/);
  assert.equal(firstImg?.[1], 'docs/entry/inline512-start.png');
  assert.ok(readme.indexOf('<img') < readme.indexOf('## What is new here'));
  const gallery = form.split('## Image gallery')[1].split('\n## ')[0];
  const files = [...gallery.matchAll(/`([\w-]+\.png)`/g)].map((m) => m[1]);
  assert.equal(files.length, 4);
  for (const f of files) assert.ok(existsSync(new URL(`../docs/entry/${f}`, import.meta.url)), f);
});
