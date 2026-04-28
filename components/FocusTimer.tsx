"use client";

import { useEffect, useRef, useState } from "react";

const PRESETS = [
  { label: "25 min", seconds: 25 * 60 },
  { label: "45 min", seconds: 45 * 60 },
  { label: "10 min", seconds: 10 * 60 },
];

export default function FocusTimer() {
  const [preset, setPreset] = useState(0);
  const [remaining, setRemaining] = useState(PRESETS[0].seconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = PRESETS[preset].seconds;
  const pct = ((total - remaining) / total) * 100;
  const mins = Math.floor(remaining / 60)
    .toString()
    .padStart(2, "0");
  const secs = (remaining % 60).toString().padStart(2, "0");

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining((r) => {
          if (r <= 1) {
            clearInterval(intervalRef.current!);
            setRunning(false);
            if (typeof window !== "undefined" && "Notification" in window) {
              Notification.requestPermission().then((p) => {
                if (p === "granted") {
                  new Notification("Focus session complete!", {
                    body: "Time to take a break.",
                  });
                }
              });
            }
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  function selectPreset(i: number) {
    setRunning(false);
    setPreset(i);
    setRemaining(PRESETS[i].seconds);
  }

  function reset() {
    setRunning(false);
    setRemaining(PRESETS[preset].seconds);
  }

  const circumference = 2 * Math.PI * 54;
  const offset = circumference * (1 - pct / 100);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* SVG ring timer */}
      <div className="relative">
        <svg width="128" height="128" className="-rotate-90">
          <circle
            cx="64"
            cy="64"
            r="54"
            fill="none"
            stroke="#27272a"
            strokeWidth="6"
          />
          <circle
            cx="64"
            cy="64"
            r="54"
            fill="none"
            stroke={remaining === 0 ? "#22c55e" : "#6366f1"}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums text-zinc-100">
            {mins}:{secs}
          </span>
          {remaining === 0 && (
            <span className="text-xs font-medium text-emerald-400">Done!</span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <button
          onClick={() => setRunning((r) => !r)}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            running
              ? "bg-zinc-700 text-zinc-200 hover:bg-zinc-600"
              : "bg-indigo-600 text-white hover:bg-indigo-500"
          }`}
        >
          {running ? "Pause" : remaining === 0 ? "Restart" : "Start"}
        </button>
        <button
          onClick={reset}
          className="rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-400 transition-colors hover:bg-zinc-700"
        >
          Reset
        </button>
      </div>

      {/* Preset pills */}
      <div className="flex gap-1">
        {PRESETS.map((p, i) => (
          <button
            key={p.label}
            onClick={() => selectPreset(i)}
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
              preset === i
                ? "bg-zinc-700 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
