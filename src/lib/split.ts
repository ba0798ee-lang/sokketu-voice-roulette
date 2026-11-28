import { MAX_OPTION_LENGTH, MAX_OPTIONS } from './constants.ts';

/**
 * 区切りとみなす文字（仕様書 4章 F-01）
 * 「と」「か」「や」では区切らない（「とんかつ」「からあげ」が壊れるため）
 */
const SEPARATORS = /[、。,，．.・･\s　\n]+/;

export type SplitResult = {
  /** 採用した候補（重複なし・最大 MAX_OPTIONS 個） */
  options: string[];
  /** 上限を超えて捨てた数 */
  dropped: number;
  /** 区切りが見つからなかった（1つにしかならなかった） */
  noSeparator: boolean;
};

/** 1候補を整える（前後の空白除去・長さ制限） */
export function cleanOption(raw: string): string {
  return raw.trim().slice(0, MAX_OPTION_LENGTH);
}

/**
 * 話した文を候補に分ける。existing（すでに並んでいる候補）の後ろに足す
 * 例: 「ラーメン、カレー、うどん」→ ['ラーメン', 'カレー', 'うどん']
 */
export function splitOptions(text: string, existing: string[] = []): SplitResult {
  const pieces = text.split(SEPARATORS).map(cleanOption).filter((s) => s.length > 0);
  const seen = new Set(existing);
  const added: string[] = [];
  for (const p of pieces) {
    if (seen.has(p)) continue;
    seen.add(p);
    added.push(p);
  }
  const room = Math.max(0, MAX_OPTIONS - existing.length);
  return {
    options: [...existing, ...added.slice(0, room)],
    dropped: Math.max(0, added.length - room),
    noSeparator: pieces.length === 1,
  };
}

/** 区切りすぎたときの手直し：i 番を前の候補とくっつける（例：「天ぷら」「そば」→「天ぷらそば」） */
export function mergeWithPrevious(options: string[], i: number): string[] {
  if (i <= 0 || i >= options.length) return options;
  return [...options.slice(0, i - 1), cleanOption(options[i - 1] + options[i]), ...options.slice(i + 1)];
}

/** 区切り足りないときの手直し：i 番の中に「、」やスペースがあれば、その場で複数の候補に分ける */
export function splitAt(options: string[], i: number): string[] {
  const pieces = options[i]?.split(SEPARATORS).map(cleanOption).filter((p) => p.length > 0) ?? [];
  if (pieces.length <= 1) return options;
  const before = options.slice(0, i);
  const after = options.slice(i + 1);
  const seen = new Set([...before, ...after]);
  const unique = pieces.filter((p) => (seen.has(p) ? false : (seen.add(p), true)));
  const room = Math.max(1, MAX_OPTIONS - before.length - after.length);
  return [...before, ...unique.slice(0, room), ...after];
}
