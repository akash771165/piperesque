import { NextRequest, NextResponse } from "next/server";
import {
  authenticateAdminCredentials,
  checkLoginRateLimit,
  clearLoginFailures,
  extractClientIp,
  issueAdminSessionToken,
  recordFailedLogin,
} from "@/lib/admin/auth";
import { appendAdminAuditLog } from "@/lib/admin/store";
import { adminLoginSchema } from "@/lib/admin/validation";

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

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Enter your Admin ID/email and password.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ip = extractClientIp(req);
  const normalizedId = parsed.data.identifier.toLowerCase();
  const rateKey = `${ip}::${normalizedId}`;
  const ipOnlyKey = `ip::${ip}`;

  const accountLimit = checkLoginRateLimit(rateKey);
  const ipLimit = checkLoginRateLimit(ipOnlyKey);

  if (!accountLimit.allowed || !ipLimit.allowed) {
    const retryAfter = Math.max(accountLimit.retryAfterSeconds, ipLimit.retryAfterSeconds);
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error: `Too many failed sign-in attempts. Please wait ${Math.ceil(retryAfter / 60)} minute(s) before trying again.`,
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(retryAfter),
        },
      }
    );
  }

  const auth = authenticateAdminCredentials(parsed.data.identifier, parsed.data.password);
  if (!auth.ok) {
    recordFailedLogin(rateKey);
    recordFailedLogin(ipOnlyKey);
    appendAdminAuditLog({
      actorId: "anonymous",
      actorEmail: normalizedId,
      actorRole: "system",
      action: "auth.login_failed",
      resourceType: "auth",
      resourceId: normalizedId,
      summary: "Rejected admin sign-in attempt due to invalid credentials.",
      ip,
    });
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  clearLoginFailures(rateKey);
  clearLoginFailures(ipOnlyKey);
  const session = issueAdminSessionToken(auth.user);

  appendAdminAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "auth.login_success",
    resourceType: "auth",
    resourceId: auth.user.id,
    summary: `Signed into Admin Panel (${auth.user.role}).`,
    ip,
  });

  return NextResponse.json(
    {
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      user: auth.user,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
