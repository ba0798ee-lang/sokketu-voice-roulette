// 声で入れた文の分け方のテスト（実行: npm test）
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitOptions, splitText } from '../src/lib/split.ts';

test('「と」で分ける（iPhoneの音声入力そのまま）', () => {
  assert.deepEqual(splitText('たこ焼きとから揚げとトマト'), ['たこ焼き', 'から揚げ', 'トマト']);
  assert.deepEqual(splitText('寿司とパスタとカレーとラーメン'), ['寿司', 'パスタ', 'カレー', 'ラーメン']);
});

test('読点・スペース・句点でも分ける。混ざっていてもよい', () => {
  assert.deepEqual(splitText('ラーメン、カレー うどん。そばとピザ'), ['ラーメン', 'カレー', 'うどん', 'そば', 'ピザ']);
});

test('「と」で始まる・含む食べ物を壊さない', () => {
  assert.deepEqual(splitText('カレーととんかつ'), ['カレー', 'とんかつ']);
  assert.deepEqual(splitText('とんかつととろろ'), ['とんかつ', 'とろろ']);
  assert.deepEqual(splitText('さといもとおでん'), ['さといも', 'おでん']);
  assert.deepEqual(splitText('ほっともっととマック'), ['ほっともっと', 'マック']);
  assert.deepEqual(splitText('とうもろこしとトマト'), ['とうもろこし', 'トマト']);
});

test('漢字1文字の候補も分ける', () => {
  assert.deepEqual(splitText('鳥と豚と牛'), ['鳥', '豚', '牛']);
});

test('区切りがないと noSeparator になる', () => {
  const r = splitOptions('ラーメンカレーうどん');
  assert.equal(r.noSeparator, true);
  assert.deepEqual(r.options, ['ラーメンカレーうどん']);
});

test('空欄を先に埋め、重複は入れない', () => {
  assert.deepEqual(splitOptions('カレーとそば', ['', 'カレー', '']).options, ['そば', 'カレー', '']);
});

test('10個を超えた分は捨てて数を返す', () => {
  const r = splitOptions('1、2、3、4、5、6、7、8、9、10、11、12');
  assert.equal(r.options.length, 10);
  assert.equal(r.dropped, 2);
});

test('20文字を超える候補は切り詰める', () => {
  assert.equal(splitOptions('あ'.repeat(30)).options[0].length, 20);
});
