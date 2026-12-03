import assert from "node:assert/strict";
import test from "node:test";
import { buildSimilarCacheKey } from "../utils/cache-key";
import {
  answerRequestSchema,
  createRateLimiter,
  extractHostname,
  getSafeExternalUrl,
  isPrivateOrReservedHost,
  sanitizeSearchQuery,
  sourceQuerySchema,
} from "../utils/security";

test("isPrivateOrReservedHost flags loopback, RFC1918, link-local, and CGNAT hosts", () => {
  assert.equal(isPrivateOrReservedHost("127.0.0.1"), true);
  assert.equal(isPrivateOrReservedHost("localhost"), true);
  assert.equal(isPrivateOrReservedHost("169.254.169.254"), true);
  assert.equal(isPrivateOrReservedHost("10.1.2.3"), true);
  assert.equal(isPrivateOrReservedHost("172.16.0.1"), true);
  assert.equal(isPrivateOrReservedHost("192.168.0.1"), true);
  assert.equal(isPrivateOrReservedHost("arxiv.org"), false);
});

test("getSafeExternalUrl permits HTTP(S) URLs and rejects XSS/SSRF vectors", () => {
  assert.equal(
    getSafeExternalUrl("https://docs.cerebras.ai/llama"),
    "https://docs.cerebras.ai/llama"
  );
  assert.equal(getSafeExternalUrl("javascript:alert(1)"), null);
  assert.equal(getSafeExternalUrl("data:text/html,<script>1</script>"), null);
  assert.equal(getSafeExternalUrl("http://127.0.0.1:8080/admin"), null);
  assert.equal(getSafeExternalUrl("https://user:pass@example.com/"), null);
});

test("extractHostname normalizes www prefix safely", () => {
  assert.equal(
    extractHostname("https://www.arxiv.org/abs/2401.00001?foo=bar"),
    "arxiv.org"
  );
  assert.equal(extractHostname("not-a-url"), "source");
});

test("sanitizeSearchQuery trims whitespace and bounds length", () => {
  assert.equal(sanitizeSearchQuery("  hello   world \n "), "hello world");
  assert.equal(sanitizeSearchQuery("   "), null);
  assert.equal(sanitizeSearchQuery("a".repeat(501)), null);
});

test("sourceQuerySchema and answerRequestSchema validate focus modes and bounded sources", () => {
  const q = sourceQuerySchema.safeParse({
    question: "  How fast is Cerebras WSE-3? ",
    focus: "deep",
  });
  assert.equal(q.success, true);
  if (q.success) {
    assert.equal(q.data.question, "How fast is Cerebras WSE-3?");
    assert.equal(q.data.focus, "deep");
  }

  const badFocus = sourceQuerySchema.safeParse({
    question: "test",
    focus: "invalid-mode",
  });
  assert.equal(badFocus.success, false);

  const tooManySources = answerRequestSchema.safeParse({
    question: "test",
    sources: Array.from({ length: 13 }, (_, idx) => ({
      url: `https://example.com/${idx}`,
      content: "snippet",
    })),
  });
  assert.equal(tooManySources.success, false);
});

test("buildSimilarCacheKey differentiates inputs deterministically", () => {
  const k1 = buildSimilarCacheKey("question a", "source a");
  const k2 = buildSimilarCacheKey("question a", "source a");
  const k3 = buildSimilarCacheKey("question b", "source a");
  assert.equal(k1, k2);
  assert.notEqual(k1, k3);
  assert.equal(k1.length, 64);
});

test("createRateLimiter enforces sliding window quota", () => {
  const limiter = createRateLimiter(2, 60_000);
  assert.equal(limiter.check("1.2.3.4", 1000).allowed, true);
  assert.equal(limiter.check("1.2.3.4", 2000).allowed, true);
  const blocked = limiter.check("1.2.3.4", 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);
  assert.equal(limiter.check("5.6.7.8", 3000).allowed, true);
});
