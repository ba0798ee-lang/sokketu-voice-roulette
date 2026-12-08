/**
 * ルーレットの計算（仕様書 7章）
 * 結果を先に決めて、その位置に止まる回転量を計算する（見た目と結果が必ず一致する）
 * 角度は「上（針の位置）から時計回り」の度数。候補 i は [i*seg, (i+1)*seg) を占める
 */

/** 0 以上 count 未満の整数を均等に選ぶ */
export function pickIndex(count: number, random: () => number = Math.random): number {
  return Math.min(count - 1, Math.floor(random() * count));
}

/** 円盤を rotation 度（時計回り）回したときに、針の下にある候補の番号 */
export function indexAtPointer(rotation: number, count: number): number {
  const seg = 360 / count;
  const angle = (((360 - (rotation % 360)) % 360) + 360) % 360;
  return Math.min(count - 1, Math.floor(angle / seg));
}

/**
 * 今の回転量 current から、target 番の候補で止まる回転量を返す
 * spins: 最低何周するか / random: 区切り線ぎりぎりに止まらないよう、候補の幅の 15〜85% のどこかに止める
 */
export function targetRotation(
  current: number,
  target: number,
  count: number,
  spins = 7,
  random: () => number = Math.random,
): number {
  const seg = 360 / count;
  const landAngle = target * seg + seg * (0.15 + random() * 0.7);
  const base = Math.ceil(current / 360) * 360;
  return base + spins * 360 + (360 - landAngle);
}
