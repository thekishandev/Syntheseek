import { ArrowUpRight, CornerDownRight, Sparkles } from "lucide-react";

interface SimilarTopicsProps {
  similarQuestions: string[];
  isLoading: boolean;
  handleDisplayResult: (item: string) => void;
}

const SimilarTopics = ({
  similarQuestions,
  isLoading,
  handleDisplayResult,
}: SimilarTopicsProps) => {
  if (!isLoading && similarQuestions.length === 0) {
    return null;
  }

  return (
    <section className="glass-card p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
          Follow-Up Questions
        </h3>
      </div>

      {isLoading && similarQuestions.length === 0 ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-11 w-full animate-pulse rounded-xl border border-white/[0.05] bg-white/[0.04]"
            />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.02]">
          {similarQuestions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleDisplayResult(item)}
              className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.05]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <CornerDownRight className="h-4 w-4 shrink-0 text-emerald-400/80 transition-transform group-hover:translate-x-0.5" />
                <span className="truncate text-sm text-zinc-200 group-hover:text-white">
                  {item}
                </span>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-300" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default SimilarTopics;
