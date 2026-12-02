import crypto from "node:crypto";
import path from "node:path";
import type { NextRequest } from "next/server";
import {
  getStorageMode,
  readJsonWithServerlessFallback,
  writeJsonWithServerlessFallback,
  type StorageMode,
} from "@/lib/growth/serverless-storage";
import type { AdminRole } from "@/lib/admin/validation";

export interface StoredAdminUser {
  id: string;
  adminId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  passwordHash: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface PublicAdminUser {
  id: string;
  adminId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  isActive: boolean;
  source: "env" | "store";
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

interface AdminUsersStoreFile {
  version: 1;
  claimedAt: string | null;
  users: StoredAdminUser[];
}

export interface AdminSessionPayload {
  sub: string;
  adminId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  source: "env" | "store";
  jti: string;
  iat: number;
  exp: number;
}

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_MAX_FAILURES = 5;

// In-memory ephemeral fallback key for dev/preview when ADMIN_SESSION_SECRET is unset
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString("hex");

// Precomputed dummy hash for constant-time rejection when account does not exist
const DUMMY_PASSWORD_HASH = hashPassword("piperesque-constant-time-dummy-guard");

// Server-side token revocation registry (jti -> exp epoch ms)
const revokedTokenRegistry = new Map<string, number>();

// Brute-force login tracking (key -> failure timestamps)
const failedLoginTracker = new Map<string, number[]>();

function getSessionSecret(env: NodeJS.ProcessEnv = process.env): string {
  const configured = (env.ADMIN_SESSION_SECRET || "").trim();
  if (configured.length >= 24) {
    return configured;
  }
  return EPHEMERAL_SESSION_SECRET;
}

export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto
    .scryptSync(plainPassword, salt, SCRYPT_KEYLEN, {
      N: SCRYPT_N,
      r: SCRYPT_R,
      p: SCRYPT_P,
    })
    .toString("hex");
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derived}`;
}

export function verifyPassword(plainPassword: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split("$");
    if (parts.length !== 6 || parts[0] !== "scrypt") {
      return false;
    }
    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    const salt = parts[4];
    const expectedHex = parts[5];

    if (
      !Number.isFinite(N) ||
      !Number.isFinite(r) ||
      !Number.isFinite(p) ||
      !salt ||
      !expectedHex
    ) {
      return false;
    }

    const expectedBuf = Buffer.from(expectedHex, "hex");
    const actualBuf = crypto.scryptSync(plainPassword, salt, expectedBuf.length, {
      N,
      r,
      p,
    });

    if (actualBuf.length !== expectedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function resolveAdminStorePath(
  fileName: "admin-users.json" | "admin-audit-logs.json" | "admin-content-overrides.json",
  rootDir: string = process.cwd()
): string {
  const baseDir = path.resolve(rootDir, "data");
  const resolved = path.resolve(baseDir, fileName);
  if (!resolved.startsWith(`${baseDir}${path.sep}`)) {
    throw new Error(`Invalid admin store path: ${fileName}`);
  }
  return resolved;
}

function readAdminUsersStore(rootDir: string = process.cwd()): AdminUsersStoreFile {
  const filePath = resolveAdminStorePath("admin-users.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<AdminUsersStoreFile>>(filePath, {
    rootDir,
  });
  if (!data || !Array.isArray(data.users)) {
    return { version: 1, claimedAt: null, users: [] };
  }
  return {
    version: 1,
    claimedAt: typeof data.claimedAt === "string" ? data.claimedAt : null,
    users: data.users,
  };
}

function writeAdminUsersStore(
  store: AdminUsersStoreFile,
  rootDir: string = process.cwd()
): StorageMode {
  const filePath = resolveAdminStorePath("admin-users.json", rootDir);
  const result = writeJsonWithServerlessFallback(filePath, store, { rootDir });
  return result.storageMode;
}

export function toPublicAdminUser(
  user: StoredAdminUser,
  source: "env" | "store" = "store"
): PublicAdminUser {
  return {
    id: user.id,
    adminId: user.adminId,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    isActive: user.isActive,
    source,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt,
  };
}

function getEnvConfiguredAdmin(
  env: NodeJS.ProcessEnv = process.env
): {
  id: string;
  adminId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  passwordHash?: string;
  plainPassword?: string;
} | null {
  const passwordHash = (env.ADMIN_PASSWORD_HASH || "").trim();
  const plainPassword = (env.ADMIN_PASSWORD || "").trim();
  if (!passwordHash && !plainPassword) {
    return null;
  }

  const email = (env.ADMIN_EMAIL || "admin@piperesque.com").trim().toLowerCase();
  const adminId = (env.ADMIN_ID || "admin").trim();

  return {
    id: "env-super-admin",
    adminId,
    email,
    displayName: (env.ADMIN_DISPLAY_NAME || "Company Super Admin").trim(),
    role: "super_admin",
    ...(passwordHash ? { passwordHash } : {}),
    ...(plainPassword ? { plainPassword } : {}),
  };
}

export function getAdminAuthStatus(
  rootDir: string = process.cwd(),
  env: NodeJS.ProcessEnv = process.env
): {
  needsSetup: boolean;
  configuredViaEnv: boolean;
  userCount: number;
  storageMode: StorageMode;
} {
  const envAdmin = getEnvConfiguredAdmin(env);
  const store = readAdminUsersStore(rootDir);
  const activeSuperAdmins = store.users.filter(
    (u) => u.isActive && u.role === "super_admin"
  );

  const configuredViaEnv = Boolean(envAdmin);
  const needsSetup = !configuredViaEnv && activeSuperAdmins.length === 0;

  return {
    needsSetup,
    configuredViaEnv,
    userCount: store.users.length + (configuredViaEnv ? 1 : 0),
    storageMode: getStorageMode({ rootDir, env }),
  };
}

/**
 * One-time atomic first-run Super Admin setup/claim.
 * Locks automatically once claimed or whenever ADMIN_EMAIL + password env vars are set.
 */
export function claimInitialSuperAdmin(
  input: {
    adminId: string;
    email: string;
    displayName: string;
    password: string;
  },
  rootDir: string = process.cwd(),
  env: NodeJS.ProcessEnv = process.env
): { ok: true; user: PublicAdminUser; storageMode: StorageMode } | { ok: false; error: string; status: number } {
  const status = getAdminAuthStatus(rootDir, env);
  if (status.configuredViaEnv) {
    return {
      ok: false,
      error: "Admin credentials are managed via server environment variables. Sign in directly.",
      status: 409,
    };
  }
  if (!status.needsSetup) {
    return {
      ok: false,
      error: "Initial Super Admin account has already been claimed. Please sign in.",
      status: 409,
    };
  }

  const now = new Date().toISOString();
  const normalizedEmail = input.email.trim().toLowerCase();
  const normalizedId = input.adminId.trim().toLowerCase();

  const newAdmin: StoredAdminUser = {
    id: `adm_${crypto.randomBytes(8).toString("hex")}`,
    adminId: normalizedId,
    email: normalizedEmail,
    displayName: input.displayName.trim(),
    role: "super_admin",
    passwordHash: hashPassword(input.password),
    isActive: true,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
  };

  const store: AdminUsersStoreFile = {
    version: 1,
    claimedAt: now,
    users: [newAdmin],
  };

  const storageMode = writeAdminUsersStore(store, rootDir);
  return {
    ok: true,
    user: toPublicAdminUser(newAdmin, "store"),
    storageMode,
  };
}

export function extractClientIp(req: NextRequest | Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export function checkLoginRateLimit(
  key: string,
  nowMs: number = Date.now()
): { allowed: boolean; retryAfterSeconds: number; remaining: number } {
  const existing = failedLoginTracker.get(key) ?? [];
  const recent = existing.filter((ts) => nowMs - ts < LOGIN_WINDOW_MS);
  if (recent.length === 0) {
    failedLoginTracker.delete(key);
  } else {
    failedLoginTracker.set(key, recent);
  }

  if (recent.length >= LOGIN_MAX_FAILURES) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + LOGIN_WINDOW_MS - nowMs) / 1000)
    );
    return { allowed: false, retryAfterSeconds, remaining: 0 };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: LOGIN_MAX_FAILURES - recent.length,
  };
}

export function recordFailedLogin(key: string, nowMs: number = Date.now()): void {
  const existing = failedLoginTracker.get(key) ?? [];
  const recent = existing.filter((ts) => nowMs - ts < LOGIN_WINDOW_MS);
  recent.push(nowMs);
  failedLoginTracker.set(key, recent);
}

export function clearLoginFailures(key: string): void {
  failedLoginTracker.delete(key);
}

export function resetLoginRateLimitsForTests(): void {
  failedLoginTracker.clear();
  revokedTokenRegistry.clear();
}

export function authenticateAdminCredentials(
  identifier: string,
  password: string,
  rootDir: string = process.cwd(),
  env: NodeJS.ProcessEnv = process.env
): { ok: true; user: PublicAdminUser } | { ok: false; error: string } {
  const normalized = identifier.trim().toLowerCase();

  // 1. Environment-configured Super Admin always takes precedence when present
  const envAdmin = getEnvConfiguredAdmin(env);
  if (
    envAdmin &&
    (normalized === envAdmin.email || normalized === envAdmin.adminId.toLowerCase())
  ) {
    let valid = false;
    if (envAdmin.passwordHash) {
      valid = verifyPassword(password, envAdmin.passwordHash);
    } else if (envAdmin.plainPassword) {
      const a = Buffer.from(password, "utf-8");
      const b = Buffer.from(envAdmin.plainPassword, "utf-8");
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    }
    if (valid) {
      const now = new Date().toISOString();
      return {
        ok: true,
        user: {
          id: envAdmin.id,
          adminId: envAdmin.adminId,
          email: envAdmin.email,
          displayName: envAdmin.displayName,
          role: "super_admin",
          isActive: true,
          source: "env",
          createdAt: now,
          updatedAt: now,
          lastLoginAt: now,
        },
      };
    }
    return { ok: false, error: "Invalid Admin ID/email or password." };
  }

  // 2. Persisted Admin Store lookup
  const store = readAdminUsersStore(rootDir);
  const idx = store.users.findIndex(
    (u) =>
      u.email.toLowerCase() === normalized ||
      u.adminId.toLowerCase() === normalized
  );

  if (idx === -1) {
    // Constant-time dummy check prevents timing enumeration
    verifyPassword(password, DUMMY_PASSWORD_HASH);
    return { ok: false, error: "Invalid Admin ID/email or password." };
  }

  const matched = store.users[idx];
  const passwordValid = verifyPassword(password, matched.passwordHash);
  if (!passwordValid || !matched.isActive) {
    return { ok: false, error: "Invalid Admin ID/email or password." };
  }

  const now = new Date().toISOString();
  store.users[idx] = {
    ...matched,
    lastLoginAt: now,
    updatedAt: now,
  };
  writeAdminUsersStore(store, rootDir);

  return {
    ok: true,
    user: toPublicAdminUser(store.users[idx], "store"),
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const mod = padded.length % 4;
  const suffix = mod === 0 ? "" : "=".repeat(4 - mod);
  return Buffer.from(padded + suffix, "base64").toString("utf-8");
}

function signPayloadSegment(encodedPayload: string, secret: string): string {
  return base64UrlEncode(
    crypto.createHmac("sha256", secret).update(encodedPayload).digest()
  );
}

export function issueAdminSessionToken(
  user: PublicAdminUser,
  env: NodeJS.ProcessEnv = process.env
): { token: string; expiresAt: string; payload: AdminSessionPayload } {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    sub: user.id,
    adminId: user.adminId,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    source: user.source,
    jti: crypto.randomBytes(12).toString("hex"),
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayloadSegment(encodedPayload, getSessionSecret(env));
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(payload.exp * 1000).toISOString(),
    payload,
  };
}

function pruneRevokedTokens(): void {
  const nowMs = Date.now();
  for (const [jti, expMs] of revokedTokenRegistry.entries()) {
    if (expMs <= nowMs) {
      revokedTokenRegistry.delete(jti);
    }
  }
}

export function revokeAdminSessionToken(
  token: string,
  env: NodeJS.ProcessEnv = process.env
): boolean {
  const verified = verifyAdminSessionToken(token, env);
  if (!verified) return false;
  pruneRevokedTokens();
  revokedTokenRegistry.set(verified.jti, verified.exp * 1000);
  return true;
}

export function verifyAdminSessionToken(
  token: string,
  env: NodeJS.ProcessEnv = process.env
): AdminSessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = signPayloadSegment(encodedPayload, getSessionSecret(env));
  const a = Buffer.from(providedSig, "utf-8");
  const b = Buffer.from(expectedSig, "utf-8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(encodedPayload)) as AdminSessionPayload;
    if (
      !parsed ||
      typeof parsed.sub !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.jti !== "string"
    ) {
      return null;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (parsed.exp <= nowSec) {
      return null;
    }
    pruneRevokedTokens();
    if (revokedTokenRegistry.has(parsed.jti)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(req: NextRequest | Request): string | null {
  const header = req.headers.get("authorization") || "";
  if (!header.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  const token = header.slice(7).trim();
  return token || null;
}

const ROLE_WEIGHT: Record<AdminRole, number> = {
  editor: 1,
  super_admin: 2,
};

export function requireAdminSession(
  req: NextRequest | Request,
  options: {
    minRole?: AdminRole;
    rootDir?: string;
    env?: NodeJS.ProcessEnv;
  } = {}
):
  | { ok: true; session: AdminSessionPayload; token: string }
  | { ok: false; status: number; error: string } {
  const token = extractBearerToken(req);
  if (!token) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required. Please sign in to the Admin Panel.",
    };
  }

  const session = verifyAdminSessionToken(token, options.env);
  if (!session) {
    return {
      ok: false,
      status: 401,
      error: "Your admin session has expired or been revoked. Please sign in again.",
    };
  }

  // Re-verify persisted store user is still active and sync latest role
  if (session.source === "store") {
    const store = readAdminUsersStore(options.rootDir);
    const current = store.users.find((u) => u.id === session.sub);
    if (!current || !current.isActive) {
      return {
        ok: false,
        status: 403,
        error: "This admin account has been deactivated.",
      };
    }
    session.role = current.role;
    session.displayName = current.displayName;
  }

  const minRole = options.minRole ?? "editor";
  if (ROLE_WEIGHT[session.role] < ROLE_WEIGHT[minRole]) {
    return {
      ok: false,
      status: 403,
      error: "Insufficient permissions. Super Admin access is required for this action.",
    };
  }

  return { ok: true, session, token };
}

export function listAdminUsers(
  rootDir: string = process.cwd(),
  env: NodeJS.ProcessEnv = process.env
): PublicAdminUser[] {
  const results: PublicAdminUser[] = [];
  const envAdmin = getEnvConfiguredAdmin(env);
  if (envAdmin) {
    results.push({
      id: envAdmin.id,
      adminId: envAdmin.adminId,
      email: envAdmin.email,
      displayName: envAdmin.displayName,
      role: "super_admin",
      isActive: true,
      source: "env",
      createdAt: "Environment Managed",
      updatedAt: "Environment Managed",
      lastLoginAt: null,
    });
  }

  const store = readAdminUsersStore(rootDir);
  for (const user of store.users) {
    results.push(toPublicAdminUser(user, "store"));
  }
  return results;
}

export function createAdminUser(
  input: {
    adminId: string;
    email: string;
    displayName: string;
    role: AdminRole;
    password: string;
  },
  rootDir: string = process.cwd()
): { ok: true; user: PublicAdminUser; storageMode: StorageMode } | { ok: false; error: string; status: number } {
  const store = readAdminUsersStore(rootDir);
  const normalizedEmail = input.email.trim().toLowerCase();
  const normalizedId = input.adminId.trim().toLowerCase();

  const duplicate = store.users.find(
    (u) =>
      u.email.toLowerCase() === normalizedEmail ||
      u.adminId.toLowerCase() === normalizedId
  );
  if (duplicate) {
    return {
      ok: false,
      error: "An admin account with this ID or email already exists.",
      status: 409,
    };
  }

  const now = new Date().toISOString();
  const created: StoredAdminUser = {
    id: `adm_${crypto.randomBytes(8).toString("hex")}`,
    adminId: normalizedId,
    email: normalizedEmail,
    displayName: input.displayName.trim(),
    role: input.role,
    passwordHash: hashPassword(input.password),
    isActive: true,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
  };

  store.users.push(created);
  const storageMode = writeAdminUsersStore(store, rootDir);
  return {
    ok: true,
    user: toPublicAdminUser(created, "store"),
    storageMode,
  };
}

export function updateAdminUserAccount(
  input: {
    id: string;
    displayName?: string;
    role?: AdminRole;
    isActive?: boolean;
    newPassword?: string;
  },
  actorId: string,
  rootDir: string = process.cwd()
): { ok: true; user: PublicAdminUser; storageMode: StorageMode } | { ok: false; error: string; status: number } {
  if (input.id === "env-super-admin") {
    return {
      ok: false,
      error: "Environment-configured Super Admin must be updated via server environment variables.",
      status: 400,
    };
  }

  const store = readAdminUsersStore(rootDir);
  const idx = store.users.findIndex((u) => u.id === input.id);
  if (idx === -1) {
    return { ok: false, error: "Admin user not found.", status: 404 };
  }

  const target = store.users[idx];
  const activeSuperAdmins = store.users.filter(
    (u) => u.isActive && u.role === "super_admin"
  );

  const removingSuperPrivilege =
    target.role === "super_admin" &&
    (input.role === "editor" || input.isActive === false);

  if (removingSuperPrivilege && activeSuperAdmins.length <= 1) {
    return {
      ok: false,
      error: "Cannot demote or deactivate the last remaining active Super Admin.",
      status: 400,
    };
  }

  if (target.id === actorId && input.isActive === false) {
    return {
      ok: false,
      error: "You cannot deactivate your own active session account.",
      status: 400,
    };
  }

  const now = new Date().toISOString();
  const updated: StoredAdminUser = {
    ...target,
    displayName: input.displayName?.trim() || target.displayName,
    role: input.role ?? target.role,
    isActive: typeof input.isActive === "boolean" ? input.isActive : target.isActive,
    passwordHash: input.newPassword
      ? hashPassword(input.newPassword)
      : target.passwordHash,
    updatedAt: now,
  };

  store.users[idx] = updated;
  const storageMode = writeAdminUsersStore(store, rootDir);
  return {
    ok: true,
    user: toPublicAdminUser(updated, "store"),
    storageMode,
  };
}

export function deleteAdminUserAccount(
  id: string,
  actorId: string,
  rootDir: string = process.cwd()
): { ok: true; deletedEmail: string; storageMode: StorageMode } | { ok: false; error: string; status: number } {
  if (id === "env-super-admin") {
    return {
      ok: false,
      error: "Environment-configured Super Admin cannot be deleted from the UI.",
      status: 400,
    };
  }
  if (id === actorId) {
    return {
      ok: false,
      error: "You cannot delete your own active account.",
      status: 400,
    };
  }

  const store = readAdminUsersStore(rootDir);
  const target = store.users.find((u) => u.id === id);
  if (!target) {
    return { ok: false, error: "Admin user not found.", status: 404 };
  }

  const remainingSuperAdmins = store.users.filter(
    (u) => u.id !== id && u.isActive && u.role === "super_admin"
  );
  if (target.role === "super_admin" && remainingSuperAdmins.length === 0) {
    return {
      ok: false,
      error: "Cannot delete the last remaining active Super Admin.",
      status: 400,
    };
  }

  store.users = store.users.filter((u) => u.id !== id);
  const storageMode = writeAdminUsersStore(store, rootDir);
  return {
    ok: true,
    deletedEmail: target.email,
    storageMode,
  };
}
