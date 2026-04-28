"use client";

import type { DailyProgress, StreakData } from "./types";

const KEYS = {
  PROGRESS: "lh_progress_v1",
  STREAK: "lh_streak_v1",
};

function today(): string {
  return new Date().toISOString().split("T")[0];
}

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// --- Progress ---

export function getAllProgress(): Record<string, DailyProgress> {
  return safeGet<Record<string, DailyProgress>>(KEYS.PROGRESS, {});
}

export function getDailyProgress(date?: string): DailyProgress {
  const d = date || today();
  return getAllProgress()[d] ?? emptyProgress(d);
}

function emptyProgress(date: string): DailyProgress {
  return { date, completedModules: [], stepProgress: {}, notes: {} };
}

function saveProgress(progress: DailyProgress): void {
  const all = getAllProgress();
  all[progress.date] = progress;
  safeSet(KEYS.PROGRESS, all);
}

export function toggleStep(
  moduleId: string,
  stepIndex: number,
  value: boolean
): DailyProgress {
  const p = getDailyProgress();
  if (!p.stepProgress[moduleId]) p.stepProgress[moduleId] = [];
  p.stepProgress[moduleId][stepIndex] = value;
  saveProgress(p);
  return p;
}

export function toggleModuleComplete(
  moduleId: string,
  complete: boolean
): DailyProgress {
  const p = getDailyProgress();
  if (complete && !p.completedModules.includes(moduleId)) {
    p.completedModules = [...p.completedModules, moduleId];
  } else if (!complete) {
    p.completedModules = p.completedModules.filter((id) => id !== moduleId);
  }
  saveProgress(p);
  refreshStreak(p);
  return p;
}

export function saveNote(moduleId: string, note: string): void {
  const p = getDailyProgress();
  p.notes[moduleId] = note;
  saveProgress(p);
}

// --- Streak ---

export function getStreak(): StreakData {
  return safeGet<StreakData>(KEYS.STREAK, emptyStreak());
}

function emptyStreak(): StreakData {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastCompletedDate: null,
    totalModulesCompleted: 0,
    history: {},
  };
}

function refreshStreak(progress: DailyProgress): void {
  const streak = getStreak();
  const d = progress.date;

  streak.history[d] = progress.completedModules;
  streak.totalModulesCompleted = Object.values(streak.history).reduce(
    (sum, mods) => sum + mods.length,
    0
  );

  if (progress.completedModules.length > 0) {
    const prev = new Date(d);
    prev.setDate(prev.getDate() - 1);
    const prevStr = prev.toISOString().split("T")[0];

    if (streak.lastCompletedDate === prevStr) {
      streak.currentStreak += 1;
    } else if (streak.lastCompletedDate !== d) {
      streak.currentStreak = 1;
    }
    streak.lastCompletedDate = d;
    streak.longestStreak = Math.max(streak.currentStreak, streak.longestStreak);
  }

  safeSet(KEYS.STREAK, streak);
}

export function getWeeklyHistory(): Array<{
  date: string;
  label: string;
  count: number;
}> {
  const history = getStreak().history;
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayLabel = d.toLocaleDateString("en-US", { weekday: "short" });
    result.push({
      date: dateStr,
      label: dayLabel,
      count: history[dateStr]?.length ?? 0,
    });
  }
  return result;
}
