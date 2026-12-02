import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { extractClientIp, requireAdminSession } from "@/lib/admin/auth";
import {
  appendAdminAuditLog,
  deleteAdminSeoOverride,
  listManagedPagesCatalog,
  upsertAdminSeoOverride,
} from "@/lib/admin/store";
import { seoOverrideUpsertSchema } from "@/lib/admin/validation";

export const dynamic = "force-dynamic";

function safeRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // Safe no-op outside Next.js request lifecycle (e.g., unit tests)
    }
  }
}

export async function GET(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "editor" });
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const catalog = listManagedPagesCatalog();
  return NextResponse.json(
    { ok: true, ...catalog },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "editor" });
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = seoOverrideUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid SEO metadata fields.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const result = upsertAdminSeoOverride(parsed.data, auth.session.email);
    safeRevalidate([result.override.page, "/sitemap.xml"]);

    appendAdminAuditLog({
      actorId: auth.session.sub,
      actorEmail: auth.session.email,
      actorRole: auth.session.role,
      action: "seo.upsert",
      resourceType: "seo",
      resourceId: result.override.page,
      summary: `Updated SEO title (${result.override.title.length} chars) & meta (${result.override.description.length} chars)${result.override.canonicalUrl ? " with custom canonical" : ""}.`,
      ip: extractClientIp(req),
    });

    return NextResponse.json(
      {
        ok: true,
        override: result.override,
        complianceModified: result.complianceModified,
        storageMode: result.storageMode,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to save SEO override.";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "super_admin" });
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const page = req.nextUrl.searchParams.get("page") || "";
  if (!page.startsWith("/")) {
    return NextResponse.json(
      { ok: false, error: "Provide a valid ?page=/... query parameter." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const result = deleteAdminSeoOverride(page);
    if (result.deleted) {
      safeRevalidate([page, "/sitemap.xml"]);
      appendAdminAuditLog({
        actorId: auth.session.sub,
        actorEmail: auth.session.email,
        actorRole: auth.session.role,
        action: "seo.delete",
        resourceType: "seo",
        resourceId: page,
        summary: `Removed custom SEO override and restored default metadata for ${page}.`,
        ip: extractClientIp(req),
      });
    }

    return NextResponse.json(
      { ok: true, deleted: result.deleted, storageMode: result.storageMode },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete SEO override.";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
