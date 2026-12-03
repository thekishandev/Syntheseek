"use client";

import Eyes from "@/components/Eyes";
import InputArea from "@/components/InputArea";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { TextEffect } from "@/components/ui/text-effect";
import { FocusMode } from "@/utils/security";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Cpu,
  GitBranch,
  Globe,
  SearchCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { FC } from "react";

type THeroProps = {
  promptValue: string;
  setPromptValue: (value: string) => void;
  focusMode: FocusMode;
  setFocusMode: (mode: FocusMode) => void;
  handleDisplayResult: (overrideQuestion?: string, overrideFocus?: FocusMode) => void;
};

const STARTER_PROMPTS: Array<{
  title: string;
  focus: FocusMode;
  tag: string;
  icon: typeof Zap;
}> = [
  {
    title: "Compare Cerebras WSE-3 wafer inference vs H100 clusters",
    focus: "deep",
    tag: "Hardware",
    icon: Cpu,
  },
  {
    title: "How does Exa neural search rank semantic embeddings?",
    focus: "academic",
    tag: "Retrieval",
    icon: Globe,
  },
  {
    title: "Best patterns for streaming Markdown citations in Next.js App Router",
    focus: "code",
    tag: "Engineering",
    icon: GitBranch,
  },
  {
    title: "What applications does Llama 4 Scout 17B MoE unlock?",
    focus: "web",
    tag: "Models",
    icon: Sparkles,
  },
];

const ARCHITECTURE_PILLARS = [
  {
    title: "Neural Exa Retrieval",
    description:
      "Queries live web indices with domain-tuned focus modes, extracting clean source text and verified citations.",
    icon: SearchCheck,
    accent: "text-sky-400 bg-sky-400/10 border-sky-400/20",
    spotlight: "rgba(56, 189, 248, 0.14)",
  },
  {
    title: "Sub-Second Cerebras Stream",
    description:
      "Synthesizes multi-source answers with Llama 4 Scout 17B streamed cleanly as structured GitHub-Flavored Markdown.",
    icon: Zap,
    accent: "text-indigo-400 bg-indigo-400/10 border-indigo-400/20",
    spotlight: "rgba(129, 140, 248, 0.14)",
  },
  {
    title: "Adaptive Follow-Up Graph",
    description:
      "Generates standalone SHA-256 cached follow-up questions with Llama 3.1 8B so deep research threads stay cohesive.",
    icon: Sparkles,
    accent: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    spotlight: "rgba(52, 211, 153, 0.14)",
  },
];

const Hero: FC<THeroProps> = ({
  promptValue,
  setPromptValue,
  focusMode,
  setFocusMode,
  handleDisplayResult,
}) => {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-center px-2 pt-4 pb-8 sm:pt-8">
      {/* Mascot + Model Telemetry Pill */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-full bg-gradient-to-tr from-sky-500/25 via-indigo-500/15 to-emerald-500/25 blur-xl"
          />
          <Eyes
            className="relative border-white/15 bg-[#0e131d]/90"
            size={56}
          />
        </div>

        <a
          href="https://cerebras.ai/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-sky-400/35 hover:text-white"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span>Powered by Cerebras AI · Llama 4 Scout + Exa Neural Search</span>
        </a>
      </motion.div>

      {/* Motion-Primitives style blur-fade headline */}
      <div className="mt-5 max-w-3xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl leading-[1.12]">
          <TextEffect
            text="Search at the Speed of Thought"
            highlightWords={["Speed", "of", "Thought"]}
          />
        </h1>
        <p className="mx-auto mt-3.5 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400">
          Ask complex technical or research questions. Syntheseek retrieves live
          web sources, synthesizes verified answers token-by-token, and links
          every claim cleanly.
        </p>
      </div>

      {/* Expressive SmoothUI-inspired AI Search Composer */}
      <div className="mt-7 w-full max-w-3xl">
        <InputArea
          promptValue={promptValue}
          setPromptValue={setPromptValue}
          focusMode={focusMode}
          setFocusMode={setFocusMode}
          handleDisplayResult={handleDisplayResult}
        />
      </div>

      {/* Quick Starter Prompt Chips */}
      <div className="mt-5 grid w-full max-w-3xl grid-cols-1 gap-2 sm:grid-cols-2">
        {STARTER_PROMPTS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => {
                setPromptValue(item.title);
                setFocusMode(item.focus);
                handleDisplayResult(item.title, item.focus);
              }}
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5 text-left transition-all duration-200 hover:border-sky-400/35 hover:bg-white/[0.05]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0 text-sky-400/90 transition-transform group-hover:scale-110" />
                <span className="truncate text-xs sm:text-[13px] text-zinc-300 group-hover:text-white">
                  {item.title}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                  {item.tag}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-300" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Spotlight Bento Pillars */}
      <div className="mt-8 grid w-full max-w-4xl grid-cols-1 gap-3.5 sm:grid-cols-3">
        {ARCHITECTURE_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <SpotlightCard
              key={pillar.title}
              spotlightColor={pillar.spotlight}
              className="p-4"
            >
              <div
                className={`mb-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border ${pillar.accent}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold text-white">
                {pillar.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                {pillar.description}
              </p>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
};

export default Hero;
