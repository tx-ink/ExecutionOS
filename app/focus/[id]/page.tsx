"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import FocusTimer from "@/components/FocusTimer";
import { getModuleById, CATEGORY_META } from "@/lib/modules";
import {
  getDailyProgress,
  toggleStep,
  toggleModuleComplete,
} from "@/lib/storage";
import type { Module, DailyProgress } from "@/lib/types";

export default function FocusPage() {
  const { id } = useParams<{ id: string }>();
  const [module, setModule] = useState<Module | null>(null);
  const [progress, setProgress] = useState<DailyProgress | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setModule(getModuleById(id));
    setProgress(getDailyProgress());
    setMounted(true);
  }, [id]);

  function handleStep(stepIndex: number) {
    if (!module) return;
    const steps = progress?.stepProgress[module.id] ?? [];
    const current = steps[stepIndex] ?? false;
    const updated = toggleStep(module.id, stepIndex, !current);
    setProgress(updated);
  }

  function handleComplete() {
    if (!module) return;
    const isComplete = progress?.completedModules.includes(module.id) ?? false;
    const updated = toggleModuleComplete(module.id, !isComplete);
    setProgress(updated);
  }

  if (!mounted || !module) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-indigo-500" />
        </div>
      </div>
    );
  }

  const meta = CATEGORY_META[module.category];
  const steps = progress?.stepProgress[module.id] ?? [];
  const stepsCompleted = steps.filter(Boolean).length;
  const isComplete = progress?.completedModules.includes(module.id) ?? false;

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Minimal top bar */}
      <div className="flex items-center justify-between border-b border-zinc-800/60 px-6 py-3">
        <span className="text-sm font-semibold text-zinc-500">
          Focus Mode
        </span>
        <Link
          href={`/module/${module.id}`}
          className="text-xs text-zinc-600 transition-colors hover:text-zinc-400"
        >
          Exit ✕
        </Link>
      </div>

      <main className="mx-auto max-w-lg px-6 py-10">
        {/* Module title */}
        <div className="mb-8 text-center">
          <span
            className={`mb-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.bgColor} ${meta.color} ${meta.borderColor}`}
          >
            {meta.icon} {module.category}
          </span>
          <h1 className="text-lg font-bold text-zinc-100">{module.title}</h1>
          <p className="mt-1 text-xs text-zinc-500">{module.time} min estimated</p>
        </div>

        {/* Timer */}
        <div className="mb-10 flex justify-center">
          <FocusTimer />
        </div>

        {/* Steps */}
        <div>
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-zinc-600">
            {stepsCompleted}/{module.steps.length} steps
          </p>
          <div className="space-y-2">
            {module.steps.map((step, i) => {
              const done = steps[i] ?? false;
              return (
                <label
                  key={i}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg p-3 transition-all ${
                    done
                      ? "opacity-40"
                      : "hover:bg-zinc-900"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => handleStep(i)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-indigo-500"
                  />
                  <span
                    className={`text-sm leading-relaxed ${
                      done ? "line-through text-zinc-600" : "text-zinc-300"
                    }`}
                  >
                    {step}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Done button */}
        <div className="mt-10 text-center">
          <button
            onClick={handleComplete}
            className={`rounded-xl px-8 py-3 text-sm font-semibold transition-all ${
              isComplete
                ? "bg-emerald-500/20 text-emerald-400 hover:bg-zinc-800 hover:text-zinc-300"
                : "bg-emerald-500 text-white hover:bg-emerald-400"
            }`}
          >
            {isComplete ? "✓ Done — click to undo" : "Mark Complete"}
          </button>
        </div>
      </main>
    </div>
  );
}
