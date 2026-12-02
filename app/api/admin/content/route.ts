import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { extractClientIp, requireAdminSession } from "@/lib/admin/auth";
import {
  appendAdminAuditLog,
  deleteAdminBlogPost,
  listAdminBlogPosts,
  readAdminContentOverrides,
  upsertAdminBlogPost,
  upsertAdminContentOverride,
} from "@/lib/admin/store";
import {
  blogPostUpsertSchema,
  contentOverrideUpsertSchema,
} from "@/lib/admin/validation";
import { cities } from "@/lib/data/cities";
import { locations } from "@/lib/data/locations";
import { services } from "@/lib/data/services";

export const dynamic = "force-dynamic";

function safeRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // Safe no-op outside Next.js request context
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

  const overrides = readAdminContentOverrides();
  const blogs = listAdminBlogPosts();

  const serviceRows = services.map((s) => {
    const override = overrides[`service:${s.slug}`];
    return {
      slug: s.slug,
      title: s.title,
      shortTitle: s.shortTitle,
      headline: override?.headline || s.heroTitle || s.title,
      summary: override?.summary || s.heroDescription || s.description,
      phoneCta: override?.phoneCta || "(877) 587-3986",
      isPublished: override ? override.isPublished : true,
      updatedAt: override?.updatedAt || null,
      updatedBy: override?.updatedBy || null,
      path: `/services/${s.slug}`,
    };
  });

  const serviceAreaRows = cities.map((c) => {
    const override = overrides[`service_area:${c.slug}`];
    return {
      slug: c.slug,
      name: c.name,
      county: c.county,
      state: c.state,
      zipCodes: c.zipCodes,
      headline: override?.headline || `24/7 Emergency Plumber in ${c.name}, TX`,
      summary:
        override?.summary ||
        `Fast local plumbing response across ${c.name} and ${c.county}.`,
      phoneCta: override?.phoneCta || "(877) 587-3986",
      isPublished: override ? override.isPublished : true,
      updatedAt: override?.updatedAt || null,
      updatedBy: override?.updatedBy || null,
      path: `/service-areas/${c.slug}`,
    };
  });

  const locationRows = locations.map((loc) => {
    const override = overrides[`location:${loc.slug}`];
    return {
      slug: loc.slug,
      city: loc.city,
      state: loc.state,
      stateCode: loc.stateCode,
      headline: override?.headline || `${loc.city}, ${loc.stateCode} Local Plumbing Services`,
      summary:
        override?.summary ||
        `Licensed technicians providing 24/7 emergency plumbing, sewer repair, and leak detection in ${loc.city}, ${loc.stateCode}.`,
      phoneCta: override?.phoneCta || "(877) 587-3986",
      isPublished: override ? override.isPublished : true,
      updatedAt: override?.updatedAt || null,
      updatedBy: override?.updatedBy || null,
      path: `/location/${loc.slug}/emergency-plumbing`,
    };
  });

  return NextResponse.json(
    {
      ok: true,
      blogs,
      services: serviceRows,
      serviceAreas: serviceAreaRows,
      locations: locationRows,
    },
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

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const kind = body.kind;

  if (kind === "blog") {
    const parsed = blogPostUpsertSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid blog post fields.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    try {
      const result = upsertAdminBlogPost(parsed.data, auth.session.email);
      safeRevalidate(["/blog", `/blog/${result.slug}`, "/sitemap.xml"]);

      appendAdminAuditLog({
        actorId: auth.session.sub,
        actorEmail: auth.session.email,
        actorRole: auth.session.role,
        action: "blog.upsert",
        resourceType: "blog",
        resourceId: `/blog/${result.slug}`,
        summary: `Saved blog post "${parsed.data.title}" (${parsed.data.sections.length} sections, ${parsed.data.faqs.length} FAQs).`,
        ip: extractClientIp(req),
      });

      return NextResponse.json(
        { ok: true, slug: result.slug, storageMode: result.storageMode },
        { headers: { "Cache-Control": "no-store" } }
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save blog post.";
      return NextResponse.json(
        { ok: false, error: message },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  if (kind === "entity_override") {
    const parsed = contentOverrideUpsertSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid content override fields.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const result = upsertAdminContentOverride(parsed.data, auth.session.email);
    const livePath =
      parsed.data.entityType === "service"
        ? `/services/${parsed.data.slug}`
        : parsed.data.entityType === "service_area"
          ? `/service-areas/${parsed.data.slug}`
          : `/location/${parsed.data.slug}/emergency-plumbing`;

    safeRevalidate([livePath, "/sitemap.xml"]);
    appendAdminAuditLog({
      actorId: auth.session.sub,
      actorEmail: auth.session.email,
      actorRole: auth.session.role,
      action: `${parsed.data.entityType}.update`,
      resourceType: parsed.data.entityType,
      resourceId: livePath,
      summary: `Updated ${parsed.data.entityType} copy for "${parsed.data.slug}" (${parsed.data.isPublished ? "published" : "hidden"}).`,
      ip: extractClientIp(req),
    });

    return NextResponse.json(
      { ok: true, override: result.override, storageMode: result.storageMode },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: false, error: 'Unsupported content action. Specify kind: "blog" or "entity_override".' },
    { status: 400, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "super_admin" });
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const slug = req.nextUrl.searchParams.get("slug") || "";
  if (!slug) {
    return NextResponse.json(
      { ok: false, error: "Provide a valid ?slug=... query parameter." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const result = deleteAdminBlogPost(slug);
    if (!result.deleted) {
      return NextResponse.json(
        { ok: false, error: result.reason || "Unable to delete post." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    safeRevalidate(["/blog", `/blog/${slug}`, "/sitemap.xml"]);
    appendAdminAuditLog({
      actorId: auth.session.sub,
      actorEmail: auth.session.email,
      actorRole: auth.session.role,
      action: "blog.delete",
      resourceType: "blog",
      resourceId: `/blog/${slug}`,
      summary: `Deleted JSON CMS blog post "${slug}".`,
      ip: extractClientIp(req),
    });

    return NextResponse.json(
      { ok: true, deleted: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete blog post.";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}
