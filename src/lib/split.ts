import { MAX_OPTION_LENGTH, MAX_OPTIONS } from './constants.ts';

/** 必ず区切りとみなす文字：読点・句点・カンマ・中黒・スペース・改行 */
const HARD_SEPARATORS = /[、。,，．.・･\s　\n]+/;

/**
 * 「と」を区切りにしない食べ物（ひらがなの「と」を中に含むもの）
 * 「とんかつ」のように先頭が「と」のものは、下のルールで自然に守られるのでここには不要
 */
const PROTECTED_WORDS = ['ほっともっと', 'おとうふ', 'さといも', 'いとこ煮', 'ゆとうふ', 'おでんとうふ'];

/** 1文字だけでも候補として認める（漢字1文字：鳥・豚・牛・魚 など） */
function isValidPiece(s: string): boolean {
  return s.length >= 2 || /^[一-鿿]$/.test(s);
}

/**
 * 「たこ焼きとから揚げとトマト」を「と」で分ける
 * - 「と」の前と後ろの両方が候補として成り立つときだけ区切る（「さといも」の「さ」は成り立たない）
 * - 「カレーととんかつ」の2つ目の「と」は次の候補の先頭なので区切らない
 * - カタカナの「ト」（トマト・ポテト）は別の文字なので影響しない
 */
function splitByTo(chunk: string): string[] {
  // 守る単語を一時的に記号に置き換える
  const saved: string[] = [];
  let text = chunk;
  for (const w of PROTECTED_WORDS) {
    text = text.split(w).join(`\u0000${saved.length}\u0001`);
    if (text.includes(`\u0000${saved.length}\u0001`)) saved.push(w);
  }
  const pieces: string[] = [];
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === 'と' && isValidPiece(cur)) {
      const rest = text.slice(i + 1).split('と')[0];
      if (isValidPiece(rest) || (rest === '' && i + 1 < text.length)) {
        pieces.push(cur);
        cur = '';
        continue;
      }
    }
    cur += ch;
  }
  pieces.push(cur);
  return pieces.map((p) => p.replace(/\u0000(\d+)\u0001/g, (_, n) => saved[Number(n)]));
}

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

/** 話した文を候補の配列に分ける（重複・空は除く） */
export function splitText(text: string): string[] {
  const pieces = text
    .split(HARD_SEPARATORS)
    .flatMap(splitByTo)
    .map(cleanOption)
    .filter((s) => s.length > 0);
  return Array.from(new Set(pieces));
}

/**
 * 話した文を候補に分けて、existing（今の候補欄。空欄は ''）に入れる
 * 空欄があれば先に埋め、足りなければ後ろに足す（最大 MAX_OPTIONS 個）
 * 例: 「たこ焼きとから揚げとトマト」→ ['たこ焼き', 'から揚げ', 'トマト']
 */
export function splitOptions(text: string, existing: string[] = []): SplitResult {
  const pieces = splitText(text);
  const next = [...existing];
  const seen = new Set(existing.map((s) => s.trim()).filter(Boolean));
  const added = pieces.filter((p) => !seen.has(p));
  let placed = 0;
  for (const p of added) {
    const empty = next.findIndex((s) => !s.trim());
    if (empty >= 0) next[empty] = p;
    else if (next.length < MAX_OPTIONS) next.push(p);
    else break;
    placed++;
  }
  return {
    options: next,
    dropped: added.length - placed,
    noSeparator: pieces.length === 1,
  };
}
