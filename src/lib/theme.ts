/**
 * SOKKETU のデザイン（仕様書 11章）
 * - 色は「円盤」からしか来ない：画面は白と墨の2色で静かに保ち、
 *   色が付くのはルーレットの色と、決めるボタンのコーラルだけ
 * - 書体は iPhone の標準（設定アプリと同じ：英数字は SF Pro、日本語はヒラギノ角ゴシック）。太さは fontWeight で付ける
 */
export const theme = {
  /** 白（12/8 本人指定） */
  background: '#FFFFFF',
  /** うすいグレー：入力欄の面 */
  card: '#F5F5F7',
  /** 墨（アイコンの針と同じ） */
  text: '#34343C',
  subText: '#8E8E93',
  /** 罫線 */
  border: '#E5E5EA',
  /** 決める色：回す・これでいく・履歴の候補 */
  accent: '#F2643F',
  accentText: '#FFFFFF',
  danger: '#C8442F',
  hintBg: '#F2F2F7',
  hintText: '#3C3C43',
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
