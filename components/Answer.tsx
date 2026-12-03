"use client";

import { getSafeExternalUrl } from "@/utils/security";
import {
  AlertCircle,
  Check,
  Copy,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import React, { ReactNode, useState } from "react";
import toast from "react-hot-toast";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface AnswerProps {
  answer: string;
  isStreaming: boolean;
  errorMessage?: string | null;
  latencyMs?: number | null;
  sourceCount: number;
  onRetry?: () => void;
  onCitationHover?: (citationNumber: number | null) => void;
}

function renderWithCitations(
  children: ReactNode,
  sourceCount: number,
  onCitationHover?: (n: number | null) => void
): ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child !== "string") return child;

    const parts = child.split(/(\[\d{1,2}\])/g);
    if (parts.length === 1) return child;

    return parts.map((part, idx) => {
      const match = /^\[(\d{1,2})\]$/.exec(part);
      if (!match) return part;

      const num = Number(match[1]);
      if (num < 1 || num > Math.max(sourceCount, 12)) {
        return part;
      }

      return (
        <button
          key={`${part}-${idx}`}
          type="button"
          onMouseEnter={() => onCitationHover?.(num)}
          onMouseLeave={() => onCitationHover?.(null)}
          onClick={() => {
            onCitationHover?.(num);
            document
              .getElementById(`source-${num}`)
              ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }}
          className="mx-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-md border border-sky-400/30 bg-sky-500/15 px-1 align-baseline font-mono text-[10px] font-semibold text-sky-300 transition-colors hover:bg-sky-500/30 hover:text-white"
          title={`Jump to source [${num}]`}
        >
          {num}
        </button>
      );
    });
  });
}

export default function Answer({
  answer,
  isStreaming,
  errorMessage = null,
  latencyMs = null,
  sourceCount,
  onRetry,
  onCitationHover,
}: AnswerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!answer.trim()) return;
    try {
      await navigator.clipboard.writeText(answer.trim());
      setCopied(true);
      toast.success("Synthesized Markdown copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Clipboard access denied");
    }
  };

  return (
    <section className="glass-card p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-400/25 bg-indigo-500/15 text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-100">
              Synthesized Answer
            </h3>
            <p className="text-[11px] text-zinc-400">
              {isStreaming ? (
                <span className="inline-flex items-center gap-1.5 text-sky-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                  Streaming via Cerebras Llama 4 Scout
                </span>
              ) : latencyMs ? (
                <span>
                  Cerebras Llama 4 Scout · {(latencyMs / 1000).toFixed(2)}s
                </span>
              ) : (
                <span>Cerebras Llama 4 Scout</span>
              )}
            </p>
          </div>
        </div>

        {answer && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
      </div>

      {errorMessage ? (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-sm text-amber-100 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-medium text-amber-200">{errorMessage}</p>
              <p className="mt-1 text-xs text-amber-200/75">
                Ensure <code className="font-mono">EXA_API_KEY</code> and{" "}
                <code className="font-mono">CEREBRAS_API_KEY</code> are set in{" "}
                <code className="font-mono">.env</code>.
              </p>
            </div>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-300/30 bg-amber-400/15 px-3 py-1.5 text-xs font-medium text-amber-100 hover:bg-amber-400/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : answer ? (
        <div className="prose max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) => {
                const safe = getSafeExternalUrl(href);
                if (!safe) return <span>{children}</span>;
                return (
                  <a href={safe} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                );
              },
              p: ({ children }) => (
                <p>{renderWithCitations(children, sourceCount, onCitationHover)}</p>
              ),
              li: ({ children }) => (
                <li>{renderWithCitations(children, sourceCount, onCitationHover)}</li>
              ),
              td: ({ children }) => (
                <td>{renderWithCitations(children, sourceCount, onCitationHover)}</td>
              ),
            }}
          >
            {answer}
          </ReactMarkdown>
          {isStreaming && (
            <span className="ml-1 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-sky-400 align-middle" />
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="h-4 w-11/12 animate-pulse rounded-md bg-white/[0.08]" />
          <div className="h-4 w-full animate-pulse rounded-md bg-white/[0.07]" />
          <div className="h-4 w-4/5 animate-pulse rounded-md bg-white/[0.06]" />
          <div className="h-4 w-9/12 animate-pulse rounded-md bg-white/[0.05]" />
        </div>
      )}
    </section>
  );
}
