"use client";

import { cn } from "@/utils/utils";
import { motion } from "framer-motion";

interface TextEffectProps {
  text: string;
  highlightWords?: string[];
  className?: string;
}

/**
 * Motion-inspired staggered blur-fade word animation with optional accent gradient highlights.
 */
export function TextEffect({
  text,
  highlightWords = [],
  className,
}: TextEffectProps) {
  const words = text.split(" ");

  return (
    <span className={cn("inline-flex flex-wrap justify-center gap-x-[0.26em]", className)}>
      {words.map((word, index) => {
        const cleanWord = word.replace(/[.,!?]/g, "");
        const isHighlighted = highlightWords.includes(cleanWord);

        return (
          <motion.span
            key={`${word}-${index}`}
            initial={{ opacity: 0, y: 12, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.42,
              delay: index * 0.055,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              "inline-block",
              isHighlighted
                ? "bg-gradient-to-r from-sky-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent"
                : "text-white"
            )}
          >
            {word}
          </motion.span>
        );
      })}
    </span>
  );
}
