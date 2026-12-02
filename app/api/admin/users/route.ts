import { NextRequest, NextResponse } from "next/server";
import {
  createAdminUser,
  deleteAdminUserAccount,
  extractClientIp,
  listAdminUsers,
  requireAdminSession,
  updateAdminUserAccount,
} from "@/lib/admin/auth";
import { appendAdminAuditLog } from "@/lib/admin/store";
import {
  createAdminUserSchema,
  updateAdminUserSchema,
} from "@/lib/admin/validation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "super_admin" });
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true, users: listAdminUsers() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "super_admin" });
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

  const parsed = createAdminUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid admin user details.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const created = createAdminUser(parsed.data);
  if (!created.ok) {
    return NextResponse.json(
      { ok: false, error: created.error },
      { status: created.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  appendAdminAuditLog({
    actorId: auth.session.sub,
    actorEmail: auth.session.email,
    actorRole: auth.session.role,
    action: "user.create",
    resourceType: "user",
    resourceId: created.user.id,
    summary: `Created ${created.user.role} account for ${created.user.email} (ID: ${created.user.adminId}).`,
    ip: extractClientIp(req),
  });

  return NextResponse.json(
    { ok: true, user: created.user, storageMode: created.storageMode },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "super_admin" });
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

  const parsed = updateAdminUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid update fields.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const updated = updateAdminUserAccount(parsed.data, auth.session.sub);
  if (!updated.ok) {
    return NextResponse.json(
      { ok: false, error: updated.error },
      { status: updated.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  appendAdminAuditLog({
    actorId: auth.session.sub,
    actorEmail: auth.session.email,
    actorRole: auth.session.role,
    action: "user.update",
    resourceType: "user",
    resourceId: updated.user.id,
    summary: `Updated account ${updated.user.email} (role: ${updated.user.role}, active: ${updated.user.isActive}${parsed.data.newPassword ? ", password rotated" : ""}).`,
    ip: extractClientIp(req),
  });

  return NextResponse.json(
    { ok: true, user: updated.user, storageMode: updated.storageMode },
    { headers: { "Cache-Control": "no-store" } }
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

  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Provide a valid ?id=... parameter." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const deleted = deleteAdminUserAccount(id, auth.session.sub);
  if (!deleted.ok) {
    return NextResponse.json(
      { ok: false, error: deleted.error },
      { status: deleted.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  appendAdminAuditLog({
    actorId: auth.session.sub,
    actorEmail: auth.session.email,
    actorRole: auth.session.role,
    action: "user.delete",
    resourceType: "user",
    resourceId: id,
    summary: `Removed admin account ${deleted.deletedEmail}.`,
    ip: extractClientIp(req),
  });

  return NextResponse.json(
    { ok: true, deleted: true, storageMode: deleted.storageMode },
    { headers: { "Cache-Control": "no-store" } }
  );
}
