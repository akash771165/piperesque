"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

const HTML_SNIPPET = `<p>Source: <a href="https://www.piperesque.com/houston-plumbing-cost-guide" rel="noopener">2026 Houston Plumbing Repair Cost &amp; Emergency Prevention Report</a> by PipeResque.</p>`;
const MARKDOWN_SNIPPET = `Source: [2026 Houston Plumbing Repair Cost & Emergency Prevention Report](https://www.piperesque.com/houston-plumbing-cost-guide) — PipeResque`;

export default function CiteDataSnippet() {
  const [format, setFormat] = useState<"html" | "markdown">("html");
  const [copied, setCopied] = useState(false);

  const activeSnippet = format === "html" ? HTML_SNIPPET : MARKDOWN_SNIPPET;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);

      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob(
          [
            JSON.stringify({
              eventType: "cite_snippet_copy",
              phoneNumber: "+18775873986",
              pagePath: "/houston-plumbing-cost-guide",
              placement: `cite_snippet_${format}`,
              ga4PropertyId: "545324869",
            }),
          ],
          { type: "application/json" }
        );
        navigator.sendBeacon("/api/events", blob);
      }
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-950">
            Cite This Data in Your Article, HOA Newsletter, or Real Estate Guide
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Journalists, Houston realtors, property managers, and home bloggers may freely quote
            these 2026 cost ranges with attribution to PipeResque.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setFormat("html")}
            className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              format === "html"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            HTML Embed
          </button>
          <button
            type="button"
            onClick={() => setFormat("markdown")}
            className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              format === "markdown"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Markdown
          </button>
        </div>
      </div>

      <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-800">
        <code>{activeSnippet}</code>
      </pre>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          Canonical URL: <span className="font-mono">https://www.piperesque.com/houston-plumbing-cost-guide</span>
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Copied Citation
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy Attribution Snippet
            </>
          )}
        </button>
      </div>
    </div>
  );
}
