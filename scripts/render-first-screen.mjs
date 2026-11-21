// 정적 첫 화면 HTML을 dist/client/index.html로 쓰고 390x844 캡처(playwright, 로그인·네트워크 없음).
import { mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
await build({ entryPoints: ['src/client/firstScreen.ts'], bundle: true, format: 'esm', platform: 'node', outfile: 'dist/tmp/firstScreen.mjs', logLevel: 'error' });
const { renderFirstScreen } = await import('../dist/tmp/firstScreen.mjs');
mkdirSync('dist/tmp', { recursive: true });
writeFileSync('dist/tmp/first-screen.html', renderFirstScreen(process.argv[2] ?? '오늘은 제한 시간이 평소보다 짧다'));
console.log('wrote dist/tmp/first-screen.html');
