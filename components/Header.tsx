"use client";

import { GitHubStarButton } from "@/components/ui/github";
import { Kbd } from "@/components/ui/kbd";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  showReset?: boolean;
  onReset?: () => void;
}

const Header = ({ showReset = false, onReset }: HeaderProps) => {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0b0f17]/75 px-4 py-2.5 backdrop-blur-xl shadow-soft">
      {/* Brand mark & wordmark */}
      <button
        type="button"
        onClick={onReset}
        className="group flex items-center gap-2.5 text-left focus-visible:outline-none"
      >
        <motion.div
          whileHover={{ rotate: 8, scale: 1.04 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 via-indigo-500 to-emerald-400 p-[1px] shadow-glow"
        >
          <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#090c12]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4 text-sky-400"
              aria-hidden="true"
            >
              <path
                d="M12 3L14.6 9.4L21 12L14.6 14.6L12 21L9.4 14.6L3 12L9.4 9.4L12 3Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="2" fill="#34d399" />
            </svg>
          </div>
        </motion.div>

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-semibold tracking-tight text-white">
            Synthe
            <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
              seek
            </span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
            <Sparkles className="h-2.5 w-2.5" />
            Llama 4 · Cerebras
          </span>
        </div>
      </button>

      {/* Navigation & Actions */}
      <div className="flex items-center gap-2">
        {showReset && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-sky-400/35 hover:bg-white/[0.08] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5 text-sky-400" />
            <span>New Search</span>
            <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
          </button>
        )}

        <GitHubStarButton />

        <Link
          href="https://x.com/thekishandev"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow @thekishandev on X"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.04] text-zinc-300 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 fill-current"
            aria-hidden="true"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </Link>
      </div>
    </header>
  );
};

export default Header;
