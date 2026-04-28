import { NextResponse } from "next/server";
import type { NewsItem, NewsSection } from "@/lib/types";

interface HNStory {
  objectID: string;
  title: string;
  url?: string;
  points: number;
  author: string;
}

interface AlgoliaResponse {
  hits: HNStory[];
}

const CATEGORIES = [
  {
    category: "AI / LLMs / Agents",
    icon: "⚡",
    queries: ["artificial intelligence LLM agents", "OpenAI Anthropic Claude GPT"],
  },
  {
    category: "3D Printing",
    icon: "◉",
    queries: ["3D printing additive manufacturing filament"],
  },
  {
    category: "3D Modeling & Design",
    icon: "◈",
    queries: ["Blender CAD 3D modeling Fusion 360 design"],
  },
  {
    category: "Tech / SaaS",
    icon: "◆",
    queries: ["SaaS startup developer tools productivity"],
  },
];

async function fetchHNStories(query: string): Promise<NewsItem[]> {
  const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=8&minPoints=10`;

  try {
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) return [];
    const data: AlgoliaResponse = await res.json();
    return data.hits
      .filter((h) => h.title && (h.url || h.objectID))
      .slice(0, 5)
      .map((h) => ({
        title: h.title,
        url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
        source: "Hacker News",
        points: h.points,
      }));
  } catch {
    return [];
  }
}

function dedupeByTitle(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.title.toLowerCase().slice(0, 50);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function GET() {
  const sections: NewsSection[] = await Promise.all(
    CATEGORIES.map(async ({ category, icon, queries }) => {
      const results = await Promise.all(queries.map(fetchHNStories));
      const items = dedupeByTitle(results.flat()).slice(0, 5);
      return { category, icon, items };
    })
  );

  return NextResponse.json(sections, {
    headers: { "Cache-Control": "s-maxage=1800, stale-while-revalidate=3600" },
  });
}
