import { getCerebrasClient, isCerebrasConfigured } from "@/utils/clients";
import { buildSimilarCacheKey } from "@/utils/cache-key";
import {
  answerRequestSchema,
  createRateLimiter,
  getClientIp,
} from "@/utils/security";
import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";

const limiter = createRateLimiter(40, 60_000);

async function fetchSimilarQuestionsFromModel(
  _cacheKey: string,
  question: string,
  sourcesContext: string
): Promise<string[]> {
  const cerebras = getCerebrasClient();
  const completion = await cerebras.chat.completions.create({
    model: "llama3.1-8b",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `Generate 3 concise standalone follow-up search questions based on the user's question and source excerpts. Each follow-up question must be under 20 words, include concrete entity names (no vague "it" or "the project"), match the user's language, and never repeat the original question. Return strict JSON: {"questions": ["...", "...", "..."]}.`,
      },
      {
        role: "user",
        content: `Original question: ${question}\n\n${
          sourcesContext ? `Search results:\n${sourcesContext}` : ""
        }`,
      },
    ],
  });

  const choices = (
    completion as { choices?: Array<{ message?: { content?: string } }> }
  )?.choices;
  const raw = choices?.[0]?.message?.content || '{"questions": []}';

  const parsed = JSON.parse(raw) as { questions?: unknown };
  if (!Array.isArray(parsed.questions)) return [];

  return parsed.questions
    .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
    .map((q) => q.trim())
    .slice(0, 3);
}

const getCachedSimilarQuestions = unstable_cache(
  fetchSimilarQuestionsFromModel,
  ["syntheseek-similar-questions-v2"],
  {
    revalidate: 3600,
    tags: ["similar-questions"],
  }
);

export async function POST(request: Request) {
  const clientIp = getClientIp(request.headers);
  const rate = limiter.check(clientIp);
  if (!rate.allowed) {
    return NextResponse.json([], { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json([], { status: 400 });
  }

  const parsed = answerRequestSchema.safeParse(body);
  if (!parsed.success || !isCerebrasConfigured()) {
    return NextResponse.json([]);
  }

  const { question, sources } = parsed.data;
  const sourcesContext = sources
    .slice(0, 6)
    .map(
      (s) =>
        `Title: ${s.title || s.url}\nExcerpt: ${s.content.slice(0, 400)}`
    )
    .join("\n\n");

  const cacheKey = buildSimilarCacheKey(question, sourcesContext);

  try {
    const questions = await getCachedSimilarQuestions(
      cacheKey,
      question,
      sourcesContext
    );
    return NextResponse.json(questions);
  } catch (error) {
    console.error("Error generating similar questions:", error);
    return NextResponse.json([]);
  }
}
