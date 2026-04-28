"use client";

import Link from "next/link";
import { CATEGORY_META } from "@/lib/modules";
import type { Module } from "@/lib/types";

interface Props {
  module: Module;
  completed: boolean;
  stepsCompleted: number;
  onComplete: (moduleId: string, complete: boolean) => void;
}

export default function ModuleCard({
  module,
  completed,
  stepsCompleted,
  onComplete,
}: Props) {
  const meta = CATEGORY_META[module.category];
  const stepPercent =
    module.steps.length > 0
      ? Math.round((stepsCompleted / module.steps.length) * 100)
      : 0;

  return (
    <div
      className={`group relative flex flex-col gap-3 rounded-xl border p-5 transition-all duration-200 ${
        completed
          ? "border-zinc-700/50 bg-zinc-900/40 opacity-75"
          : "border-zinc-800 bg-zinc-900 hover:border-zinc-700 hover:bg-zinc-900/80"
      }`}
    >
      {/* Category badge */}
      <div className="flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.bgColor} ${meta.color} ${meta.borderColor}`}
        >
          <span>{meta.icon}</span>
          {module.category}
        </span>
        <span className="text-xs text-zinc-500">{module.time} min</span>
      </div>

      {/* Title */}
      <div>
        <h3
          className={`text-sm font-semibold leading-snug ${
            completed ? "line-through text-zinc-500" : "text-zinc-100"
          }`}
        >
          {module.title}
        </h3>
        <p className="mt-1 text-xs text-zinc-500 line-clamp-2">
          {module.description}
        </p>
      </div>

      {/* Step progress bar */}
      {!completed && stepsCompleted > 0 && (
        <div>
          <div className="mb-1 flex justify-between text-xs text-zinc-500">
            <span>
              {stepsCompleted}/{module.steps.length} steps
            </span>
            <span>{stepPercent}%</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${meta.bgColor.replace("/10", "")} opacity-80`}
              style={{ width: `${stepPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1">
        <Link
          href={`/module/${module.id}`}
          className="flex-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-center text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
        >
          {stepsCompleted > 0 ? "Continue" : "Start"}
        </Link>
        <Link
          href={`/focus/${module.id}`}
          className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-zinc-200"
          title="Focus Mode"
        >
          ⏱ Focus
        </Link>
        <button
          onClick={() => onComplete(module.id, !completed)}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            completed
              ? "bg-emerald-500/20 text-emerald-400 hover:bg-zinc-800 hover:text-zinc-300"
              : "bg-zinc-800 text-zinc-400 hover:bg-emerald-500/20 hover:text-emerald-400"
          }`}
        >
          {completed ? "✓ Done" : "Mark done"}
        </button>
      </div>
    </div>
  );
}
