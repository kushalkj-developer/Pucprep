/**
 * NOVA·12 — persistent study stats store.
 * All state lives in localStorage under the "nova12:stats" key.
 * Every function is SSR-safe (no-ops on the server).
 */

import { DEFAULT_EXAM_DATE } from "./data";

export interface NovaStats {
  /** ISO days (yyyy-mm-dd) on which the app was opened. Used for streaks. */
  daysLog: string[];
  /** Per-subject visit counts (page views of subject detail pages). */
  subjectVisits: Record<string, number>;
  /** Total papers opened (view/download actions). */
  papersOpened: number;
  /** Completed or logged focus sessions. */
  focusSessions: number;
  /** Total focused seconds across all sessions. */
  focusSeconds: number;
  /** Times focus was broken by leaving the page while running. */
  focusBreaks: number;
  /** Focused seconds per day (yyyy-mm-dd -> seconds). */
  focusLog: Record<string, number>;
  /** Configured board exam date (yyyy-mm-dd). */
  examDate: string;
  /** Cached streak (consecutive days with app opened, ending today). */
  streak: number;
}

const STORAGE_KEY = "nova12:stats";

export const EMPTY_STATS: NovaStats = {
  daysLog: [],
  subjectVisits: {},
  papersOpened: 0,
  focusSessions: 0,
  focusSeconds: 0,
  focusBreaks: 0,
  focusLog: {},
  examDate: DEFAULT_EXAM_DATE,
  streak: 0,
};

export function todayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function normalize(raw: Partial<NovaStats> | null): NovaStats {
  return {
    ...EMPTY_STATS,
    ...(raw ?? {}),
    subjectVisits: raw?.subjectVisits ?? {},
    focusLog: raw?.focusLog ?? {},
    daysLog: raw?.daysLog ?? [],
  };
}

export function loadStats(): NovaStats {
  if (typeof window === "undefined") return EMPTY_STATS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return normalize(raw ? (JSON.parse(raw) as Partial<NovaStats>) : null);
  } catch {
    return EMPTY_STATS;
  }
}

export function saveStats(stats: NovaStats): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    /* storage unavailable — stats simply won't persist */
  }
}

function update(mutator: (stats: NovaStats) => void): NovaStats {
  const stats = loadStats();
  mutator(stats);
  saveStats(stats);
  return stats;
}

/** Compute streak: consecutive days ending today that exist in daysLog. */
function computeStreak(daysLog: string[]): number {
  const set = new Set(daysLog);
  if (set.size === 0) return 0;
  const cursor = new Date();
  const today = todayKey(cursor);
  if (!set.has(today)) return 0; // streak only counts while the app is open today
  let streak = 0;
  while (set.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Called once when the app mounts. Records today in the days log,
 * refreshes the streak, and returns the fresh stats.
 */
export function initSession(): NovaStats {
  return update((stats) => {
    const today = todayKey();
    if (!stats.daysLog.includes(today)) {
      stats.daysLog.push(today);
      stats.daysLog.sort();
    }
    stats.streak = computeStreak(stats.daysLog);
  });
}

export function trackSubjectVisit(subjectId: string): void {
  update((stats) => {
    stats.subjectVisits[subjectId] = (stats.subjectVisits[subjectId] ?? 0) + 1;
  });
}

export function trackPaperOpen(): void {
  update((stats) => {
    stats.papersOpened += 1;
  });
}

/** Log a finished (or early-stopped) focus session. */
export function logFocusSession(seconds: number): void {
  if (seconds <= 0) return;
  update((stats) => {
    stats.focusSessions += 1;
    stats.focusSeconds += Math.round(seconds);
    const key = todayKey();
    stats.focusLog[key] = (stats.focusLog[key] ?? 0) + Math.round(seconds);
  });
}

export function logFocusBreak(): void {
  update((stats) => {
    stats.focusBreaks += 1;
  });
}

export function setExamDate(date: string): void {
  update((stats) => {
    stats.examDate = date;
  });
}

export function resetStats(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
