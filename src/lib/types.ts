/** 保存するルーレットのセット（仕様書 6章） */
export type RouletteSet = {
  id: string;
  /** 例: 平日ランチ */
  name: string;
  /** 2〜10個 */
  options: string[];
  /** 作成・編集・回した日時（ホームの「最近使った順」に使う） */
  updatedAt: string;
  /** 前回「これに決定」した結果（履歴は1回分だけ残す） */
  lastResult?: { option: string; decidedAt: string };
};

export type Settings = {
  /** 消音モード（オンで効果音を鳴らさない。振動と画面の演出は残す） */
  muted: boolean;
};

/** 続けられる仕組み（共通ガイド12章）：これまでに即決した合計回数。連続記録は持たない（途切れを責めないため） */
export type Stats = { decided: number };

export const DEFAULT_STATS: Stats = { decided: 0 };

export const DEFAULT_SETTINGS: Settings = { muted: false };
