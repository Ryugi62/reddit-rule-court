// 한 판 로컬 실행본: docs/play/{index.html,play.js}. 데이터는 fixtures/sim18.json, 기본 day는 인자(기본 DEMO_DAY). 네트워크·계정 없음.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
const fx = JSON.parse(readFileSync('tests-ts/fixtures/sim18.json', 'utf8'));
const day = Number(process.argv[2] ?? 11);
mkdirSync('docs/play', { recursive: true });
await build({ entryPoints: ['src/client/roundMain.ts'], bundle: true, format: 'iife', platform: 'browser', outfile: 'docs/play/play.js',
  target: 'es2022', logLevel: 'error', banner: { js: `var RC_DATA=${JSON.stringify({ comments: fx.comments, lifespan: fx.lifespan, day })};` } });
await build({ entryPoints: ['src/client/roundView.ts'], bundle: true, format: 'esm', platform: 'node', outfile: 'dist/tmp/roundView.mjs', logLevel: 'error' });
const { ROUND_CSS } = await import('../dist/tmp/roundView.mjs');
writeFileSync('docs/play/index.html', `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>rule-court 한 판</title>
<style>
${ROUND_CSS}
</style></head><body>
<div id="app" style="display:contents"></div>
<script src="play.js"></script>
</body></html>
`);
console.log('wrote docs/play/index.html + play.js day=' + day);
