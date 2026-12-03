"use client";

import { NumberTicker } from "@/components/ui/number-tracker";
import { Github, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function GitHubStarButton() {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchStars() {
      try {
        const res = await fetch(
          "https://api.github.com/repos/thekishandev/Syntheseek",
          { signal: AbortSignal.timeout(4000) }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { stargazers_count?: unknown };
        if (active && typeof data.stargazers_count === "number") {
          setStars(data.stargazers_count);
        }
      } catch {
        // Keep clean offline/rate-limit fallback label without spurious console noise
      }
    }

    fetchStars();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Link
      href="https://github.com/thekishandev/Syntheseek"
      target="_blank"
      rel="noopener noreferrer"
      className="group relative inline-flex h-9 items-center gap-2 overflow-hidden rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 text-xs font-medium text-zinc-200 transition-all duration-200 hover:border-sky-400/35 hover:bg-white/[0.08] hover:text-white"
    >
      <Github className="h-3.5 w-3.5 text-zinc-300 transition-colors group-hover:text-white" />
      <span>Star</span>
      {stars !== null && stars > 0 && (
        <span className="inline-flex items-center gap-1 border-l border-white/10 pl-2 text-zinc-300">
          <Star className="h-3 w-3 fill-amber-400/80 text-amber-400" />
          <NumberTicker value={stars} className="text-xs font-medium text-zinc-200" />
        </span>
      )}
    </Link>
  );
}
