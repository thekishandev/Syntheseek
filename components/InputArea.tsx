"use client";

import { Kbd } from "@/components/ui/kbd";
import { FocusMode } from "@/utils/security";
import { cn } from "@/utils/utils";
import {
  ArrowUp,
  Code2,
  Globe,
  GraduationCap,
  Loader2,
  Sparkles,
  Square,
} from "lucide-react";
import { FC, KeyboardEvent, useEffect, useRef } from "react";

type TInputAreaProps = {
  promptValue: string;
  setPromptValue: (value: string) => void;
  handleDisplayResult: (overrideQuestion?: string, overrideFocus?: FocusMode) => void;
  focusMode: FocusMode;
  setFocusMode: (mode: FocusMode) => void;
  disabled?: boolean;
  onStop?: () => void;
  compact?: boolean;
};

const FOCUS_OPTIONS: Array<{
  id: FocusMode;
  label: string;
  icon: typeof Globe;
}> = [
  { id: "web", label: "All Web", icon: Globe },
  { id: "deep", label: "Deep Research", icon: Sparkles },
  { id: "code", label: "Code & Docs", icon: Code2 },
  { id: "academic", label: "Academic", icon: GraduationCap },
];

const InputArea: FC<TInputAreaProps> = ({
  promptValue,
  setPromptValue,
  handleDisplayResult,
  focusMode,
  setFocusMode,
  disabled = false,
  onStop,
  compact = false,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height cleanly as prompt expands
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, compact ? 110 : 168)}px`;
  }, [promptValue, compact]);

  // Global Cmd/Ctrl+K or '/' shortcut focuses composer quickly
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        textareaRef.current?.focus();
      } else if (
        e.key === "/" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "INPUT"
      ) {
        e.preventDefault();
        textareaRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const submitForm = () => {
    if (disabled || !promptValue.trim()) return;
    handleDisplayResult();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitForm();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitForm();
      }}
      className="group relative w-full rounded-2xl p-[1px] transition-all duration-300 bg-gradient-to-b from-white/[0.15] via-white/[0.06] to-white/[0.08] focus-within:from-sky-400/50 focus-within:via-indigo-400/35 focus-within:to-emerald-400/45 shadow-soft focus-within:shadow-glow"
    >
      <div className="rounded-[15px] bg-[#0b0f17]/95 px-4 pt-3.5 pb-2.5 backdrop-blur-2xl">
        <textarea
          ref={textareaRef}
          rows={compact ? 1 : 2}
          placeholder="Ask anything — Syntheseek searches the web and cites sources in real time..."
          className="w-full resize-none bg-transparent text-[15px] sm:text-base font-normal leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:outline-none disabled:opacity-60"
          disabled={disabled}
          value={promptValue}
          onChange={(e) => setPromptValue(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Search query"
        />

        {/* SmoothUI-style composer toolbar */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Search focus mode"
          >
            {FOCUS_OPTIONS.map(({ id, label, icon: Icon }) => {
              const active = focusMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFocusMode(id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-150",
                    active
                      ? "bg-sky-500/15 text-sky-300 border border-sky-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-zinc-500">
              <Kbd>Enter ↵</Kbd>
              <span>to search</span>
            </span>

            {disabled && onStop ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generation"
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/25"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={disabled || !promptValue.trim()}
                aria-label="Run AI search"
                className="relative inline-flex h-8 items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400 px-3.5 text-xs font-semibold text-zinc-950 shadow-glow transition-all duration-200 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {disabled ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowUp className="h-3.5 w-3.5 stroke-[2.5]" />
                )}
                <span>Synthesize</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};

export default InputArea;
