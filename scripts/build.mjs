import { build } from 'esbuild';
const r = await build({ entryPoints: ['src/server/index.ts'], bundle: true, platform: 'node', format: 'cjs',
  outfile: 'dist/server/index.cjs', target: 'node22', metafile: true, logLevel: 'warning' });
const out = Object.values(r.metafile.outputs)[0];
console.log('built dist/server/index.cjs bytes=' + out.bytes + ' warnings=' + r.warnings.length);
