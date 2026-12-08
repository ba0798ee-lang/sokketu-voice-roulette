/** 回した候補の履歴（F-13）。保存したかどうかに関係なく、回した候補の組み合わせを残す */
export type HistoryEntry = {
  options: string[];
  /** 最後に回した日時 */
  spunAt: string;
};

/** 残す件数 */
export const MAX_HISTORY = 30;

/** 同じ組み合わせかどうか（並び順は問わない） */
export function sameOptions(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((v, i) => v === sb[i]);
}

/** 履歴の先頭に足す。同じ組み合わせがあれば先頭へ移す */
export function addHistory(list: HistoryEntry[], options: string[], spunAt: string): HistoryEntry[] {
  const rest = list.filter((h) => !sameOptions(h.options, options));
  return [{ options: [...options], spunAt }, ...rest].slice(0, MAX_HISTORY);
}
