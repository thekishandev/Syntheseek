import { cn } from "@/utils/utils";
import React from "react";

export function Kbd({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        "inline-flex items-center justify-center rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-zinc-300 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]",
        className
      )}
    >
      {children}
    </kbd>
  );
}
