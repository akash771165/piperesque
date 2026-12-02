import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  hashTelemetryIdentifier,
  listCallEvents,
  recordCallEvent,
  type CallEventType,
} from "@/lib/db";
import { extractClientIp, requireAdminSession } from "@/lib/admin/auth";
import { createIpRateLimiter, sanitizeSourcePage, sanitizeText } from "@/lib/leads/validation";

export const runtime = "nodejs";

const eventsRateLimiter = createIpRateLimiter(5 * 60 * 1000, 60);

const eventPayloadSchema = z.object({
  eventType: z
    .enum([
      "tel_click",
      "sticky_bar_call",
      "hero_call_click",
      "pricing_table_call",
      "quick_dispatch_submit",
      "cite_snippet_copy",
      "cta_click",
    ])
    .default("tel_click"),
  phoneNumber: z.string().max(32).optional(),
  pagePath: z.string().max(256).optional(),
  placement: z.string().max(80).optional(),
  serviceSlug: z.string().max(100).nullable().optional(),
  areaSlug: z.string().max(100).nullable().optional(),
  ga4PropertyId: z.string().max(32).optional(),
  referrer: z.string().max(500).nullable().optional(),
  deviceType: z.enum(["mobile", "tablet", "desktop", "unknown"]).optional(),
  metadata: z
    .record(z.string().max(40), z.union([z.string().max(160), z.number(), z.boolean()]))
    .optional(),
});

function sanitizeSlugOrNull(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().toLowerCase();
  if (!cleaned || !/^[a-z0-9-]{1,100}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export async function POST(req: NextRequest) {
  const clientIp = extractClientIp(req);
  const limit = eventsRateLimiter.check(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = eventPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid event telemetry payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const data = parsed.data;
  const userAgent = req.headers.get("user-agent") || "";
  const safeReferrer =
    typeof data.referrer === "string" && /^https?:\/\//i.test(data.referrer.trim())
      ? data.referrer.trim().slice(0, 300)
      : null;

  const { record, storageMode } = await recordCallEvent({
    eventType: data.eventType as CallEventType,
    phoneNumber: sanitizeText(data.phoneNumber || "+18775873986", 24) || "+18775873986",
    pagePath: sanitizeSourcePage(data.pagePath || "/"),
    placement: sanitizeText(data.placement || "content", 80) || "content",
    serviceSlug: sanitizeSlugOrNull(data.serviceSlug),
    areaSlug: sanitizeSlugOrNull(data.areaSlug),
    ga4PropertyId: sanitizeText(data.ga4PropertyId || "545324869", 32) || "545324869",
    referrer: safeReferrer,
    deviceType: data.deviceType ?? "unknown",
    ipHash: hashTelemetryIdentifier(clientIp),
    userAgentHash: userAgent ? hashTelemetryIdentifier(userAgent) : null,
    metadata: data.metadata ?? {},
  });

  return NextResponse.json(
    {
      ok: true,
      eventId: record.id,
      storageMode,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}

export async function GET(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "editor" });
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const limitParam = Number(req.nextUrl.searchParams.get("limit") || "100");
  const { events, storageMode } = await listCallEvents(
    Number.isFinite(limitParam) ? limitParam : 100
  );

  const callClicks = events.filter((e) =>
    ["tel_click", "sticky_bar_call", "hero_call_click", "pricing_table_call"].includes(
      e.eventType
    )
  ).length;
  const citeCopies = events.filter((e) => e.eventType === "cite_snippet_copy").length;

  return NextResponse.json(
    {
      events,
      summary: {
        totalEvents: events.length,
        callClicks,
        citeCopies,
      },
      storageMode,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
