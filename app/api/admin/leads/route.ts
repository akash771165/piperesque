import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin/auth";
import { listAdminLeads } from "@/lib/admin/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = requireAdminSession(req, { minRole: "editor" });
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const data = await listAdminLeads();
  return NextResponse.json(
    { ok: true, ...data },
    { headers: { "Cache-Control": "no-store" } }
  );
}
