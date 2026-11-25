import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const imports = (dir: string): string[] =>
  readdirSync(new URL(`../src/${dir}/`, import.meta.url)).filter((f) => f.endsWith('.ts'))
    .flatMap((f) => [...readFileSync(new URL(`../src/${dir}/${f}`, import.meta.url), 'utf8').matchAll(/from '([^']+)'/g)].map((m) => m[1]));

test('TS 도메인은 아무것도 import하지 않는다', () => assert.deepEqual(imports('domain'), []));
test('TS application은 domain만 import한다(adapters·server 금지)', () =>
  assert.deepEqual(imports('application').filter((m) => !/^\.\.?\/(\.\.\/domain\/)?(rules|ports|law)\.ts$|^\.\/ports\.ts$|^\.\.\/domain\/(rules|law)\.ts$/.test(m)), []));
