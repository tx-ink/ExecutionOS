"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import ModuleCard from "@/components/ModuleCard";
import NewsBriefing from "@/components/NewsBriefing";
import { getDailyModules, CATEGORY_META } from "@/lib/modules";
import {
  getDailyProgress,
  getStreak,
  toggleModuleComplete,
} from "@/lib/storage";
import type { Module, DailyProgress, StreakData } from "@/lib/types";

export default function Dashboard() {
  const [modules, setModules] = useState<Module[]>([]);
  const [progress, setProgress] = useState<DailyProgress | null>(null);
  const [streak, setStreak] = useState<StreakData | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setModules(getDailyModules());
    setProgress(getDailyProgress());
    setStreak(getStreak());
    setMounted(true);
  }, []);

  function handleComplete(moduleId: string, complete: boolean) {
    const updated = toggleModuleComplete(moduleId, complete);
    setProgress(updated);
    setStreak(getStreak());
  }

  const completedCount = progress?.completedModules.length ?? 0;
  const totalCount = modules.length;
  const dayProgress =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const today = new Date();
  const dateLabel = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-indigo-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />

      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* Hero / Day header */}
        <div className="mb-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm text-zinc-500">{dateLabel}</p>
              <h1 className="mt-1 text-2xl font-bold text-zinc-100">
                {completedCount === 0
                  ? "Ready to execute?"
                  : completedCount === totalCount
                  ? "Day complete. Well done."
                  : `${completedCount}/${totalCount} tracks done`}
              </h1>
            </div>

            {/* Streak badge */}
            {streak && streak.currentStreak > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2">
                <span className="text-lg">🔥</span>
                <div>
                  <p className="text-sm font-bold text-amber-400">
                    {streak.currentStreak} day streak
                  </p>
                  <p className="text-xs text-amber-500/70">
                    Best: {streak.longestStreak}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Daily progress bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-500">
              <span>Today&apos;s progress</span>
              <span>{dayProgress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-700"
                style={{ width: `${dayProgress}%` }}
              />
            </div>
          </div>

          {/* Category dots */}
          <div className="mt-3 flex flex-wrap gap-2">
            {modules.map((m) => {
              const done = progress?.completedModules.includes(m.id);
              const meta = CATEGORY_META[m.category];
              return (
                <span
                  key={m.id}
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs ${
                    done
                      ? "border-zinc-700 bg-zinc-800/50 text-zinc-500 line-through"
                      : `${meta.borderColor} ${meta.bgColor} ${meta.color}`
                  }`}
                >
                  {!done && <span>{meta.icon}</span>}
                  {m.category}
                </span>
              );
            })}
          </div>
        </div>

        {/* Module grid */}
        <section className="mb-10">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Today&apos;s Modules
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {modules.map((m) => {
              const steps = progress?.stepProgress[m.id] ?? [];
              const stepsCompleted = steps.filter(Boolean).length;
              return (
                <ModuleCard
                  key={m.id}
                  module={m}
                  completed={progress?.completedModules.includes(m.id) ?? false}
                  stepsCompleted={stepsCompleted}
                  onComplete={handleComplete}
                />
              );
            })}
          </div>
        </section>

        {/* News */}
        <section>
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Daily Briefing
          </h2>
          <NewsBriefing />
        </section>
      </main>
    </div>
  );
}
