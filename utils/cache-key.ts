import { createHash } from "node:crypto";

export function buildSimilarCacheKey(
  question: string,
  sourcesContext: string
): string {
  return createHash("sha256")
    .update(`${question}::${sourcesContext}`)
    .digest("hex");
}
