// 클라이언트 번들: <outDir>/{index.html,play.js}. devvit.json post.dir(dist/client).
import { mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

export async function buildClient(outDir) {
  mkdirSync(outDir, { recursive: true });
  await build({ entryPoints: ['src/client/main.ts'], bundle: true, format: 'iife', platform: 'browser', outfile: `${outDir}/play.js`, target: 'es2022', logLevel: 'error', charset: 'utf8' });
  await build({ entryPoints: ['src/client/view.ts'], bundle: true, format: 'esm', platform: 'node', outfile: 'dist/tmp/view.mjs', logLevel: 'error' });
  const { CSS } = await import('../../dist/tmp/view.mjs?t=' + Date.now());
  writeFileSync(`${outDir}/index.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rule Court</title>
<style>
${CSS}
</style></head><body>
<main id="app"></main>
<script src="play.js"></script>
</body></html>
`);
  return outDir;
}
