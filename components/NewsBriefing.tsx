"use client";

import { useEffect, useState } from "react";
import type { NewsSection } from "@/lib/types";

export default function NewsBriefing() {
  const [sections, setSections] = useState<NewsSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    fetch("/api/news")
      .then((r) => r.json())
      .then((data: NewsSection[]) => {
        setSections(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm font-semibold text-zinc-300">
            Daily News Briefing
          </span>
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-3 animate-pulse rounded-md bg-zinc-800"
              style={{ width: `${70 + i * 8}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || sections.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
        <p className="text-sm font-semibold text-zinc-300">
          Daily News Briefing
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          Could not load news. Check your connection or try again later.
        </p>
      </div>
    );
  }

  const active = sections[activeTab];

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900">
      {/* Header + tabs */}
      <div className="border-b border-zinc-800 px-5 pt-4">
        <p className="mb-3 text-sm font-semibold text-zinc-200">
          Daily News Briefing
        </p>
        <div className="flex gap-1 overflow-x-auto pb-px">
          {sections.map((s, i) => (
            <button
              key={s.category}
              onClick={() => setActiveTab(i)}
              className={`flex shrink-0 items-center gap-1.5 rounded-t-md px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === i
                  ? "bg-zinc-800 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <span>{s.icon}</span>
              <span className="hidden sm:inline">
                {s.category.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Stories */}
      <div className="divide-y divide-zinc-800/50 p-2">
        {active.items.length === 0 ? (
          <p className="px-3 py-4 text-xs text-zinc-500">
            No stories found for this category.
          </p>
        ) : (
          active.items.map((item, i) => (
            <a
              key={i}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-zinc-800/50"
            >
              <span className="mt-0.5 shrink-0 text-xs font-bold text-zinc-600">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium leading-snug text-zinc-200 line-clamp-2 group-hover:text-zinc-100">
                  {item.title}
                </p>
                <div className="mt-1 flex items-center gap-2 text-xs text-zinc-600">
                  <span>{item.source}</span>
                  {item.points && <span>{item.points} pts</span>}
                </div>
              </div>
            </a>
          ))
        )}
      </div>

      <div className="px-4 pb-3 pt-1">
        <p className="text-xs text-zinc-600">
          Via Hacker News · updates every 30 min
        </p>
      </div>
    </div>
  );
}
