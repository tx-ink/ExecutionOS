"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Header from "@/components/Header";
import NotesArea from "@/components/NotesArea";
import { getModuleById, CATEGORY_META } from "@/lib/modules";
import {
  getDailyProgress,
  toggleStep,
  toggleModuleComplete,
} from "@/lib/storage";
import type { Module, DailyProgress } from "@/lib/types";

export default function ModulePage() {
  const { id } = useParams<{ id: string }>();
  const [module, setModule] = useState<Module | null>(null);
  const [progress, setProgress] = useState<DailyProgress | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const m = getModuleById(id);
    setModule(m);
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
      <div className="min-h-screen bg-zinc-950">
        <Header />
        <main className="mx-auto max-w-2xl px-4 py-8">
          {!module && mounted ? (
            <p className="text-zinc-400">Module not found.</p>
          ) : (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-4 animate-pulse rounded bg-zinc-800"
                  style={{ width: `${60 + i * 10}%` }}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    );
  }

  const meta = CATEGORY_META[module.category];
  const steps = progress?.stepProgress[module.id] ?? [];
  const stepsCompleted = steps.filter(Boolean).length;
  const allStepsDone = stepsCompleted === module.steps.length;
  const isComplete = progress?.completedModules.includes(module.id) ?? false;
  const stepPct =
    module.steps.length > 0
      ? Math.round((stepsCompleted / module.steps.length) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />

      <main className="mx-auto max-w-2xl px-4 py-8">
        {/* Back */}
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
        >
          ← Back to dashboard
        </Link>

        {/* Module header */}
        <div className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.bgColor} ${meta.color} ${meta.borderColor}`}
            >
              {meta.icon} {module.category}
            </span>
            <span className="text-xs text-zinc-500">{module.time} min</span>
          </div>
          <h1 className="text-xl font-bold text-zinc-100">{module.title}</h1>
          <p className="mt-2 text-sm text-zinc-400">{module.description}</p>
        </div>

        {/* Progress */}
        {stepsCompleted > 0 && (
          <div className="mb-6 rounded-lg border border-zinc-800 bg-zinc-900 p-3">
            <div className="mb-1.5 flex justify-between text-xs text-zinc-500">
              <span>
                {stepsCompleted} of {module.steps.length} steps complete
              </span>
              <span>{stepPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                style={{ width: `${stepPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Steps checklist */}
        <div className="mb-6">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Steps
          </h2>
          <div className="space-y-2">
            {module.steps.map((step, i) => {
              const done = steps[i] ?? false;
              return (
                <label
                  key={i}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-all ${
                    done
                      ? "border-zinc-800/50 bg-zinc-900/40"
                      : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => handleStep(i)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-zinc-600 bg-zinc-800 accent-indigo-500"
                  />
                  <span
                    className={`text-sm leading-relaxed ${
                      done
                        ? "text-zinc-500 line-through"
                        : "text-zinc-200"
                    }`}
                  >
                    {step}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Links */}
        {module.links && module.links.length > 0 && (
          <div className="mb-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Resources
            </h2>
            <div className="space-y-2">
              {module.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100"
                >
                  <span className="text-zinc-600">↗</span>
                  {link.title}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        <div className="mb-6">
          <NotesArea moduleId={module.id} />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleComplete}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
              isComplete
                ? "bg-emerald-500/20 text-emerald-400 hover:bg-zinc-800 hover:text-zinc-300"
                : allStepsDone
                ? "bg-emerald-500 text-white hover:bg-emerald-400"
                : "bg-indigo-600 text-white hover:bg-indigo-500"
            }`}
          >
            {isComplete
              ? "✓ Completed — click to undo"
              : allStepsDone
              ? "Mark Complete ✓"
              : `Mark Complete (${stepsCompleted}/${module.steps.length} steps)`}
          </button>
          <Link
            href={`/focus/${module.id}`}
            className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700"
          >
            ⏱ Focus
          </Link>
        </div>
      </main>
    </div>
  );
}
