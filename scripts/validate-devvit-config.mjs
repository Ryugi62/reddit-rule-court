// devvit.json을 @devvit/shared-types의 공식 JSON 스키마로 검증하고, 참조 경로(server.entry·post.dir·entry)가 실제로 있는지 본다. 로그인 불필요.
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Validator } = require('jsonschema');
export function validateDevvitConfig(cfg, schema, exists = existsSync) {
  const errors = new Validator().validate(cfg, schema).errors.map((e) => `${e.property} ${e.message}`);
  // CLI(@devvit/build-pack ESBuildPack.js:171)는 path.join(server.dir, server.entry) — dir 기본 dist/server
  const serverEntry = cfg.server?.entry ? `${(cfg.server.dir ?? 'dist/server').replace(/\/$/, '')}/${cfg.server.entry}` : null;
  if (serverEntry && !exists(serverEntry)) errors.push(`server.entry 없음: ${serverEntry}`);
  const dir = cfg.post?.dir;
  if (dir) for (const [n, e] of Object.entries(cfg.post.entrypoints ?? {})) {
    if (!/^\/?api\//.test(e.entry) && !exists(`${dir}/${e.entry.split('?')[0]}`)) errors.push(`post.entrypoints.${n}.entry 없음: ${dir}/${e.entry}`);
  }
  return errors;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const schema = JSON.parse(readFileSync('node_modules/@devvit/shared-types/schemas/config-file.v1.json', 'utf8'));
  const errs = validateDevvitConfig(JSON.parse(readFileSync('devvit.json', 'utf8')), schema);
  console.log(errs.length ? 'devvit.json 오류 ' + errs.length + '건\n' + errs.join('\n') : 'devvit.json 스키마 통과(오류 0)');
  process.exit(errs.length ? 1 : 0);
}
