import type { Metadata } from "next";
import Script from "next/script";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://syntheseek.vercel.app";
const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim();

const title = "Syntheseek — Ultrafast AI Search & Synthesis";
const description =
  "Neural web retrieval via Exa.ai paired with sub-second Cerebras Llama 4 synthesis, inline citations, and adaptive follow-up questions.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title,
  description,
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    images: ["/image.png"],
    title,
    description,
    url: appUrl,
    siteName: "Syntheseek",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/image.png"],
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#06070a] font-sans text-zinc-100 antialiased relative overflow-x-hidden">
        {/* Ambient obsidian aurora + subtle dot-grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-obsidian-aurora"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 dot-grid [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_55%,transparent_100%)]"
        />

        <div className="relative flex min-h-screen flex-col justify-between">
          {children}
        </div>

        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2400,
            style: {
              background: "#0f141e",
              color: "#f4f4f5",
              border: "1px solid rgba(255,255,255,0.12)",
              fontSize: "13px",
              borderRadius: "12px",
            },
          }}
        />

        {plausibleDomain && (
          <Script
            defer
            data-domain={plausibleDomain}
            src="https://plausible.io/js/script.js"
          />
        )}
      </body>
    </html>
  );
}
