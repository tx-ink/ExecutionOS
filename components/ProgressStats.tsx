"use client";

import { useEffect, useState } from "react";
import { getStreak, getWeeklyHistory } from "@/lib/storage";
import type { StreakData } from "@/lib/types";

export default function ProgressStats() {
  const [streak, setStreak] = useState<StreakData | null>(null);
  const [weekly, setWeekly] = useState<
    Array<{ date: string; label: string; count: number }>
  >([]);

  useEffect(() => {
    setStreak(getStreak());
    setWeekly(getWeeklyHistory());
  }, []);

  if (!streak) return null;

  const totalHours = Math.round((streak.totalModulesCompleted * 30) / 60);

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Current Streak",
            value: `${streak.currentStreak}`,
            suffix: "days",
            color: "text-amber-400",
          },
          {
            label: "Best Streak",
            value: `${streak.longestStreak}`,
            suffix: "days",
            color: "text-indigo-400",
          },
          {
            label: "Total Hours",
            value: `${totalHours}`,
            suffix: "hrs",
            color: "text-emerald-400",
          },
        ].map(({ label, value, suffix, color }) => (
          <div
            key={label}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center"
          >
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-xs text-zinc-500">{suffix}</div>
            <div className="mt-1 text-xs text-zinc-400">{label}</div>
          </div>
        ))}
      </div>

      {/* Weekly calendar */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          This Week
        </p>
        <div className="flex justify-between gap-1">
          {weekly.map(({ date, label, count }) => {
            const isToday = date === new Date().toISOString().split("T")[0];
            return (
              <div key={date} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className={`flex h-8 w-full max-w-[40px] items-center justify-center rounded-md text-xs font-medium transition-colors ${
                    count === 0
                      ? "bg-zinc-800 text-zinc-600"
                      : count >= 4
                      ? "bg-emerald-500 text-white"
                      : count >= 2
                      ? "bg-emerald-500/50 text-emerald-200"
                      : "bg-emerald-500/25 text-emerald-300"
                  } ${isToday ? "ring-2 ring-indigo-500/50" : ""}`}
                >
                  {count > 0 ? count : ""}
                </div>
                <span className="text-xs text-zinc-600">{label}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-zinc-600">
          {streak.totalModulesCompleted} modules completed total
        </p>
      </div>
    </div>
  );
}
