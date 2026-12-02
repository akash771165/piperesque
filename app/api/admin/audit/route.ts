import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin/auth";
import { readAdminAuditLogs } from "@/lib/admin/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "editor" });
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const limitParam = Number(req.nextUrl.searchParams.get("limit") || "100");
  const limit = Number.isFinite(limitParam) ? limitParam : 100;

  return NextResponse.json(
    { ok: true, entries: readAdminAuditLogs(limit) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
