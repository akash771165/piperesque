import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createCitation,
  deleteCitation,
  isSafeHttpUrl,
  listCitations,
  updateCitation,
} from "@/lib/db";
import { extractClientIp, requireAdminSession } from "@/lib/admin/auth";
import { appendAdminAuditLog } from "@/lib/admin/store";

export const runtime = "nodejs";

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => isSafeHttpUrl(val), "URL must start with http:// or https://");

const citationCreateSchema = z.object({
  directoryName: z.string().trim().min(2).max(120),
  domain: z.string().trim().min(3).max(160),
  listingUrl: safeUrlSchema.nullable().optional().or(z.literal("")),
  targetUrl: safeUrlSchema.default("https://www.piperesque.com/"),
  category: z
    .enum([
      "local_citation",
      "texas_directory",
      "editorial_backlink",
      "houston_hoa_realtor",
      "press_pr",
      "resource_page",
    ])
    .default("local_citation"),
  anchorText: z.string().trim().min(1).max(160).default("PipeResque Houston Plumbing"),
  linkType: z.enum(["dofollow", "nofollow", "citation", "unlinked"]).default("citation"),
  status: z
    .enum(["prospect", "outreach_sent", "submitted", "live", "needs_update", "rejected"])
    .default("prospect"),
  domainRating: z.coerce.number().int().min(0).max(100).default(0),
  napConsistent: z.boolean().default(true),
  contactEmail: z
    .string()
    .trim()
    .email()
    .max(254)
    .nullable()
    .optional()
    .or(z.literal("")),
  outreachDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional()
    .or(z.literal("")),
  notes: z.string().trim().max(1000).default(""),
});

const citationUpdateSchema = citationCreateSchema.partial().extend({
  id: z.string().min(4).max(100),
});

export async function GET(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "editor" });
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { citations, storageMode } = await listCitations();
  const liveCount = citations.filter((c) => c.status === "live").length;
  const outreachPendingCount = citations.filter(
    (c) => c.status === "prospect" || c.status === "outreach_sent" || c.status === "submitted"
  ).length;
  const dofollowLiveCount = citations.filter(
    (c) => c.status === "live" && c.linkType === "dofollow"
  ).length;
  const napConsistentCount = citations.filter((c) => c.napConsistent).length;

  return NextResponse.json(
    {
      citations,
      summary: {
        total: citations.length,
        liveCount,
        outreachPendingCount,
        dofollowLiveCount,
        napConsistentCount,
      },
      storageMode,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "editor" });
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = citationCreateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid citation or backlink data.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const input = parsed.data;
  const { record, storageMode } = await createCitation({
    directoryName: input.directoryName,
    domain: input.domain,
    listingUrl: input.listingUrl ? input.listingUrl : null,
    targetUrl: input.targetUrl,
    category: input.category,
    anchorText: input.anchorText,
    linkType: input.linkType,
    status: input.status,
    domainRating: input.domainRating,
    napConsistent: input.napConsistent,
    contactEmail: input.contactEmail ? input.contactEmail : null,
    outreachDate: input.outreachDate ? input.outreachDate : null,
    verifiedAt: input.status === "live" ? new Date().toISOString() : null,
    notes: input.notes,
  });

  appendAdminAuditLog({
    actorId: auth.session.sub,
    actorEmail: auth.session.email,
    actorRole: auth.session.role,
    action: "citation.create",
    resourceType: "citation_backlink",
    resourceId: record.id,
    summary: `Added off-page citation/backlink target: ${record.directoryName} (${record.domain})`,
    ip: extractClientIp(req),
  });

  return NextResponse.json(
    { citation: record, storageMode },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "editor" });
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = citationUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid citation update payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { id, ...rest } = parsed.data;
  const { record, storageMode } = await updateCitation(id, {
    ...(rest.directoryName !== undefined ? { directoryName: rest.directoryName } : {}),
    ...(rest.domain !== undefined ? { domain: rest.domain } : {}),
    ...(rest.listingUrl !== undefined
      ? { listingUrl: rest.listingUrl ? rest.listingUrl : null }
      : {}),
    ...(rest.targetUrl !== undefined ? { targetUrl: rest.targetUrl } : {}),
    ...(rest.category !== undefined ? { category: rest.category } : {}),
    ...(rest.anchorText !== undefined ? { anchorText: rest.anchorText } : {}),
    ...(rest.linkType !== undefined ? { linkType: rest.linkType } : {}),
    ...(rest.status !== undefined ? { status: rest.status } : {}),
    ...(rest.domainRating !== undefined ? { domainRating: rest.domainRating } : {}),
    ...(rest.napConsistent !== undefined ? { napConsistent: rest.napConsistent } : {}),
    ...(rest.contactEmail !== undefined
      ? { contactEmail: rest.contactEmail ? rest.contactEmail : null }
      : {}),
    ...(rest.outreachDate !== undefined
      ? { outreachDate: rest.outreachDate ? rest.outreachDate : null }
      : {}),
    ...(rest.notes !== undefined ? { notes: rest.notes } : {}),
  });

  if (!record) {
    return NextResponse.json(
      { error: "Citation record not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  appendAdminAuditLog({
    actorId: auth.session.sub,
    actorEmail: auth.session.email,
    actorRole: auth.session.role,
    action: "citation.update",
    resourceType: "citation_backlink",
    resourceId: record.id,
    summary: `Updated citation ${record.directoryName} (${record.domain}) -> status: ${record.status}`,
    ip: extractClientIp(req),
  });

  return NextResponse.json(
    { citation: record, storageMode },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "super_admin" });
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const id = (req.nextUrl.searchParams.get("id") || "").trim();
  if (!id) {
    return NextResponse.json(
      { error: "Citation id is required." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { deleted, storageMode } = await deleteCitation(id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Citation record not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  appendAdminAuditLog({
    actorId: auth.session.sub,
    actorEmail: auth.session.email,
    actorRole: auth.session.role,
    action: "citation.delete",
    resourceType: "citation_backlink",
    resourceId: id,
    summary: `Removed off-page citation record ${id}`,
    ip: extractClientIp(req),
  });

  return NextResponse.json(
    { ok: true, id, storageMode },
    { headers: { "Cache-Control": "no-store" } }
  );
}
