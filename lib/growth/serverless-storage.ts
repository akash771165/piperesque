import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type StorageMode = "ephemeral_tmp" | "persistent_db" | "local_fs";

export const TMP_STORAGE_ROOT = path.resolve("/tmp/piperesque-data");

let runtimeFallbackTriggered = false;

export function isPersistentDbConfigured(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return Boolean(
    (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) ||
      (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) ||
      (env.KV_REST_API_URL && env.KV_REST_API_TOKEN) ||
      env.FIREBASE_PROJECT_ID
  );
}

export function isServerlessReadOnlyEnv(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return (
    env.VERCEL === "1" ||
    env.VERCEL === "true" ||
    Boolean(env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(env.NETLIFY)
  );
}

export function isReadOnlyFsError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as NodeJS.ErrnoException).code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

function isDefaultWorkspaceRoot(rootDir: string): boolean {
  return path.resolve(rootDir) === path.resolve(process.cwd());
}

/**
 * Resolves a safe mirror path confined strictly inside `/tmp/piperesque-data/`.
 * Rejects any path traversal attempt escaping the tmp root.
 */
export function resolveTmpMirrorPath(
  targetFilePath: string,
  rootDir: string = process.cwd(),
  tmpBaseDir: string = TMP_STORAGE_ROOT
): string {
  const normalizedTmpRoot = path.resolve(tmpBaseDir);
  const normalizedRoot = path.resolve(rootDir);
  const resolvedTarget = path.isAbsolute(targetFilePath)
    ? path.resolve(targetFilePath)
    : path.resolve(normalizedRoot, targetFilePath);

  let rel = path.relative(normalizedRoot, resolvedTarget);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
    // Fallback to basename inside tmp root when target is already outside rootDir
    const baseName = path.basename(resolvedTarget);
    if (!baseName || baseName === "." || baseName === "..") {
      throw new Error("Invalid file target for serverless tmp storage.");
    }
    rel = path.join("misc", baseName);
  }

  const mirrored = path.resolve(normalizedTmpRoot, rel);
  if (!mirrored.startsWith(`${normalizedTmpRoot}${path.sep}`)) {
    throw new Error(
      `Serverless tmp path escapes allowed directory (${normalizedTmpRoot}).`
    );
  }
  return mirrored;
}

export function getStorageMode(
  options: {
    rootDir?: string;
    env?: NodeJS.ProcessEnv;
    usedTmpFallback?: boolean;
  } = {}
): StorageMode {
  const env = options.env ?? process.env;
  const rootDir = options.rootDir ?? process.cwd();
  if (isPersistentDbConfigured(env)) {
    return "persistent_db";
  }
  if (
    options.usedTmpFallback ||
    (isDefaultWorkspaceRoot(rootDir) &&
      (isServerlessReadOnlyEnv(env) || runtimeFallbackTriggered))
  ) {
    return "ephemeral_tmp";
  }
  return "local_fs";
}

function atomicWriteFile(filePath: string, serialized: string): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${crypto
    .randomBytes(4)
    .toString("hex")}.tmp`;
  try {
    fs.writeFileSync(tmpPath, serialized, "utf-8");
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) {
        fs.unlinkSync(tmpPath);
      }
    } catch {
      // Best-effort cleanup of temp artifact
    }
    throw err;
  }
}

/**
 * Writes JSON atomically while guaranteeing Vercel/serverless safety:
 * - On Vercel (`VERCEL=1`) for default workspace files, writes directly to
 *   `/tmp/piperesque-data/<relativePath>` to avoid `EROFS` crashes.
 * - On any unexpected `EROFS` / `EACCES` / `EPERM` error, transparently falls
 *   back to `/tmp/piperesque-data/<relativePath>`.
 */
export function writeJsonWithServerlessFallback(
  targetFilePath: string,
  payload: unknown,
  options: {
    rootDir?: string;
    env?: NodeJS.ProcessEnv;
    tmpBaseDir?: string;
  } = {}
): {
  filePath: string;
  storageMode: StorageMode;
  usedTmpFallback: boolean;
} {
  const rootDir = options.rootDir ?? process.cwd();
  const env = options.env ?? process.env;
  const tmpBaseDir = options.tmpBaseDir ?? TMP_STORAGE_ROOT;
  const serialized = `${JSON.stringify(payload, null, 2)}\n`;

  const shouldPreferTmp =
    isServerlessReadOnlyEnv(env) &&
    (isDefaultWorkspaceRoot(rootDir) || Boolean(options.tmpBaseDir));

  if (shouldPreferTmp) {
    const mirrorPath = resolveTmpMirrorPath(targetFilePath, rootDir, tmpBaseDir);
    atomicWriteFile(mirrorPath, serialized);
    if (isDefaultWorkspaceRoot(rootDir)) {
      runtimeFallbackTriggered = true;
    }
    return {
      filePath: mirrorPath,
      storageMode: isPersistentDbConfigured(env)
        ? "persistent_db"
        : "ephemeral_tmp",
      usedTmpFallback: true,
    };
  }

  try {
    atomicWriteFile(targetFilePath, serialized);
    return {
      filePath: targetFilePath,
      storageMode: isPersistentDbConfigured(env) ? "persistent_db" : "local_fs",
      usedTmpFallback: false,
    };
  } catch (err) {
    if (!isReadOnlyFsError(err)) {
      throw err;
    }
    const mirrorPath = resolveTmpMirrorPath(targetFilePath, rootDir, tmpBaseDir);
    atomicWriteFile(mirrorPath, serialized);
    if (isDefaultWorkspaceRoot(rootDir)) {
      runtimeFallbackTriggered = true;
    }
    return {
      filePath: mirrorPath,
      storageMode: isPersistentDbConfigured(env)
        ? "persistent_db"
        : "ephemeral_tmp",
      usedTmpFallback: true,
    };
  }
}

/**
 * Reads JSON with serverless read-through support:
 * Checks `/tmp/piperesque-data/<relativePath>` first when running in serverless
 * mode (or after a runtime fallback), then falls back to the bundled file at
 * `targetFilePath`.
 */
export function readJsonWithServerlessFallback<T>(
  targetFilePath: string,
  options: {
    rootDir?: string;
    env?: NodeJS.ProcessEnv;
    tmpBaseDir?: string;
  } = {}
): {
  data: T | null;
  filePath: string | null;
  fromTmp: boolean;
} {
  const rootDir = options.rootDir ?? process.cwd();
  const env = options.env ?? process.env;
  const tmpBaseDir = options.tmpBaseDir ?? TMP_STORAGE_ROOT;

  const checkTmpFirst =
    Boolean(options.tmpBaseDir) ||
    (isDefaultWorkspaceRoot(rootDir) &&
      (isServerlessReadOnlyEnv(env) || runtimeFallbackTriggered));

  if (checkTmpFirst) {
    try {
      const mirrorPath = resolveTmpMirrorPath(
        targetFilePath,
        rootDir,
        tmpBaseDir
      );
      if (fs.existsSync(mirrorPath)) {
        const parsed = JSON.parse(fs.readFileSync(mirrorPath, "utf-8")) as T;
        return { data: parsed, filePath: mirrorPath, fromTmp: true };
      }
    } catch {
      // Fall through to bundled targetFilePath
    }
  }

  try {
    if (fs.existsSync(targetFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(targetFilePath, "utf-8")) as T;
      return { data: parsed, filePath: targetFilePath, fromTmp: false };
    }
  } catch {
    // Ignore parse errors
  }

  return { data: null, filePath: null, fromTmp: false };
}

/**
 * Checks whether a JSON file exists either in the serverless `/tmp` mirror
 * or at the bundled `targetFilePath`.
 */
export function existsWithServerlessFallback(
  targetFilePath: string,
  options: {
    rootDir?: string;
    env?: NodeJS.ProcessEnv;
    tmpBaseDir?: string;
  } = {}
): boolean {
  const rootDir = options.rootDir ?? process.cwd();
  const env = options.env ?? process.env;
  const tmpBaseDir = options.tmpBaseDir ?? TMP_STORAGE_ROOT;

  if (
    Boolean(options.tmpBaseDir) ||
    (isDefaultWorkspaceRoot(rootDir) &&
      (isServerlessReadOnlyEnv(env) || runtimeFallbackTriggered))
  ) {
    try {
      const mirrorPath = resolveTmpMirrorPath(
        targetFilePath,
        rootDir,
        tmpBaseDir
      );
      if (fs.existsSync(mirrorPath)) {
        return true;
      }
    } catch {
      // Continue to target check
    }
  }
  return fs.existsSync(targetFilePath);
}
