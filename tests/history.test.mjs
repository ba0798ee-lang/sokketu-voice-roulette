// 履歴のテスト（実行: npm test）
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addHistory, MAX_HISTORY } from '../src/lib/history.ts';

test('新しいものが先頭に来る', () => {
  const h = addHistory(addHistory([], ['寿司', 'カレー'], '1'), ['そば', 'うどん'], '2');
  assert.deepEqual(h.map((e) => e.options[0]), ['そば', '寿司']);
});

test('同じ組み合わせ（順番違いも）は1つにまとめて先頭へ', () => {
  let h = addHistory([], ['寿司', 'カレー'], '1');
  h = addHistory(h, ['そば', 'うどん'], '2');
  h = addHistory(h, ['カレー', '寿司'], '3');
  assert.equal(h.length, 2);
  assert.deepEqual(h[0], { options: ['カレー', '寿司'], spunAt: '3' });
});

test('上限を超えたら古いものから消える', () => {
  let h = [];
  for (let i = 0; i < MAX_HISTORY + 5; i++) h = addHistory(h, [`a${i}`, `b${i}`], String(i));
  assert.equal(h.length, MAX_HISTORY);
  assert.equal(h[0].options[0], `a${MAX_HISTORY + 4}`);
});
