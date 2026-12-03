import { Github } from "lucide-react";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] py-4 text-xs text-zinc-500">
      <div className="flex items-center gap-2">
        <span className="font-medium text-zinc-300">Syntheseek</span>
        <span>·</span>
        <span>Exa Neural Search + Cerebras Llama 4 Inference</span>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="https://github.com/thekishandev/Syntheseek"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-zinc-400 transition-colors hover:text-white"
        >
          <Github className="h-3.5 w-3.5" />
          <span>GitHub</span>
        </Link>
        <Link
          href="https://x.com/thekishandev"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-zinc-400 transition-colors hover:text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3 w-3 fill-current"
            aria-hidden="true"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          <span>@thekishandev</span>
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
