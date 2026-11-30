import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// @ts-expect-error 순수 mjs 스크립트
import { validateDevvitConfig } from '../scripts/validate-devvit-config.mjs';

const schema = JSON.parse(readFileSync('node_modules/@devvit/shared-types/schemas/config-file.v1.json', 'utf8'));
const cfg = () => JSON.parse(readFileSync('devvit.json', 'utf8'));
const all = () => true;

test('devvit.json: 공식 스키마 통과 + post.dir·entry는 dist/client/index.html', () => {
  const c = cfg();
  assert.equal(c.post.dir, 'dist/client');
  assert.equal(c.post.entrypoints.default.entry, 'index.html');
  assert.deepEqual(validateDevvitConfig(c, schema, all), []);
});
test('devvit.json: 스키마 위반(알 수 없는 post 키)은 잡는다', () => {
  const c = cfg(); c.post.bogus = 1;
  assert.ok(validateDevvitConfig(c, schema, all).length > 0);
});
test('devvit.json: 트리거 경로가 /internal/로 시작하지 않으면 잡는다', () => {
  const c = cfg(); c.triggers.onCommentSubmit = '/x';
  assert.ok(validateDevvitConfig(c, schema, all).length > 0);
});
test('devvit.json: server.entry는 CLI처럼 server.dir(기본 dist/server) 기준으로 잰다 — 11/30 실측 dist/server/dist/server/index.cjs 사고', () => {
  const seen: string[] = [];
  const spy = (p: string) => { seen.push(p); return p === 'dist/server/index.cjs' || p.startsWith('dist/client/'); };
  assert.deepEqual(validateDevvitConfig(cfg(), schema, spy), []);
  assert.ok(seen.includes('dist/server/index.cjs'));
  assert.ok(validateDevvitConfig({ server: { entry: 'dist/server/index.cjs' } }, schema, spy).some((e: string) => e.includes('dist/server/dist/server/index.cjs')));
});
test('devvit.json: 가리키는 파일이 없으면 잡는다', () => {
  assert.ok(validateDevvitConfig(cfg(), schema, () => false).length >= 2);
});
test('devvit.json: 코드가 runAs USER로 댓글을 쓰면 permissions.reddit.asUser에 SUBMIT_COMMENT — 11/30 실측 「UserActions plugin is not enabled」', () => {
  const api = readFileSync('src/adapters/devvit/api.ts', 'utf8');
  assert.match(api, /submitComment\([^)]*runAs: 'USER'/);
  const r = cfg().permissions.reddit;
  assert.ok(Array.isArray(r.asUser) && r.asUser.includes('SUBMIT_COMMENT'), 'asUser에 SUBMIT_COMMENT 없음');
  assert.deepEqual(validateDevvitConfig(cfg(), schema, all), []);
});
