export type Category = "AI" | "Shapr3D" | "3D Printing" | "3D Modeling";

export interface ModuleLink {
  title: string;
  url: string;
}

export interface Module {
  id: string;
  category: Category;
  title: string;
  description: string;
  steps: string[];
  time: number; // minutes
  links?: ModuleLink[];
  tags: string[];
  youtubeId?: string;
}

export interface DailyProgress {
  date: string;
  completedModules: string[];
  stepProgress: Record<string, boolean[]>;
  notes: Record<string, string>;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  totalModulesCompleted: number;
  history: Record<string, string[]>; // date -> completed module IDs
}

export interface NewsItem {
  title: string;
  url: string;
  source: string;
  points?: number;
}

export interface NewsSection {
  category: string;
  icon: string;
  items: NewsItem[];
}
