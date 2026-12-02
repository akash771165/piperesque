import { NextRequest, NextResponse } from "next/server";
import {
  claimInitialSuperAdmin,
  extractClientIp,
  issueAdminSessionToken,
} from "@/lib/admin/auth";
import { appendAdminAuditLog } from "@/lib/admin/store";
import { adminSetupSchema } from "@/lib/admin/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = adminSetupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid setup fields.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const claim = claimInitialSuperAdmin(parsed.data);
  if (!claim.ok) {
    return NextResponse.json(
      { ok: false, error: claim.error },
      { status: claim.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const session = issueAdminSessionToken(claim.user);
  appendAdminAuditLog({
    actorId: claim.user.id,
    actorEmail: claim.user.email,
    actorRole: claim.user.role,
    action: "auth.initial_claim",
    resourceType: "auth",
    resourceId: claim.user.id,
    summary: `Initial Super Admin account claimed (${claim.user.adminId}).`,
    ip: extractClientIp(req),
  });

  return NextResponse.json(
    {
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: claim.user,
      storageMode: claim.storageMode,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
