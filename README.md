<div align="center">

# Syntheseek

**Real-time AI web search engine pairing Exa neural retrieval with Cerebras Llama 4 streaming synthesis and citation-linked Markdown answers.**

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Exa](https://img.shields.io/badge/Search-Exa.ai-0EA5E9)](https://exa.ai/)
[![Cerebras](https://img.shields.io/badge/Inference-Cerebras_Llama_4-10B981)](https://cerebras.ai/)
[![Docker](https://img.shields.io/badge/Docker-Node_20_Alpine-2496ED?logo=docker&logoColor=white)](Dockerfile)

<img src="./public/Showcase.png" alt="Syntheseek Obsidian UI, AI Search Composer, and Streaming Results Showcase" width="100%" />

</div>

---

## Overview

**Syntheseek** replaces multi-tab search browsing with a single-turn and follow-up AI research workspace:

1. **Neural Web Retrieval**: Queries Exa (`searchAndContents`) across selectable focus modes (**All Web**, **Deep Research**, **Code & Docs**, **Academic**) with domain filtering and external URL sanitization.
2. **Sub-Second Streaming Synthesis**: Streams structured GitHub-Flavored Markdown answers via Cerebras `llama-4-scout-17b-16e-instruct` (`@ai-sdk/cerebras` + Vercel AI SDK), linking inline `[1]..[N]` citations directly to retrieved source cards.
3. **Adaptive Follow-Up Threading**: Generates up to 3 standalone follow-up questions concurrently via Cerebras `llama3.1-8b` backed by deterministic SHA-256 cache keys (`unstable_cache`).

### Live Walkthrough

<div align="center">
  <img src="./public/syntheseek-demo.gif" alt="Syntheseek UI and Streaming Synthesis Walkthrough" width="88%" />
</div>

- **Full-resolution captures**: [`public/syntheseek-demo.webm`](./public/syntheseek-demo.webm) · [`public/Hero.png`](./public/Hero.png) · [`public/SearchWorkspace.png`](./public/SearchWorkspace.png)

---

## Architecture

<div align="center">
  <img src="./public/architecture.png" alt="Syntheseek Architecture Diagram" width="100%" />
</div>

### Security & Reliability Highlights

- **XSS Elimination**: Synthesized responses stream as strict GitHub-Flavored Markdown rendered with `react-markdown` + `remark-gfm` (`components/Answer.tsx`), removing raw HTML prompts and `dangerouslySetInnerHTML`.
- **URL & SSRF Filtering**: `getSafeExternalUrl()` (`utils/security.ts`) permits only credential-free `http:` / `https:` URLs and blocks loopback, RFC1918, link-local, CGNAT, `javascript:`, and `data:` payloads. Favicon lookups pass only normalized hostnames (`extractHostname()`).
- **Rate Limiting & Validation**: `POST /api/getSources`, `POST /api/getAnswer`, and `POST /api/getSimilarQuestions` enforce Zod payload validation and per-IP sliding-window quotas with `Retry-After` headers.
- **Resilient Execution**: Lazy SDK factories (`utils/clients.ts`) avoid import-time crashes when API keys are omitted, returning structured `503` responses with retry recovery. Client searches support `AbortController` stream cancellation (`Stop` / `New Search ⌘K`).

---

## API Routes

| Endpoint | Method | Rate Limit | Responsibility |
| --- | --- | --- | --- |
| `/api/getSources` | `POST` | `30 / 60s` | Validates `{ question, focus }`, executes Exa search, filters safe URLs |
| `/api/getAnswer` | `POST` | `30 / 60s` | Validates sources (`<= 12`), streams Markdown citations from `llama-4-scout-17b-16e-instruct` |
| `/api/getSimilarQuestions` | `POST` | `40 / 60s` | Computes SHA-256 `buildSimilarCacheKey` (`unstable_cache` 1h TTL) using `llama3.1-8b` JSON mode |
| `/api/health` | `GET` | — | Reports service health, model IDs, and non-secret provider readiness |

---

## Project Structure

```text
app/
  api/
    getSources/route.ts          # Zod-validated Exa search + domain focus modes
    getAnswer/route.ts           # Cerebras Llama 4 Scout streaming Markdown endpoint
    getSimilarQuestions/route.ts # SHA-256 cached Llama 3.1 8B follow-ups
    health/route.ts              # Non-secret readiness telemetry endpoint
  globals.css                    # Obsidian dot-grid + prose typography styles
  layout.tsx                     # Root layout, aurora backdrop, global Toaster
  page.tsx                       # Hero workspace + abortable streaming search pipeline
components/
  Answer.tsx                     # Safe ReactMarkdown + clickable [n] citation badges
  Eyes.tsx                       # Cursor-tracking animated companion mascot
  Header.tsx / Footer.tsx        # Floating navbar with New Search (Cmd/Ctrl+K) + links
  Hero.tsx                       # TextEffect headline, starter queries, SpotlightCard grid
  InputArea.tsx                  # SmoothUI-style auto-resizing composer + focus selector
  Sources.tsx / SourceCard.tsx   # Citation-numbered web source cards + hostname favicons
  SimilarTopics.tsx              # Follow-up question explorer
  ui/                            # Kbd, TextEffect, SpotlightCard, GitHubStarButton
utils/
  clients.ts                     # Lazy Exa & Cerebras SDK initializers
  security.ts                    # URL/SSRF validator, Zod schemas, sliding rate limiter
  cache-key.ts                   # Server-only SHA-256 cache key builder
  sharedTypes.ts                 # Shared search & metadata TypeScript definitions
tests/
  security.test.ts               # Node test suite for security, schemas, cache key, limiter
```

---

## Environment Variables

Copy [`.env.example`](./.env.example) to `.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `CEREBRAS_API_KEY` | Yes | Cerebras Cloud API key for answer streaming and follow-up generation |
| `EXA_API_KEY` | Yes | Exa.ai API key for semantic web retrieval |
| `NEXT_PUBLIC_APP_URL` | Optional | Canonical URL for OpenGraph metadata (`http://localhost:3000` locally) |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Optional | Enables Plausible analytics script when set |

---

## Local Development & Docker

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Verify tests, TypeScript check, and ESLint
npm test
npm run typecheck
npm run lint

# 4. Run development server (or production build)
npm run dev
```

### Docker Standalone Build

```bash
docker build -t syntheseek .
docker run --rm -p 3000:3000 --env-file .env syntheseek
```

`Dockerfile` enables `NEXT_STANDALONE=1` on `node:20-alpine` cleanly while keeping `npm run start` (`next start`) working directly outside Docker.

### Verification Snapshot

- `npm test`: `7/7` Node unit tests passing (`isPrivateOrReservedHost`, `getSafeExternalUrl`, `extractHostname`, `sanitizeSearchQuery`, `sourceQuerySchema`, `answerRequestSchema`, `buildSimilarCacheKey`, `createRateLimiter`)
- `npm run typecheck`: `tsc --noEmit` exited with code `0`
- `npm run lint`: `next lint --max-warnings 0` passed with zero warnings or errors
- `npm run build`: `next build` (`Next.js 15.5.29`) built all `9/9` routes cleanly

---

<div align="center">
  Built by <a href="https://github.com/thekishandev">@thekishandev</a>
</div>
