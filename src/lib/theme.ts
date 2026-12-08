/**
 * SOKKETU のデザイン（仕様書 11章）
 * - 色は「円盤」からしか来ない：画面は紙（アイコンの背景色）と墨の2色で静かに保ち、
 *   色が付くのはルーレットの色と、決めるボタンのコーラルだけ
 * - 書体はヒラギノ角ゴシック。ふだんは W3／W6、決まった結果と回数だけ W8 で大きく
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

/** 書体（iOS 標準のヒラギノ角ゴシック） */
export const font = {
  regular: 'HiraginoSans-W3',
  bold: 'HiraginoSans-W6',
  heavy: 'HiraginoSans-W8',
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
