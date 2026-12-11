/** 回した候補の履歴（F-13）。保存したかどうかに関係なく、回した候補の組み合わせを残す */
export type HistoryEntry = {
  options: string[];
  /** 最後に回した日時 */
  spunAt: string;
  /** 最後に「これに決定！」で決まった候補 */
  decided?: string;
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
  const prev = list.find((h) => sameOptions(h.options, options));
  const rest = list.filter((h) => h !== prev);
  return [{ options: [...options], spunAt, decided: prev?.decided }, ...rest].slice(0, MAX_HISTORY);
}

/** 「これに決定！」で決まった候補を、その組み合わせの履歴に残す（上書き） */
export function setDecided(list: HistoryEntry[], options: string[], decided: string): HistoryEntry[] {
  return list.map((h) => (sameOptions(h.options, options) ? { ...h, decided } : h));
}

/** 表示用の並び：決まった候補を先頭に、ほかは元の順 */
export function decidedFirst(options: string[], decided?: string): string[] {
  if (!decided || !options.includes(decided)) return options;
  return [decided, ...options.filter((o) => o !== decided)];
}
