import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_SETTINGS, type RouletteSet, type Settings } from './types';

const KEYS = { sets: 'sets', settings: 'settings' } as const;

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
  return { ...DEFAULT_SETTINGS, ...(await readJson<Partial<Settings>>(KEYS.settings, {})) };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}
