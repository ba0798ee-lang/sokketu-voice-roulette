import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { MAX_SETS } from './constants.ts';
import { loadSets, loadSettings, saveSets, saveSettings } from './storage';
import { DEFAULT_SETTINGS, type RouletteSet, type Settings } from './types';

type Store = {
  ready: boolean;
  /** 最近使った順 */
  sets: RouletteSet[];
  settings: Settings;
  /** 保存しないで回すときの候補（入力画面 → ルーレット画面の受け渡し） */
  draft: string[];
  setDraft: (options: string[]) => void;
  /** 保存（id があれば上書き）。上限を超えるときは null を返す */
  saveSet: (input: { id?: string; name: string; options: string[] }) => Promise<RouletteSet | null>;
  deleteSet: (id: string) => Promise<void>;
  /** 回したセットを「最近使った」にする */
  touchSet: (id: string) => Promise<void>;
  updateSettings: (settings: Settings) => Promise<void>;
};

const StoreContext = createContext<Store | null>(null);

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function sortByRecent(sets: RouletteSet[]): RouletteSet[] {
  return [...sets].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [sets, setSets] = useState<RouletteSet[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [draft, setDraft] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const [s, st] = await Promise.all([loadSets(), loadSettings()]);
      setSets(sortByRecent(s));
      setSettings(st);
      setReady(true);
    })();
  }, []);

  const commit = useCallback(async (next: RouletteSet[]) => {
    const sorted = sortByRecent(next);
    setSets(sorted);
    await saveSets(sorted);
  }, []);

  const saveSet = useCallback<Store['saveSet']>(
    async ({ id, name, options }) => {
      const now = new Date().toISOString();
      if (id && sets.some((s) => s.id === id)) {
        const updated = { id, name, options, updatedAt: now };
        await commit(sets.map((s) => (s.id === id ? updated : s)));
        return updated;
      }
      if (sets.length >= MAX_SETS) return null;
      const created = { id: newId(), name, options, updatedAt: now };
      await commit([...sets, created]);
      return created;
    },
    [sets, commit],
  );

  const deleteSet = useCallback(async (id: string) => commit(sets.filter((s) => s.id !== id)), [sets, commit]);

  const touchSet = useCallback(
    async (id: string) => {
      const now = new Date().toISOString();
      await commit(sets.map((s) => (s.id === id ? { ...s, updatedAt: now } : s)));
    },
    [sets, commit],
  );

  const updateSettings = useCallback(async (next: Settings) => {
    setSettings(next);
    await saveSettings(next);
  }, []);

  const value = useMemo(
    () => ({ ready, sets, settings, draft, setDraft, saveSet, deleteSet, touchSet, updateSettings }),
    [ready, sets, settings, draft, saveSet, deleteSet, touchSet, updateSettings],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('StoreProvider の外で useStore が呼ばれました');
  return s;
}
