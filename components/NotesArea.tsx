"use client";

import { useEffect, useState } from "react";
import { getDailyProgress, saveNote } from "@/lib/storage";

interface Props {
  moduleId: string;
}

export default function NotesArea({ moduleId }: Props) {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const progress = getDailyProgress();
    setText(progress.notes[moduleId] ?? "");
  }, [moduleId]);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 2000);
    return () => clearTimeout(t);
  }, [saved]);

  function handleChange(val: string) {
    setText(val);
    saveNote(moduleId, val);
    setSaved(true);
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-xs font-medium text-zinc-400">
          Quick Notes
        </label>
        {saved && (
          <span className="text-xs text-emerald-400">Saved</span>
        )}
      </div>
      <textarea
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Jot down key insights, questions, or next steps…"
        rows={4}
        className="w-full resize-none rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-200 placeholder-zinc-600 transition-colors focus:border-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-700"
      />
    </div>
  );
}
