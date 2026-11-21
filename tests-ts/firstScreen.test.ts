import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderFirstScreen } from '../src/client/firstScreen.ts';

test('첫 화면: 오늘의 룰 한 줄과 시작 버튼', () => {
  const h = renderFirstScreen('소리 없이 한다');
  assert.ok(h.includes('소리 없이 한다'));
  assert.ok(h.includes('>시작<'));
  const px = Number(/button\{min-height:(\d+)px/.exec(h)![1]);
  assert.ok(px >= 44);
  assert.ok(h.includes('width=device-width'));
});
test('첫 화면: 룰 문장은 HTML 이스케이프', () => {
  const h = renderFirstScreen('<script>x</script> & "q"');
  assert.ok(!h.includes('<script>x'));
  assert.ok(h.includes('&lt;script&gt;'));
});
