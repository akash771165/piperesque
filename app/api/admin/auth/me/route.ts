import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = requireAdminSession(req);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const isSuperAdmin = auth.session.role === "super_admin";
  return NextResponse.json(
    {
      ok: true,
      user: {
        id: auth.session.sub,
        adminId: auth.session.adminId,
        email: auth.session.email,
        displayName: auth.session.displayName,
        role: auth.session.role,
        source: auth.session.source,
      },
      permissions: {
        canEditSeo: true,
        canEditContent: true,
        canViewLeads: true,
        canDeleteContent: isSuperAdmin,
        canManageUsers: isSuperAdmin,
        canViewAuditLogs: true,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
