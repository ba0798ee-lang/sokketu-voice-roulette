import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { MAX_SETS } from './constants.ts';
import { rescheduleReminder } from './notifications';
import { addHistory, setDecided, type HistoryEntry } from './history';
import { loadHistory, loadSets, loadSettings, loadStats, saveHistory, saveSets, saveSettings, saveStats } from './storage';
import { DEFAULT_SETTINGS, DEFAULT_STATS, type RouletteSet, type Settings, type Stats } from './types';

type Store = {
  ready: boolean;
  /** 最近使った順 */
  sets: RouletteSet[];
  settings: Settings;
  stats: Stats;
  /** 「これに決定」を押した回数を1つ増やす */
  countDecision: () => Promise<void>;
  /** 保存しないで回すときの候補（入力画面 → ルーレット画面の受け渡し） */
  draft: string[];
  setDraft: (options: string[]) => void;
  /** 保存（id があれば上書き）。上限を超えるときは null を返す */
  saveSet: (input: { id?: string; name: string; options: string[] }) => Promise<RouletteSet | null>;
  deleteSet: (id: string) => Promise<void>;
  /** 回したセットを「最近使った」にする */
  touchSet: (id: string) => Promise<void>;
  /** 「これに決定」した結果を前回の結果として残す（上書き） */
  recordResult: (id: string, option: string) => Promise<void>;
  updateSettings: (settings: Settings) => Promise<void>;
  /** 回した候補の履歴（新しい順） */
  history: HistoryEntry[];
  /** 回したときに履歴へ残す */
  recordSpin: (options: string[]) => Promise<void>;
  /** 履歴から1件消す（spunAt で指定） */
  removeHistory: (spunAt: string) => Promise<void>;
  /** 決まった候補を履歴に残す */
  recordDecided: (options: string[], option: string) => Promise<void>;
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
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    (async () => {
      const [s, st, sts, h] = await Promise.all([loadSets(), loadSettings(), loadStats(), loadHistory()]);
      setHistory(h);
      setSets(sortByRecent(s));
      setSettings(st);
      setStats(sts);
      // 起動時に入れ直して、予約の取り残しやずれを防ぐ
      rescheduleReminder(st.reminder).catch(() => {});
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
        const prev = sets.find((s) => s.id === id)!;
        // 前回の結果は、その候補がまだ残っているときだけ引き継ぐ
        const lastResult = prev.lastResult && options.includes(prev.lastResult.option) ? prev.lastResult : undefined;
        const updated = { id, name, options, updatedAt: now, lastResult };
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

  const recordResult = useCallback(
    async (id: string, option: string) => {
      const decidedAt = new Date().toISOString();
      await commit(sets.map((s) => (s.id === id ? { ...s, lastResult: { option, decidedAt } } : s)));
    },
    [sets, commit],
  );

  const countDecision = useCallback(async () => {
    const next = { decided: stats.decided + 1 };
    setStats(next);
    await saveStats(next);
  }, [stats]);

  const recordSpin = useCallback(
    async (options: string[]) => {
      const next = addHistory(history, options, new Date().toISOString());
      setHistory(next);
      await saveHistory(next);
    },
    [history],
  );

  const recordDecided = useCallback(
    async (options: string[], option: string) => {
      const next = setDecided(history, options, option);
      setHistory(next);
      await saveHistory(next);
    },
    [history],
  );

  const removeHistory = useCallback(
    async (spunAt: string) => {
      const next = history.filter((h) => h.spunAt !== spunAt);
      setHistory(next);
      await saveHistory(next);
    },
    [history],
  );

  const updateSettings = useCallback(async (next: Settings) => {
    setSettings(next);
    await saveSettings(next);
    await rescheduleReminder(next.reminder).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      ready, sets, settings, stats, countDecision, draft, setDraft, saveSet, deleteSet, touchSet, recordResult,
      updateSettings, history, recordSpin, removeHistory, recordDecided,
    }),
    [ready, sets, settings, stats, countDecision, draft, saveSet, deleteSet, touchSet, recordResult, updateSettings, history, recordSpin, removeHistory, recordDecided],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('StoreProvider の外で useStore が呼ばれました');
  return s;
}
