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
  assert.deepEqual(h[0].options, ['カレー', '寿司']);
  assert.equal(h[0].spunAt, '3');
});

test('上限を超えたら古いものから消える', () => {
  let h = [];
  for (let i = 0; i < MAX_HISTORY + 5; i++) h = addHistory(h, [`a${i}`, `b${i}`], String(i));
  assert.equal(h.length, MAX_HISTORY);
  assert.equal(h[0].options[0], `a${MAX_HISTORY + 4}`);
});

import { decidedFirst, setDecided } from '../src/lib/history.ts';

test('決まった候補を残し、もう一度回しても消えない', () => {
  let h = addHistory([], ['寿司', 'カレー', 'そば'], '1');
  h = setDecided(h, ['カレー', '寿司', 'そば'], 'カレー');
  h = addHistory(h, ['寿司', 'カレー', 'そば'], '2');
  assert.equal(h[0].decided, 'カレー');
});

test('決まった候補を先頭に並べる', () => {
  assert.deepEqual(decidedFirst(['寿司', 'カレー', 'そば'], 'そば'), ['そば', '寿司', 'カレー']);
  assert.deepEqual(decidedFirst(['寿司', 'カレー'], undefined), ['寿司', 'カレー']);
});
