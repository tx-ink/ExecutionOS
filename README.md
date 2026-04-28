# ExecutionOS — Learning Hub

A personal daily learning dashboard for focused skill development. Minimal, fast, dark by default.

## Features

- **Daily Dashboard** — 4 learning tracks with today's module, progress bar, and streak counter
- **Module Pages** — Checklist-style steps, resources, and quick notes per module
- **Focus Mode** — Distraction-free view with a Pomodoro timer (25/45/10 min presets)
- **Daily News Briefing** — Live stories from Hacker News across AI, 3D Printing, Modeling, and Tech
- **Progress Tracking** — Streak counter, weekly heatmap, category breakdown, 14-day history
- **Zero setup** — All progress saved in `localStorage`, no database or account required

## Learning Tracks

| Track | Focus |
|-------|-------|
| **AI** | Agents, prompt engineering, RAG, automation, SaaS |
| **Shapr3D** | 3D modeling, sketching, assemblies, print-ready exports |
| **3D Printing** | FDM fundamentals, slicer settings, materials, finishing |
| **3D Modeling** | Blender, Fusion 360, sculpting, materials, rendering |

Modules rotate daily — a new module per track every day.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

No environment variables required for the base app.

## Optional Configuration

Copy `.env.example` to `.env.local` to enable optional features:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
|----------|---------|
| `OPENAI_API_KEY` | AI-summarized news headlines |
| `NEXT_PUBLIC_SUPABASE_URL` | Cloud persistence across devices |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Cloud persistence across devices |

## Adding Modules

Edit `data/modules.json`. Each category is an array of modules:

```json
{
  "AI": [
    {
      "id": "ai-008",
      "category": "AI",
      "title": "Your module title",
      "description": "What you'll learn and why it matters.",
      "steps": ["Step 1", "Step 2", "Step 3"],
      "time": 30,
      "tags": ["tag1", "tag2"],
      "links": [{ "title": "Resource", "url": "https://..." }]
    }
  ]
}
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Persistence**: localStorage (no DB required)
- **News**: Hacker News Algolia API (free, no key)
- **Deployment**: Vercel-ready
