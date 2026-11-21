// 클라이언트 번들: <outDir>/{index.html,play.js}. devvit.json post.dir(dist/client)과 로컬 시연(docs/play)이 같은 코드를 쓴다.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

export async function buildClient(outDir) {
  const fx = JSON.parse(readFileSync('tests-ts/fixtures/sim18.json', 'utf8'));
  mkdirSync(outDir, { recursive: true });
  await build({ entryPoints: ['src/client/roundMain.ts'], bundle: true, format: 'iife', platform: 'browser', outfile: `${outDir}/play.js`,
    target: 'es2022', logLevel: 'error', banner: { js: `var RC_DATA=${JSON.stringify({ comments: fx.comments, lifespan: fx.lifespan })};` } });
  await build({ entryPoints: ['src/client/roundView.ts'], bundle: true, format: 'esm', platform: 'node', outfile: 'dist/tmp/roundView.mjs', logLevel: 'error' });
  const { ROUND_CSS } = await import('../../dist/tmp/roundView.mjs?t=' + Date.now());
  writeFileSync(`${outDir}/index.html`, `<!doctype html>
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
  return outDir;
}
