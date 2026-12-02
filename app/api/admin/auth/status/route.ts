import { NextResponse } from "next/server";
import { getAdminAuthStatus } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = getAdminAuthStatus();
  return NextResponse.json(
    { ok: true, ...status },
    { headers: { "Cache-Control": "no-store" } }
  );
}
