// ルーレットの計算のテスト（実行: npm test）
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { indexAtPointer, pickIndex, targetRotation } from '../src/lib/spin.ts';

test('止まった位置と決めた結果が必ず一致する', () => {
  for (let count = 2; count <= 10; count++) {
    let current = 0;
    for (let k = 0; k < 200; k++) {
      const target = pickIndex(count);
      const next = targetRotation(current, target, count);
      assert.ok(next > current + 360 * 5 - 1, '5周以上回る');
      assert.equal(indexAtPointer(next, count), target);
      current = next;
    }
  }
});

test('pickIndex は範囲内で、どの候補も選ばれる', () => {
  const hits = new Set();
  for (let i = 0; i < 2000; i++) hits.add(pickIndex(10));
  assert.equal(hits.size, 10);
  assert.equal(pickIndex(3, () => 0.9999999), 2);
});
