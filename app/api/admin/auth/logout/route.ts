import { NextRequest, NextResponse } from "next/server";
import {
  extractClientIp,
  requireAdminSession,
  revokeAdminSessionToken,
} from "@/lib/admin/auth";
import { appendAdminAuditLog } from "@/lib/admin/store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = requireAdminSession(req);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: true, revoked: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  revokeAdminSessionToken(auth.token);
  appendAdminAuditLog({
    actorId: auth.session.sub,
    actorEmail: auth.session.email,
    actorRole: auth.session.role,
    action: "auth.logout",
    resourceType: "auth",
    resourceId: auth.session.sub,
    summary: "Signed out and revoked active admin session token.",
    ip: extractClientIp(req),
  });

  return NextResponse.json(
    { ok: true, revoked: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
