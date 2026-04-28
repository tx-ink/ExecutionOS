"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import ProgressStats from "@/components/ProgressStats";
import { getAllProgress, getStreak } from "@/lib/storage";
import { getAllModules, CATEGORY_META } from "@/lib/modules";
import type { Category } from "@/lib/types";

export default function ProgressPage() {
  const [mounted, setMounted] = useState(false);
  const [categoryTotals, setCategoryTotals] = useState<
    Record<string, number>
  >({});
  const [recentDays, setRecentDays] = useState<
    Array<{ date: string; count: number; modules: string[] }>
  >([]);

  useEffect(() => {
    setMounted(true);
    const allProgress = getAllProgress();
    const allModules = getAllModules();

    // Category breakdown
    const totals: Record<string, number> = {};
    Object.values(allProgress).forEach((day) => {
      day.completedModules.forEach((id) => {
        const m = allModules.find((mod) => mod.id === id);
        if (m) {
          totals[m.category] = (totals[m.category] ?? 0) + 1;
        }
      });
    });
    setCategoryTotals(totals);

    // Recent 14 days
    const history = getStreak().history;
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      days.push({
        date: dateStr,
        count: history[dateStr]?.length ?? 0,
        modules: history[dateStr] ?? [],
      });
    }
    setRecentDays(days);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-zinc-950">
        <Header />
        <main className="mx-auto max-w-2xl px-4 py-8">
          <div className="h-4 w-32 animate-pulse rounded bg-zinc-800" />
        </main>
      </div>
    );
  }

  const categories = ["AI", "Shapr3D", "3D Printing", "3D Modeling"] as Category[];
  const maxCategoryCount = Math.max(...categories.map((c) => categoryTotals[c] ?? 0), 1);

  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />

      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-zinc-100">Your Progress</h1>
            <p className="text-sm text-zinc-500">
              Learning history and stats
            </p>
          </div>
          <Link
            href="/"
            className="text-xs text-zinc-500 transition-colors hover:text-zinc-300"
          >
            ← Dashboard
          </Link>
        </div>

        {/* Stats */}
        <div className="mb-8">
          <ProgressStats />
        </div>

        {/* Category breakdown */}
        <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            By Category
          </p>
          <div className="space-y-3">
            {categories.map((category) => {
              const count = categoryTotals[category] ?? 0;
              const pct = Math.round((count / maxCategoryCount) * 100);
              const meta = CATEGORY_META[category];
              return (
                <div key={category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className={`font-medium ${meta.color}`}>
                      {meta.icon} {category}
                    </span>
                    <span className="text-zinc-500">
                      {count} module{count !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        category === "AI"
                          ? "bg-indigo-500"
                          : category === "Shapr3D"
                          ? "bg-cyan-500"
                          : category === "3D Printing"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 14-day history */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Last 14 Days
          </p>
          <div className="grid grid-cols-7 gap-1.5">
            {recentDays.map(({ date, count }) => {
              const isToday = date === new Date().toISOString().split("T")[0];
              const d = new Date(date + "T12:00:00");
              const label = d.toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              });
              return (
                <div
                  key={date}
                  title={`${label}: ${count} module${count !== 1 ? "s" : ""}`}
                  className={`aspect-square rounded-md transition-colors ${
                    count === 0
                      ? "bg-zinc-800"
                      : count >= 4
                      ? "bg-emerald-500"
                      : count >= 2
                      ? "bg-emerald-500/60"
                      : "bg-emerald-500/30"
                  } ${isToday ? "ring-2 ring-indigo-500" : ""}`}
                />
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-600">
            <span>Less</span>
            {["bg-zinc-800", "bg-emerald-500/30", "bg-emerald-500/60", "bg-emerald-500"].map(
              (cls) => (
                <div key={cls} className={`h-2.5 w-2.5 rounded-sm ${cls}`} />
              )
            )}
            <span>More</span>
          </div>
        </div>
      </main>
    </div>
  );
}
