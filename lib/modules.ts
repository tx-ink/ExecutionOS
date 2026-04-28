import modulesData from "@/data/modules.json";
import type { Module, Category } from "./types";

const allModules = modulesData as Record<Category, Module[]>;

export function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getDailyModules(date?: Date): Module[] {
  const d = date || new Date();
  const dayIndex = getDayOfYear(d);

  return (Object.keys(allModules) as Category[]).map((category) => {
    const mods = allModules[category];
    return mods[dayIndex % mods.length];
  });
}

export function getModuleById(id: string): Module | null {
  for (const category of Object.keys(allModules) as Category[]) {
    const found = allModules[category].find((m) => m.id === id);
    if (found) return found;
  }
  return null;
}

export function getAllModules(): Module[] {
  return (Object.keys(allModules) as Category[]).flatMap(
    (category) => allModules[category]
  );
}

export const CATEGORY_META: Record<
  Category,
  { color: string; bgColor: string; borderColor: string; icon: string }
> = {
  AI: {
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/10",
    borderColor: "border-indigo-500/20",
    icon: "⚡",
  },
  Shapr3D: {
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/20",
    icon: "◈",
  },
  "3D Printing": {
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20",
    icon: "◉",
  },
  "3D Modeling": {
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20",
    icon: "◈",
  },
};
