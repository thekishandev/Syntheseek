import { SearchResults } from "@/utils/sharedTypes";
import { Globe } from "lucide-react";
import SourceCard from "./SourceCard";

interface SourcesProps {
  sources: SearchResults[];
  isLoading: boolean;
  activeCitation?: number | null;
}

export default function Sources({
  sources,
  isLoading,
  activeCitation = null,
}: SourcesProps) {
  return (
    <section className="glass-card p-4 sm:p-5">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-400/20 bg-sky-400/10 text-sky-400">
            <Globe className="h-3.5 w-3.5" />
          </div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
            Retrieved Sources
          </h3>
        </div>
        {!isLoading && sources.length > 0 && (
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-zinc-400">
            {sources.length} indexed
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[72px] animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.04]"
            />
          ))}
        </div>
      ) : sources.length > 0 ? (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {sources.map((source, idx) => (
            <SourceCard
              key={`${source.url}-${idx}`}
              source={source}
              index={idx}
              highlighted={activeCitation === idx + 1}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-zinc-400">
          No external web sources matched or live Exa search is unavailable.
        </p>
      )}
    </section>
  );
}
