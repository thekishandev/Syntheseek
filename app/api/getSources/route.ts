import { getExaClient, isExaConfigured } from "@/utils/clients";
import {
  createRateLimiter,
  extractHostname,
  FocusMode,
  getClientIp,
  getSafeExternalUrl,
  sourceQuerySchema,
} from "@/utils/security";
import { SearchResults } from "@/utils/sharedTypes";
import { NextResponse } from "next/server";

const EXCLUDED_SITES = ["youtube.com", "nytimes.com", "x.com"];
const limiter = createRateLimiter(30, 60_000);

const FOCUS_DOMAINS: Partial<Record<FocusMode, string[]>> = {
  code: [
    "github.com",
    "developer.mozilla.org",
    "nextjs.org",
    "react.dev",
    "typescriptlang.org",
    "stackoverflow.com",
    "docs.python.org",
  ],
  academic: [
    "arxiv.org",
    "nature.com",
    "ieee.org",
    "acm.org",
    "pubmed.ncbi.nlm.nih.gov",
    "wikipedia.org",
  ],
};

export async function POST(request: Request) {
  const clientIp = getClientIp(request.headers);
  const rate = limiter.check(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before searching again." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = sourceQuerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid search query." },
      { status: 400 }
    );
  }

  if (!isExaConfigured()) {
    return NextResponse.json(
      {
        error:
          "EXA_API_KEY is not configured on this server. Add it in .env to enable live neural web search.",
      },
      { status: 503 }
    );
  }

  const { question, focus } = parsed.data;
  const includeDomains = FOCUS_DOMAINS[focus];

  try {
    const exa = getExaClient();
    const response = await exa.searchAndContents(question, {
      numResults: focus === "deep" ? 9 : 6,
      type: "auto",
      ...(includeDomains ? { includeDomains } : { excludeDomains: EXCLUDED_SITES }),
    });

    const results: SearchResults[] = response.results
      .map((result) => {
        const safeUrl = getSafeExternalUrl(result.url);
        if (!safeUrl) return null;
        return {
          title: result.title?.trim() || extractHostname(safeUrl),
          url: safeUrl,
          hostname: extractHostname(safeUrl),
          content: (result.text || "").slice(0, 4000),
        } satisfies SearchResults;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return NextResponse.json(results);
  } catch (error) {
    console.error("Exa search error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve web sources from Exa." },
      { status: 502 }
    );
  }
}
