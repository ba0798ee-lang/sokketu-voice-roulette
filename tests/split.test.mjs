// 自動分割のテスト（実行: npm test）
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitOptions } from '../src/lib/split.ts';

test('読点で分ける', () => {
  assert.deepEqual(splitOptions('ラーメン、カレー、うどん').options, ['ラーメン', 'カレー', 'うどん']);
});

test('スペース・句点・改行・中黒でも分ける', () => {
  assert.deepEqual(splitOptions('寿司 焼肉　パスタ。そば\nピザ・中華').options, ['寿司', '焼肉', 'パスタ', 'そば', 'ピザ', '中華']);
});

test('「と」「か」では分けない（とんかつ・からあげを壊さない）', () => {
  assert.deepEqual(splitOptions('とんかつ、からあげ').options, ['とんかつ', 'からあげ']);
});

test('区切りがないと noSeparator になる', () => {
  const r = splitOptions('ラーメンカレーうどん');
  assert.equal(r.noSeparator, true);
  assert.deepEqual(r.options, ['ラーメンカレーうどん']);
});

test('重複と空は捨て、すでにある候補の後ろに足す', () => {
  assert.deepEqual(splitOptions('カレー、、そば、カレー', ['カレー']).options, ['カレー', 'そば']);
});

test('10個を超えた分は捨てて数を返す', () => {
  const r = splitOptions('1、2、3、4、5、6、7、8、9、10、11、12');
  assert.equal(r.options.length, 10);
  assert.equal(r.dropped, 2);
});

test('20文字を超える候補は切り詰める', () => {
  assert.equal(splitOptions('あ'.repeat(30)).options[0].length, 20);
});

import { mergeWithPrevious, splitAt } from '../src/lib/split.ts';

test('前とくっつける', () => {
  assert.deepEqual(mergeWithPrevious(['寿司', '天ぷら', 'そば'], 2), ['寿司', '天ぷらそば']);
  assert.deepEqual(mergeWithPrevious(['寿司'], 0), ['寿司']);
});

test('候補の中の「、」でその場で分ける', () => {
  assert.deepEqual(splitAt(['寿司', 'カレー、うどん', 'そば'], 1), ['寿司', 'カレー', 'うどん', 'そば']);
  assert.deepEqual(splitAt(['寿司', 'カレー'], 1), ['寿司', 'カレー']);
});

test('分けても10個を超えない', () => {
  const nine = ['1', '2', '3', '4', '5', '6', '7', '8', 'a、b、c'];
  assert.equal(splitAt(nine, 8).length, 10);
});
