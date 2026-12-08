import AsyncStorage from '@react-native-async-storage/async-storage';
import type { HistoryEntry } from './history';
import { DEFAULT_SETTINGS, DEFAULT_STATS, type RouletteSet, type Settings, type Stats } from './types';

const KEYS = { sets: 'sets', settings: 'settings', stats: 'stats', history: 'history' } as const;

/** JSON を安全に読む。壊れていたら元データを別キーに退避して初期値で起動する */
async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    await AsyncStorage.setItem(`${key}_corrupt_${Date.now()}`, raw);
    return fallback;
  }
}

export async function loadSets(): Promise<RouletteSet[]> {
  const sets = await readJson<RouletteSet[]>(KEYS.sets, []);
  return sets.filter((s) => s && typeof s.id === 'string' && Array.isArray(s.options));
}

export async function saveSets(sets: RouletteSet[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.sets, JSON.stringify(sets));
}

export async function loadSettings(): Promise<Settings> {
  const saved = await readJson<Partial<Settings>>(KEYS.settings, {});
  // 旧版（reminder なし）のデータにも初期値を足す
  return { ...DEFAULT_SETTINGS, ...saved, reminder: { ...DEFAULT_SETTINGS.reminder, ...saved.reminder } };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export async function loadStats(): Promise<Stats> {
  return { ...DEFAULT_STATS, ...(await readJson<Partial<Stats>>(KEYS.stats, {})) };
}

export async function saveStats(stats: Stats): Promise<void> {
  await AsyncStorage.setItem(KEYS.stats, JSON.stringify(stats));
}

export async function loadHistory(): Promise<HistoryEntry[]> {
  const list = await readJson<HistoryEntry[]>(KEYS.history, []);
  return list.filter((h) => h && Array.isArray(h.options));
}

export async function saveHistory(list: HistoryEntry[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.history, JSON.stringify(list));
}
