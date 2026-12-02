"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";

interface NewsletterSignupProps {
  sourceSlug?: string;
}

export default function NewsletterSignup({ sourceSlug }: NewsletterSignupProps) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "subscribed" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setStatus("error");
      setMessage("Please enter your email address.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          sourceSlug,
          website,
        }),
      });

      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setStatus("error");
        setMessage(json.error || "Please check your email address and try again.");
        return;
      }

      setStatus("subscribed");
      setMessage(
        json.message ||
          "You're subscribed. Look out for upcoming Houston plumbing guides in your inbox."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error while subscribing. Please try again.");
    }
  }

  return (
    <section
      aria-labelledby="newsletter-signup-heading"
      className="mt-14 border-t border-slate-200 pt-12"
    >
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:p-8 md:p-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-blue-700">
            Houston Homeowner Briefing · Plumbing Maintenance Guides
          </p>

          <h2
            id="newsletter-signup-heading"
            className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]"
          >
            Get Practical Plumbing Guides Sent to Your Inbox
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            Subscribe for seasonal Houston freeze-prep checklists, water heater care tips,
            early leak warning signs, and emergency shutoff guides tailored to Gulf Coast homes.
          </p>

          {status === "subscribed" ? (
            <div
              role="status"
              className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Subscription Confirmed</p>
                <p className="mt-0.5 text-emerald-800">{message}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6" noValidate>
              {/* Hidden honeypot input for automated spam filtering */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="newsletter-website">Website</label>
                <input
                  id="newsletter-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <div className="relative flex-1">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="newsletter-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") {
                        setStatus("idle");
                        setMessage("");
                      }
                    }}
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-6 text-sm font-bold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60"
                >
                  <span>{status === "submitting" ? "Subscribing..." : "Subscribe to Guides"}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>

              {status === "error" && message && (
                <p role="alert" className="mt-2.5 text-xs font-medium text-red-700">
                  {message}
                </p>
              )}

              <p className="mt-3 text-xs text-slate-500">
                Useful homeowner checklists only · Unsubscribe anytime ·{" "}
                <Link
                  href="/privacy-policy"
                  className="underline decoration-slate-300 underline-offset-2 hover:text-slate-800"
                >
                  Privacy Policy
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
