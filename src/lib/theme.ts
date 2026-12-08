/**
 * SOKKETU のデザイン（仕様書 11章）
 * - 色は「円盤」からしか来ない：画面は紙（アイコンの背景色）と墨の2色で静かに保ち、
 *   色が付くのはルーレットの色と、決めるボタンのコーラルだけ
 * - 書体は IPA Pゴシック（12/8 本人指定。画面イメージと同じ書体）。太さは1種類だけなので、強弱は大きさで付ける
 */
export const theme = {
  /** 紙（アイコンの背景と同じ） */
  background: '#F9F2E2',
  /** 少し明るい紙：入力欄・カードの面 */
  card: '#FFFBF1',
  /** 墨（アイコンの針と同じ） */
  text: '#34343C',
  subText: '#8C8576',
  /** 罫線 */
  border: '#E6DCC6',
  /** 決める色：回す・これでいく・履歴の候補 */
  accent: '#F2643F',
  accentText: '#FFFFFF',
  danger: '#C8442F',
  hintBg: '#F3E7CB',
  hintText: '#6B5A33',
};

/** 書体（assets/fonts/IPAPGothic.ttf を起動時に読み込む。IPAフォントライセンスv1.0） */
export const FONT_FAMILY = 'IPAPGothic';
export const font = {
  regular: FONT_FAMILY,
  bold: FONT_FAMILY,
  heavy: FONT_FAMILY,
};

/** 円盤の色（アイコンのパステル）。文字は墨で載せる。隣り合う色が似ないように並べている */
export const WHEEL_COLORS = [
  '#FF8D75',
  '#9CC6EC',
  '#FFC183',
  '#93D9B8',
  '#F6E49A',
  '#C9B6EE',
  '#F7B9C4',
  '#8FD3D6',
  '#E9C79F',
  '#B9D98C',
];
