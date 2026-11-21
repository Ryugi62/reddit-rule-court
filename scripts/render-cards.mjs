// 18일 모의(fixtures/sim18.json, 새 규칙 0)를 카드 18장 HTML + 요약표(docs/cards/summary.md)로 쓴다. 로그인·네트워크 없음.
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
await build({ entryPoints: ['scripts/cards-entry.ts'], bundle: true, format: 'esm', platform: 'node', outfile: 'dist/tmp/cards.mjs', logLevel: 'error' });
const { makeCards } = await import('../dist/tmp/cards.mjs');
const fx = JSON.parse(readFileSync('tests-ts/fixtures/sim18.json', 'utf8'));
const { cards, summary } = await makeCards(fx);
mkdirSync('docs/cards', { recursive: true });
cards.forEach((h, i) => writeFileSync(`docs/cards/day-${String(i + 1).padStart(2, '0')}.html`, h));
writeFileSync('docs/cards/summary.md', summary + '\n');
console.log(`wrote ${cards.length} cards + docs/cards/summary.md`);
