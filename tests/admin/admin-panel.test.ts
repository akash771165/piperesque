import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  authenticateAdminCredentials,
  checkLoginRateLimit,
  claimInitialSuperAdmin,
  createAdminUser,
  deleteAdminUserAccount,
  getAdminAuthStatus,
  hashPassword,
  issueAdminSessionToken,
  recordFailedLogin,
  requireAdminSession,
  resetLoginRateLimitsForTests,
  revokeAdminSessionToken,
  verifyAdminSessionToken,
  verifyPassword,
} from "@/lib/admin/auth";
import {
  appendAdminAuditLog,
  deleteAdminBlogPost,
  deleteAdminSeoOverride,
  readAdminAuditLogs,
  upsertAdminBlogPost,
  upsertAdminSeoOverride,
} from "@/lib/admin/store";
import { getPageSeoOverride } from "@/lib/growth/closed-loop-store";

describe("Company Admin Panel — Auth, RBAC, Rate Limiting, SEO & CMS", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "piperesque-admin-test-"));
    fs.mkdirSync(path.join(tmpDir, "data"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "content", "blogs"), { recursive: true });
    resetLoginRateLimitsForTests();
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("hashes passwords with salted scrypt and verifies in constant time", () => {
    const hash1 = hashPassword("StrongPlumbingPass!2026");
    const hash2 = hashPassword("StrongPlumbingPass!2026");

    expect(hash1).toMatch(/^scrypt\$16384\$8\$1\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
    expect(hash1).not.toBe(hash2);
    expect(verifyPassword("StrongPlumbingPass!2026", hash1)).toBe(true);
    expect(verifyPassword("WrongPassword!2026", hash1)).toBe(false);
  });

  it("supports one-time first-run Super Admin claim and locks setup afterwards", () => {
    const cleanEnv = {} as NodeJS.ProcessEnv;
    expect(getAdminAuthStatus(tmpDir, cleanEnv).needsSetup).toBe(true);

    const claim = claimInitialSuperAdmin(
      {
        adminId: "hq.admin",
        email: "ops@piperesque.com",
        displayName: "Houston HQ Admin",
        password: "SuperSecurePassword!2026",
      },
      tmpDir,
      cleanEnv
    );
    expect(claim.ok).toBe(true);
    expect(getAdminAuthStatus(tmpDir, cleanEnv).needsSetup).toBe(false);

    // Second claim attempt must fail with 409 Conflict
    const secondClaim = claimInitialSuperAdmin(
      {
        adminId: "attacker",
        email: "attacker@example.com",
        displayName: "Attacker",
        password: "AnotherPassword!2026",
      },
      tmpDir,
      cleanEnv
    );
    expect(secondClaim.ok).toBe(false);
    if (!secondClaim.ok) {
      expect(secondClaim.status).toBe(409);
    }

    // Login works by both Admin ID and Email
    const loginById = authenticateAdminCredentials(
      "hq.admin",
      "SuperSecurePassword!2026",
      tmpDir,
      cleanEnv
    );
    expect(loginById.ok).toBe(true);

    const loginByEmail = authenticateAdminCredentials(
      "ops@piperesque.com",
      "SuperSecurePassword!2026",
      tmpDir,
      cleanEnv
    );
    expect(loginByEmail.ok).toBe(true);
  });

  it("prioritizes env-configured Super Admin credentials over first-run setup", () => {
    const envWithAdmin = {
      ADMIN_ID: "root_ops",
      ADMIN_EMAIL: "ceo@piperesque.com",
      ADMIN_PASSWORD_HASH: hashPassword("EnvProtectedSecret!2026"),
    } as unknown as NodeJS.ProcessEnv;

    const status = getAdminAuthStatus(tmpDir, envWithAdmin);
    expect(status.configuredViaEnv).toBe(true);
    expect(status.needsSetup).toBe(false);

    const login = authenticateAdminCredentials(
      "ceo@piperesque.com",
      "EnvProtectedSecret!2026",
      tmpDir,
      envWithAdmin
    );
    expect(login.ok).toBe(true);
    if (login.ok) {
      expect(login.user.role).toBe("super_admin");
      expect(login.user.source).toBe("env");
    }
  });

  it("enforces RBAC (Editor vs Super Admin) and instant server-side token revocation", () => {
    const cleanEnv = {} as NodeJS.ProcessEnv;
    const superClaim = claimInitialSuperAdmin(
      {
        adminId: "boss",
        email: "boss@piperesque.com",
        displayName: "Boss",
        password: "BossPassword!2026",
      },
      tmpDir,
      cleanEnv
    );
    expect(superClaim.ok).toBe(true);

    const editorCreate = createAdminUser(
      {
        adminId: "seo.writer",
        email: "editor@piperesque.com",
        displayName: "SEO Editor",
        role: "editor",
        password: "EditorPassword!2026",
      },
      tmpDir
    );
    expect(editorCreate.ok).toBe(true);
    if (!editorCreate.ok || !superClaim.ok) return;

    const editorToken = issueAdminSessionToken(editorCreate.user, cleanEnv).token;
    const superToken = issueAdminSessionToken(superClaim.user, cleanEnv).token;

    const editorReq = new Request("https://www.piperesque.com/api/admin/seo", {
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    const superReq = new Request("https://www.piperesque.com/api/admin/users", {
      headers: { Authorization: `Bearer ${superToken}` },
    });

    // Editor allowed on editor routes, denied 403 on super_admin routes
    expect(requireAdminSession(editorReq, { minRole: "editor", rootDir: tmpDir, env: cleanEnv }).ok).toBe(true);
    const forbidden = requireAdminSession(editorReq, { minRole: "super_admin", rootDir: tmpDir, env: cleanEnv });
    expect(forbidden.ok).toBe(false);
    if (!forbidden.ok) expect(forbidden.status).toBe(403);

    // Super Admin allowed on super_admin routes
    expect(requireAdminSession(superReq, { minRole: "super_admin", rootDir: tmpDir, env: cleanEnv }).ok).toBe(true);

    // Revoking token invalidates it immediately
    expect(revokeAdminSessionToken(editorToken, cleanEnv)).toBe(true);
    expect(verifyAdminSessionToken(editorToken, cleanEnv)).toBeNull();

    // Super Admin cannot delete self, can delete editor
    const selfDel = deleteAdminUserAccount(superClaim.user.id, superClaim.user.id, tmpDir);
    expect(selfDel.ok).toBe(false);
    const editorDel = deleteAdminUserAccount(editorCreate.user.id, superClaim.user.id, tmpDir);
    expect(editorDel.ok).toBe(true);
  });

  it("blocks brute-force sign-in attempts after 5 failures", () => {
    const key = "203.0.113.10::admin@piperesque.com";
    const base = Date.now();
    for (let i = 0; i < 5; i++) {
      expect(checkLoginRateLimit(key, base + i * 1000).allowed).toBe(true);
      recordFailedLogin(key, base + i * 1000);
    }
    const blocked = checkLoginRateLimit(key, base + 6000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("sanitizes affiliate-restricted copy, rejects unsafe canonicals, and logs audit events", () => {
    const saved = upsertAdminSeoOverride(
      {
        page: "/services/sewer-line-repair",
        title: "Best in Town Sewer Repair $99 Houston TX",
        description:
          "Cheapest sewer backup dispatch with free estimate in Houston, TX. Licensed technicians available 24/7. Call (877) 587-3986 now.",
        canonicalUrl: "https://www.piperesque.com/services/sewer-line-repair",
        noindex: false,
      },
      "ops@piperesque.com",
      tmpDir
    );

    expect(saved.complianceModified).toBe(true);
    expect(saved.override.title).not.toMatch(/best in town|\$99/i);
    expect(saved.override.description).not.toMatch(/cheapest|free estimate/i);

    const liveOverride = getPageSeoOverride("/services/sewer-line-repair", tmpDir);
    expect(liveOverride?.canonicalUrl).toBe(
      "https://www.piperesque.com/services/sewer-line-repair"
    );

    // Reject javascript: canonical URLs
    expect(() =>
      upsertAdminSeoOverride(
        {
          page: "/services/leak-detection",
          title: "Leak Detection Houston TX",
          description: "Non-invasive leak detection across Houston, TX. Call (877) 587-3986.",
          canonicalUrl: "javascript:alert(1)",
        },
        "ops@piperesque.com",
        tmpDir
      )
    ).toThrow(/Canonical URL/i);

    expect(deleteAdminSeoOverride("/services/sewer-line-repair", tmpDir).deleted).toBe(true);

    appendAdminAuditLog(
      {
        actorId: "adm_1",
        actorEmail: "ops@piperesque.com",
        actorRole: "super_admin",
        action: "seo.upsert",
        resourceType: "seo",
        resourceId: "/services/sewer-line-repair",
        summary: "Updated metadata.",
        ip: "127.0.0.1",
      },
      tmpDir
    );
    expect(readAdminAuditLogs(10, tmpDir)).toHaveLength(1);
  });

  it("creates and deletes JSON CMS blog posts safely while blocking path traversal", () => {
    const created = upsertAdminBlogPost(
      {
        slug: "houston-main-shutoff-guide",
        title: "How to Find Your Main Water Shutoff in Houston, TX",
        description:
          "Learn where Houston homes place the main water shutoff valve and when to call (877) 587-3986 for 24/7 emergency dispatch.",
        category: "Emergency Plumbing",
        author: "PipeResque Editorial",
        readingTime: "4 min read",
        keywords: ["main water shutoff houston"],
        introduction: ["Shutting off your main valve limits water damage during a burst pipe."],
        sections: [
          {
            heading: "Locate Your Exterior Valve",
            paragraphs: ["Check near your front hose bib or near the street meter box."],
          },
        ],
        faqs: [
          {
            question: "Where is the main shutoff valve in Houston homes?",
            answer: "Most Houston slab homes have a gate or ball valve along the front exterior wall.",
          },
        ],
      },
      "ops@piperesque.com",
      tmpDir
    );

    expect(created.slug).toBe("houston-main-shutoff-guide");
    expect(
      fs.existsSync(path.join(tmpDir, "content", "blogs", "houston-main-shutoff-guide.json"))
    ).toBe(true);

    // Block path traversal slug
    expect(() =>
      upsertAdminBlogPost(
        {
          slug: "../../etc/passwd",
          title: "Traversal Attempt",
          description: "Invalid slug traversal attempt blocked safely.",
          category: "Test",
          author: "Test",
          readingTime: "1 min",
          keywords: [],
          introduction: ["Blocked"],
          sections: [],
          faqs: [],
        },
        "ops@piperesque.com",
        tmpDir
      )
    ).toThrow(/Invalid blog slug/i);

    expect(deleteAdminBlogPost("houston-main-shutoff-guide", tmpDir).deleted).toBe(true);
  });
});
