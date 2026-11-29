// 「Aは寿司、Bはパスタ」の振り分けのテスト（実行: npm test）
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assignToBoxes } from '../src/lib/assign.ts';

const empty = (n) => Array(n).fill('');

test('アルファベット＋は で振り分ける（読点あり・なし）', () => {
  assert.deepEqual(assignToBoxes('Aは寿司、Bはパスタ、Cはカレー', empty(3)).boxes, ['寿司', 'パスタ', 'カレー']);
  assert.deepEqual(assignToBoxes('Aは寿司Bはパスタ Cはカレー', empty(3)).boxes, ['寿司', 'パスタ', 'カレー']);
});

test('カタカナ・ひらがな・全角・小文字の読み方も受け付ける', () => {
  assert.deepEqual(assignToBoxes('エーはすし、ビーはパスタ、しーはそば', empty(3)).boxes, ['すし', 'パスタ', 'そば']);
  assert.deepEqual(assignToBoxes('ａは寿司 bはパスタ', empty(2)).boxes, ['寿司', 'パスタ']);
  assert.deepEqual(assignToBoxes('エイチはハンバーグ', empty(8)).boxes[7], 'ハンバーグ');
});

test('順番どおりでなくても、言った箱に入る', () => {
  assert.deepEqual(assignToBoxes('Bはパスタ、Aは寿司', empty(2)).boxes, ['寿司', 'パスタ']);
});

test('言われた箱だけ上書きし、ほかは残す', () => {
  assert.deepEqual(assignToBoxes('Bはうどん', ['寿司', 'パスタ', 'カレー']).boxes, ['寿司', 'うどん', 'カレー']);
});

test('箱より後ろの文字を言ったら箱を増やす', () => {
  assert.deepEqual(assignToBoxes('Dはピザ', empty(2)).boxes, ['', '', '', 'ピザ']);
});

test('中身に「は」やアルファベットが入っていても壊れない', () => {
  assert.deepEqual(assignToBoxes('Aははまぐり、BはBLTサンド', empty(2)).boxes, ['はまぐり', 'BLTサンド']);
  assert.deepEqual(assignToBoxes('Cはシーフードカレー', empty(3)).boxes[2], 'シーフードカレー');
});

test('目印がなければ、読点で分けて空いている箱に順に入れる', () => {
  const r = assignToBoxes('寿司、パスタ', ['', 'カレー', '']);
  assert.equal(r.byMarker, 0);
  assert.deepEqual(r.boxes, ['寿司', 'カレー', 'パスタ']);
});
