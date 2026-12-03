import { getCerebrasModel, isCerebrasConfigured } from "@/utils/clients";
import {
  answerRequestSchema,
  createRateLimiter,
  FocusMode,
  getClientIp,
  getSafeExternalUrl,
} from "@/utils/security";
import { streamText } from "ai";
import { NextResponse } from "next/server";

export const maxDuration = 45;

const limiter = createRateLimiter(30, 60_000);

const FOCUS_STYLE_HINTS: Record<FocusMode, string> = {
  web: "Provide a clear, balanced overview structured for fast reading.",
  deep: "Provide thorough technical depth, tradeoffs, and multi-angle synthesis.",
  code: "Emphasize concrete APIs, architecture patterns, and clean code examples when relevant.",
  academic:
    "Use formal analytical framing, summarize methodologies and caveats carefully, and note consensus vs open questions.",
};

export async function POST(request: Request) {
  const clientIp = getClientIp(request.headers);
  const rate = limiter.check(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before asking again." },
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

  const parsed = answerRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid answer request." },
      { status: 400 }
    );
  }

  if (!isCerebrasConfigured()) {
    return NextResponse.json(
      {
        error:
          "CEREBRAS_API_KEY is not configured on this server. Add it in .env to enable AI answer synthesis.",
      },
      { status: 503 }
    );
  }

  const { question, sources, focus } = parsed.data;

  const safeContexts = sources
    .filter((source) => Boolean(getSafeExternalUrl(source.url)))
    .map(
      (source, index) =>
        `[${index + 1}] Title: ${source.title || source.url}\nURL: ${source.url}\nExcerpt: ${source.content.slice(0, 2000)}`
    )
    .join("\n\n");

  const systemPrompt = `You are Syntheseek, an objective AI research engine powered by Cerebras and Meta Llama.
${FOCUS_STYLE_HINTS[focus]}

Rules:
- Synthesize a clear, concise, expert answer strictly grounded in the numbered sources below.
- Format your response in clean GitHub-Flavored Markdown (short sections, bullet points, comparison tables or fenced code blocks where useful). Never output raw HTML tags.
- Cite supporting claims inline using bracketed source numbers matching the numbered contexts, e.g. [1] or [2]. Do not invent citation numbers outside the provided range.
- If the provided sources do not contain enough information, state clearly what is missing without fabricating facts.
- Stay focused and concise (under 900 words).

<contexts>
${safeContexts || "No external web excerpts provided."}
</contexts>`;

  try {
    const result = streamText({
      model: getCerebrasModel("llama-4-scout-17b-16e-instruct"),
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: question,
        },
      ],
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Error in getAnswer:", error);
    return NextResponse.json(
      { error: "Failed to generate synthesis response from Cerebras." },
      { status: 502 }
    );
  }
}
