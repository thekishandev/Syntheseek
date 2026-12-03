import { isCerebrasConfigured, isExaConfigured } from "@/utils/clients";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "Syntheseek AI Search Engine",
      providers: {
        exa: isExaConfigured(),
        cerebras: isCerebrasConfigured(),
      },
      models: {
        synthesis: "llama-4-scout-17b-16e-instruct",
        followUps: "llama3.1-8b",
      },
    },
    { status: 200 }
  );
}
