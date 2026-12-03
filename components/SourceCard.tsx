"use client";

import { extractHostname, getSafeExternalUrl } from "@/utils/security";
import { SearchResults } from "@/utils/sharedTypes";
import { ArrowUpRight, Globe } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface SourceCardProps {
  source: SearchResults;
  index: number;
  highlighted?: boolean;
}

const SourceCard = ({
  source,
  index,
  highlighted = false,
}: SourceCardProps) => {
  const [imgFailed, setImgFailed] = useState(false);
  const safeHref = getSafeExternalUrl(source.url);
  const hostname = source.hostname || extractHostname(source.url);

  const cardInner = (
    <div
      id={`source-${index + 1}`}
      className={`group flex h-full items-start gap-3 rounded-xl border p-3 transition-all duration-200 ${
        highlighted
          ? "border-sky-400/60 bg-sky-500/10 shadow-glow"
          : "border-white/[0.08] bg-white/[0.03] hover:border-sky-400/35 hover:bg-white/[0.055]"
      }`}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#080b11]">
        {!imgFailed && safeHref ? (
          <Image
            unoptimized
            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(
              hostname
            )}&sz=128`}
            alt={hostname}
            width={20}
            height={20}
            className="h-4 w-4 rounded-sm"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <Globe className="h-4 w-4 text-zinc-400" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
            <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded bg-sky-400/15 px-1 font-mono text-[10px] font-semibold text-sky-300">
              {index + 1}
            </span>
            <span className="truncate">{hostname}</span>
          </span>
          {safeHref && (
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-300" />
          )}
        </div>

        <h4 className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-zinc-100 group-hover:text-white">
          {source.title || hostname}
        </h4>
      </div>
    </div>
  );

  if (!safeHref) return cardInner;

  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className="block h-full focus-visible:outline-none"
    >
      {cardInner}
    </a>
  );
};

export default SourceCard;
