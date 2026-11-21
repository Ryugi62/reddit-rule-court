// 한 판 로컬 시연본: docs/play/{index.html,play.js}. 진입 번들(dist/client)과 같은 빌드 함수. 네트워크·계정 없음.
import { buildClient } from './lib/client-bundle.mjs';
console.log('wrote ' + (await buildClient('docs/play')) + '/index.html + play.js');
