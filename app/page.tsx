"use client";

import Answer from "@/components/Answer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import InputArea from "@/components/InputArea";
import SimilarTopics from "@/components/SimilarTopics";
import Sources from "@/components/Sources";
import { FocusMode } from "@/utils/security";
import { SearchResults } from "@/utils/sharedTypes";
import { CheckCircle2, Globe, Loader2, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import toast from "react-hot-toast";

export default function Home() {
  const [promptValue, setPromptValue] = useState("");
  const [question, setQuestion] = useState("");
  const [focusMode, setFocusMode] = useState<FocusMode>("web");
  const [showResult, setShowResult] = useState(false);

  const [sources, setSources] = useState<SearchResults[]>([]);
  const [isLoadingSources, setIsLoadingSources] = useState(false);

  const [answer, setAnswer] = useState("");
  const [isStreamingAnswer, setIsStreamingAnswer] = useState(false);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const [similarQuestions, setSimilarQuestions] = useState<string[]>([]);
  const [isLoadingSimilar, setIsLoadingSimilar] = useState(false);
  const [activeCitation, setActiveCitation] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const stopGeneration = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsLoadingSources(false);
    setIsStreamingAnswer(false);
    setIsLoadingSimilar(false);
    setLoading(false);
  };

  const handleDisplayResult = async (
    overrideQuestion?: string,
    overrideFocus?: FocusMode
  ) => {
    const queryText = (overrideQuestion ?? promptValue).trim();
    if (!queryText) return;

    const activeFocus = overrideFocus ?? focusMode;

    // Abort any prior in-flight search stream before launching the next
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setShowResult(true);
    setLoading(true);
    setQuestion(queryText);
    setPromptValue("");
    setSources([]);
    setAnswer("");
    setAnswerError(null);
    setSimilarQuestions([]);
    setLatencyMs(null);
    setActiveCitation(null);

    const startedAt = performance.now();

    try {
      await runSearchPipeline(queryText, activeFocus, controller.signal, startedAt);
    } catch (error) {
      if ((error as { name?: string })?.name === "AbortError") {
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : "Unable to complete search right now.";
      setAnswerError(message);
      toast.error(message);
    } finally {
      if (abortRef.current === controller) {
        setIsLoadingSources(false);
        setIsStreamingAnswer(false);
        setIsLoadingSimilar(false);
        setLoading(false);
      }
    }
  };

  async function runSearchPipeline(
    queryText: string,
    activeFocus: FocusMode,
    signal: AbortSignal,
    startedAt: number
  ) {
    setIsLoadingSources(true);
    const sourcesResponse = await fetch("/api/getSources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: queryText, focus: activeFocus }),
      signal,
    });

    let sourcesLocal: SearchResults[] = [];
    if (sourcesResponse.ok) {
      sourcesLocal = (await sourcesResponse.json()) as SearchResults[];
      setSources(sourcesLocal);
    } else {
      const errBody = (await sourcesResponse.json().catch(() => null)) as {
        error?: string;
      } | null;
      setSources([]);
      setIsLoadingSources(false);
      throw new Error(
        errBody?.error || `Source lookup failed (${sourcesResponse.status})`
      );
    }
    setIsLoadingSources(false);

    // Fire follow-up topic generation concurrently without blocking answer stream
    setIsLoadingSimilar(true);
    fetch("/api/getSimilarQuestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: queryText,
        sources: sourcesLocal,
        focus: activeFocus,
      }),
      signal,
    })
      .then(async (res) => {
        if (!res.ok) return [];
        const qs = (await res.json()) as unknown;
        return Array.isArray(qs) ? qs : [];
      })
      .then((qs) => {
        if (!signal.aborted) setSimilarQuestions(qs);
      })
      .catch(() => {
        // Silently degrade follow-up suggestions when aborted or unconfigured
      })
      .finally(() => {
        if (!signal.aborted) setIsLoadingSimilar(false);
      });

    setIsStreamingAnswer(true);
    const answerResponse = await fetch("/api/getAnswer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: queryText,
        sources: sourcesLocal,
        focus: activeFocus,
      }),
      signal,
    });

    if (!answerResponse.ok) {
      const errBody = (await answerResponse.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(
        errBody?.error || `Synthesis failed (${answerResponse.status})`
      );
    }

    const reader = answerResponse.body?.getReader();
    if (!reader) {
      throw new Error("Streaming response body was unavailable.");
    }

    const decoder = new TextDecoder();
    let accumulatedText = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      if (chunk) {
        accumulatedText += chunk;
        setAnswer(accumulatedText);
      }
    }

    setLatencyMs(Math.round(performance.now() - startedAt));
  }

  const reset = () => {
    stopGeneration();
    setShowResult(false);
    setPromptValue("");
    setQuestion("");
    setAnswer("");
    setAnswerError(null);
    setSources([]);
    setSimilarQuestions([]);
    setLatencyMs(null);
    setActiveCitation(null);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between px-4 sm:px-6">
      {/* Floating Header */}
      <div className="sticky top-3 z-50 pt-3">
        <Header showReset={showResult} onReset={reset} />
      </div>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-5xl flex-1 py-6">
        {!showResult ? (
          <Hero
            promptValue={promptValue}
            setPromptValue={setPromptValue}
            focusMode={focusMode}
            setFocusMode={setFocusMode}
            handleDisplayResult={handleDisplayResult}
          />
        ) : (
          <div className="flex flex-col gap-5 pb-44">
            {/* Active Question Banner & Stage Status */}
            <div className="glass-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                <span className="inline-flex items-center gap-1.5 text-sky-300">
                  <Sparkles className="h-3 w-3" />
                  Focus: {focusMode}
                </span>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    {isLoadingSources ? (
                      <Loader2 className="h-3 w-3 animate-spin text-sky-400" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    )}
                    <Globe className="h-3 w-3" />
                    Sources
                  </span>
                  <span className="inline-flex items-center gap-1">
                    {isStreamingAnswer ? (
                      <Loader2 className="h-3 w-3 animate-spin text-indigo-400" />
                    ) : answer ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    ) : null}
                    Synthesis
                  </span>
                </div>
              </div>

              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                {question}
              </h1>
            </div>

            <Sources
              sources={sources}
              isLoading={isLoadingSources}
              activeCitation={activeCitation}
            />

            <Answer
              answer={answer}
              isStreaming={isStreamingAnswer}
              errorMessage={answerError}
              latencyMs={latencyMs}
              sourceCount={sources.length}
              onRetry={() => handleDisplayResult(question, focusMode)}
              onCitationHover={setActiveCitation}
            />

            <SimilarTopics
              similarQuestions={similarQuestions}
              isLoading={isLoadingSimilar}
              handleDisplayResult={(q) => handleDisplayResult(q, focusMode)}
            />

            {/* Sticky Bottom Follow-Up Composer with subtle backdrop fade */}
            <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-[#06070a] via-[#06070a]/90 to-transparent pt-8 pb-4">
              <div className="pointer-events-auto mx-auto max-w-3xl px-4">
                <InputArea
                  promptValue={promptValue}
                  setPromptValue={setPromptValue}
                  focusMode={focusMode}
                  setFocusMode={setFocusMode}
                  handleDisplayResult={handleDisplayResult}
                  disabled={loading}
                  onStop={stopGeneration}
                  compact
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      {!showResult && (
        <div className="pt-2">
          <Footer />
        </div>
      )}
    </div>
  );
}
