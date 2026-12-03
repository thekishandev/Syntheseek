import { createCerebras } from "@ai-sdk/cerebras";
import Cerebras from "@cerebras/cerebras_cloud_sdk";
import Exa from "exa-js";

function readKey(name: string): string | null {
  const raw = process.env[name]?.trim();
  if (!raw || raw.startsWith("your_") || raw.includes("placeholder")) {
    return null;
  }
  return raw;
}

export function isCerebrasConfigured(): boolean {
  return Boolean(readKey("CEREBRAS_API_KEY"));
}

export function isExaConfigured(): boolean {
  return Boolean(readKey("EXA_API_KEY"));
}

let cachedCerebras: Cerebras | null = null;
let cachedExa: Exa | null = null;

export function getCerebrasClient(): Cerebras {
  const apiKey = readKey("CEREBRAS_API_KEY");
  if (!apiKey) {
    throw new Error("CEREBRAS_API_KEY is not configured.");
  }
  if (!cachedCerebras) {
    cachedCerebras = new Cerebras({ apiKey });
  }
  return cachedCerebras;
}

export function getCerebrasModel(
  modelId: string = "llama-4-scout-17b-16e-instruct"
) {
  const apiKey = readKey("CEREBRAS_API_KEY");
  if (!apiKey) {
    throw new Error("CEREBRAS_API_KEY is not configured.");
  }
  const provider = createCerebras({ apiKey });
  return provider(modelId);
}

export function getExaClient(): Exa {
  const apiKey = readKey("EXA_API_KEY");
  if (!apiKey) {
    throw new Error("EXA_API_KEY is not configured.");
  }
  if (!cachedExa) {
    cachedExa = new Exa(apiKey);
  }
  return cachedExa;
}
