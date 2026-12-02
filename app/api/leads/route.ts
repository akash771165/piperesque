import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createDispatchLead,
  hashTelemetryIdentifier,
  listDispatchLeads,
} from "@/lib/db";
import { extractClientIp, requireAdminSession } from "@/lib/admin/auth";
import {
  createIpRateLimiter,
  isHoustonMetroZip,
  normalizePhoneDigits,
  sanitizeSourcePage,
  sanitizeText,
} from "@/lib/leads/validation";

export const runtime = "nodejs";

const leadsRateLimiter = createIpRateLimiter(15 * 60 * 1000, 10);

const leadBodySchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().min(10).max(32),
  email: z.string().email().max(254).optional().or(z.literal("")),
  zipCode: z.string().regex(/^\d{5}$/, "A valid 5-digit ZIP code is required."),
  serviceSlug: z
    .string()
    .regex(/^[a-z0-9-]{2,100}$/)
    .default("24-7-emergency-plumber"),
  serviceLabel: z.string().min(2).max(120).optional(),
  areaSlug: z
    .string()
    .regex(/^[a-z0-9-]{2,100}$/)
    .nullable()
    .optional(),
  urgency: z.enum(["emergency", "same_day", "scheduled"]).default("emergency"),
  issueSummary: z.string().max(1500).optional(),
  sourcePage: z.string().max(256).optional(),
  consentAccepted: z.literal(true),
  website: z.string().max(100).optional(), // Hidden spam honeypot
});

export async function POST(req: NextRequest) {
  const clientIp = extractClientIp(req);
  const limit = leadsRateLimiter.check(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Too many requests from this network. For immediate emergency service, call 877-587-3986.",
      },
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
      { ok: false, error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Silent honeypot discard for automated bots
  if (
    rawBody &&
    typeof rawBody === "object" &&
    "website" in rawBody &&
    typeof (rawBody as { website?: unknown }).website === "string" &&
    (rawBody as { website: string }).website.trim().length > 0
  ) {
    return NextResponse.json(
      {
        ok: true,
        leadId: "accepted",
        qualified: true,
        message: "Thank you. For active emergencies, call 877-587-3986 now.",
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = leadBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstMessage =
      parsed.error.issues[0]?.message ||
      "Please enter your name, 10-digit callback phone, 5-digit ZIP code, and dispatch consent.";
    return NextResponse.json(
      { ok: false, error: firstMessage },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const input = parsed.data;
  const cleanPhone = normalizePhoneDigits(input.phone);
  if (cleanPhone.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid 10-digit callback phone number." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const qualified = isHoustonMetroZip(input.zipCode);

  const { record, storageMode } = await createDispatchLead({
    fullName: sanitizeText(input.fullName, 120),
    phone: cleanPhone,
    email: input.email ? input.email.trim().toLowerCase() : null,
    zipCode: input.zipCode,
    serviceSlug: input.serviceSlug,
    serviceLabel: sanitizeText(input.serviceLabel || input.serviceSlug, 120),
    areaSlug: input.areaSlug ?? null,
    urgency: input.urgency,
    issueSummary: sanitizeText(input.issueSummary || "", 1500),
    sourcePage: sanitizeSourcePage(input.sourcePage || "/"),
    consentAccepted: true,
    qualificationStatus: qualified ? "QUALIFIED" : "OUT_OF_SERVICE_AREA",
    dispatchStatus: "NEW",
    ipHash: hashTelemetryIdentifier(clientIp),
  });

  return NextResponse.json(
    {
      ok: true,
      leadId: record.id,
      qualified,
      storageMode,
      message: qualified
        ? "Your Greater Houston emergency dispatch request is logged. For active leaks or flooding, call 877-587-3986 immediately for priority live routing."
        : "Your request was logged, though this ZIP appears outside our primary Greater Houston corridor. Call 877-587-3986 to confirm independent contractor coverage.",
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
  const { leads, storageMode } = await listDispatchLeads(
    Number.isFinite(limitParam) ? limitParam : 100
  );

  return NextResponse.json(
    {
      leads,
      total: leads.length,
      storageMode,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
