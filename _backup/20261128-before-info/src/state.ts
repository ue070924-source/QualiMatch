import { useEffect, useState } from 'react';
import { qualifications, type Qualification } from './data';
import { lastBranchAnswer, questionCount, validAnswers } from './diagnosis';

export const storageKeys = {
  diagnosis: 'qualimatch:diagnosis:v3',
  compare: 'qualimatch:compare:v1',
  favorites: 'qualimatch:favorites:v1',
  actions: 'qualimatch:actions:v1',
} as const;

export const compareLimit = 3;

type Area = 'local' | 'session';
const storage = (area: Area) => area === 'local' ? window.localStorage : window.sessionStorage;

// ブラウザの設定で保存できない場合も、画面は使えるようにする
function read(area: Area, key: string): unknown {
  try { return JSON.parse(storage(area).getItem(key) ?? 'null'); } catch { return null; }
}

function useList(area: Area, key: string) {
  const [failed, setFailed] = useState(false);
  const [items, setItems] = useState<string[]>(() => {
    const raw = read(area, key);
    return Array.isArray(raw) ? raw.filter((value): value is string => typeof value === 'string') : [];
  });
  useEffect(() => {
    try { storage(area).setItem(key, JSON.stringify(items)); } catch { setFailed(true); }
  }, [area, key, items]);
  return { items, setItems, failed };
}

export type Progress = { answers: number[]; step: number };
const emptyProgress: Progress = { answers: [], step: 0 };

function loadProgress(): Progress {
  const saved = read('session', storageKeys.diagnosis) as Partial<Progress> | null;
  if (saved && validAnswers(saved.answers) && Number.isInteger(saved.step) &&
      saved.step! >= 0 && saved.step! < questionCount && saved.step! <= saved.answers.length) {
    return { answers: saved.answers, step: saved.step! };
  }
  return emptyProgress;
}

/** 回答を1つ反映する。完了したら done が true になる。 */
export function applyAnswer({ answers, step }: Progress, choice: number): Progress & { done: boolean } {
  const wasComplete = answers.length === questionCount;
  const branchChanged = step <= lastBranchAnswer && answers[step] !== undefined && answers[step] !== choice;
  const next = branchChanged ? answers.slice(0, step) : [...answers];
  next[step] = choice;
  const done = next.length === questionCount && (step === questionCount - 1 || (wasComplete && !branchChanged));
  return { answers: next, step: done ? step : step + 1, done };
}

export function useAppState() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const favorites = useList('local', storageKeys.favorites);
  const actions = useList('local', storageKeys.actions);
  const compare = useList('session', storageKeys.compare);

  useEffect(() => {
    try { sessionStorage.setItem(storageKeys.diagnosis, JSON.stringify(progress)); } catch { /* 画面上の回答は保たれる */ }
  }, [progress]);

  const toggle = (list: typeof favorites, id: string) =>
    list.setItems((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);

  const compared = compare.items.flatMap((id) => qualifications.filter((q) => q.id === id)).slice(0, compareLimit);

  return {
    progress,
    setProgress,
    restart: () => setProgress(emptyProgress),
    saved: qualifications.filter((q) => favorites.items.includes(q.id)),
    isSaved: (q: Qualification) => favorites.items.includes(q.id),
    toggleSaved: (q: Qualification) => toggle(favorites, q.id),
    actionDone: (key: string) => actions.items.includes(key),
    toggleAction: (key: string) => toggle(actions, key),
    compared,
    isCompared: (q: Qualification) => compare.items.includes(q.id),
    compareFull: compared.length >= compareLimit,
    toggleCompare: (q: Qualification) => compare.setItems((current) =>
      current.includes(q.id) ? current.filter((id) => id !== q.id) : current.length < compareLimit ? [...current, q.id] : current),
    setComparison: (ids: string[]) => compare.setItems(ids.slice(0, compareLimit)),
    storageFailed: favorites.failed || actions.failed,
    clearAll: () => {
      setProgress(emptyProgress);
      favorites.setItems([]);
      actions.setItems([]);
      compare.setItems([]);
    },
  };
}

export type AppState = ReturnType<typeof useAppState>;
