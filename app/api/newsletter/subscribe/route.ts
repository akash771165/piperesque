import { NextRequest, NextResponse } from "next/server";
import { createIpRateLimiter } from "@/lib/leads/validation";
import {
  newsletterSubscribeSchema,
  saveNewsletterSubscriber,
} from "@/lib/newsletter/store";

export const dynamic = "force-dynamic";

const newsletterRateLimiter = createIpRateLimiter(15 * 60 * 1000, 10);

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req);
  const limit = newsletterRateLimiter.check(ip);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many subscription attempts. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = newsletterSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Please enter a valid email address.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Honeypot spam discard without persistence
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        status: "subscribed",
        message: "You're subscribed to Houston plumbing guides.",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const result = saveNewsletterSubscriber({
      email: parsed.data.email,
      sourceSlug: parsed.data.sourceSlug,
    });

    return NextResponse.json(
      {
        ok: true,
        status: result.status,
        message:
          result.status === "already_subscribed"
            ? "You're already subscribed to our Houston plumbing guides."
            : "You're subscribed. Look out for upcoming Houston plumbing guides in your inbox.",
      },
      {
        status: result.status === "already_subscribed" ? 200 : 201,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to save your subscription right now. Please try again shortly.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
