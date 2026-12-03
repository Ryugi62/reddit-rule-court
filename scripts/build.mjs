import { build } from 'esbuild';
import { buildClient } from './lib/client-bundle.mjs';
const r = await build({ entryPoints: ['src/server/index.ts'], bundle: true, platform: 'node', format: 'cjs',
  outfile: 'dist/server/index.cjs', target: 'node22', metafile: true, logLevel: 'warning' });
const out = Object.values(r.metafile.outputs)[0];
console.log('built dist/server/index.cjs bytes=' + out.bytes + ' warnings=' + r.warnings.length);
await buildClient('dist/client');
await buildClient('docs/play'); // 로그인 없는 연습 법정(GitHub Pages /docs)
console.log('built dist/client/index.html + play.js (devvit.json post 진입점) + docs/play (Pages 연습 법정)');
