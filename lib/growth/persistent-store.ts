import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getStorageMode,
  isPersistentDbConfigured,
  readJsonWithServerlessFallback,
  writeJsonWithServerlessFallback,
  type StorageMode,
} from "@/lib/growth/serverless-storage";

export type PersistentBackendName = "supabase" | "upstash_kv" | "none";

export type GrowthStoreKey =
  | "revenue-store"
  | "gsc-store"
  | "seo-overrides"
  | "gsc-opportunities"
  | "gsc-errors";

const GROWTH_KV_TABLE = "growth_kv_store";
const KV_KEY_PREFIX = "piperesque:growth:";
const REQUEST_TIMEOUT_MS = 4000;

const ALLOWED_STORE_KEYS = new Set<string>([
  "revenue-store",
  "gsc-store",
  "seo-overrides",
  "gsc-opportunities",
  "gsc-errors",
]);

let cachedSupabaseClient: { url: string; key: string; client: SupabaseClient } | null = null;

export function getPersistentBackendName(
  env: NodeJS.ProcessEnv = process.env
): PersistentBackendName {
  if (env.SUPABASE_URL?.trim() && env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    return "supabase";
  }
  if (
    (env.UPSTASH_REDIS_REST_URL?.trim() && env.UPSTASH_REDIS_REST_TOKEN?.trim()) ||
    (env.KV_REST_API_URL?.trim() && env.KV_REST_API_TOKEN?.trim())
  ) {
    return "upstash_kv";
  }
  return "none";
}

function getSupabaseAdminClient(
  env: NodeJS.ProcessEnv = process.env
): SupabaseClient | null {
  const url = env.SUPABASE_URL?.trim();
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;

  if (
    cachedSupabaseClient &&
    cachedSupabaseClient.url === url &&
    cachedSupabaseClient.key === serviceKey
  ) {
    return cachedSupabaseClient.client;
  }

  const client = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  cachedSupabaseClient = { url, key: serviceKey, client };
  return client;
}

function getUpstashConfig(
  env: NodeJS.ProcessEnv = process.env
): { restUrl: string; restToken: string } | null {
  const restUrl =
    env.UPSTASH_REDIS_REST_URL?.trim() || env.KV_REST_API_URL?.trim() || "";
  const restToken =
    env.UPSTASH_REDIS_REST_TOKEN?.trim() || env.KV_REST_API_TOKEN?.trim() || "";
  if (!restUrl || !restToken) return null;
  try {
    const parsed = new URL(restUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return { restUrl: restUrl.replace(/\/+$/, ""), restToken };
  } catch {
    return null;
  }
}

export interface PersistentStoreOptions {
  env?: NodeJS.ProcessEnv;
  rootDir?: string;
  fetchImpl?: typeof fetch;
}

function validateStoreKey(storeKey: string): GrowthStoreKey {
  if (!ALLOWED_STORE_KEYS.has(storeKey)) {
    throw new Error(`Unsupported Growth persistent store key: ${storeKey}`);
  }
  return storeKey as GrowthStoreKey;
}

/**
 * Reads a JSON store from Supabase (`growth_kv_store`) or Upstash/Vercel KV.
 * Returns `null` cleanly if no persistent backend is configured or if unavailable.
 */
export async function readFromPersistentStore<T>(
  storeKey: GrowthStoreKey,
  options: PersistentStoreOptions = {}
): Promise<T | null> {
  const safeKey = validateStoreKey(storeKey);
  const env = options.env ?? process.env;
  if (
    (env.NODE_ENV === "test" || Boolean(env.VITEST)) &&
    !options.fetchImpl &&
    env.PERSISTENT_STORE_ENABLE_IN_TEST !== "true"
  ) {
    return null;
  }
  const backend = getPersistentBackendName(env);
  if (backend === "none") return null;

  if (backend === "supabase") {
    try {
      const client = getSupabaseAdminClient(env);
      if (!client) return null;
      const { data, error } = await client
        .from(GROWTH_KV_TABLE)
        .select("payload")
        .eq("store_key", safeKey)
        .maybeSingle();

      if (error || !data || typeof data.payload !== "object" || data.payload === null) {
        return null;
      }
      return data.payload as T;
    } catch {
      return null;
    }
  }

  if (backend === "upstash_kv") {
    const cfg = getUpstashConfig(env);
    if (!cfg) return null;
    const fetchImpl = options.fetchImpl ?? fetch;
    try {
      const encodedKey = encodeURIComponent(`${KV_KEY_PREFIX}${safeKey}`);
      const res = await fetchImpl(`${cfg.restUrl}/get/${encodedKey}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${cfg.restToken}`,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) return null;
      const body = (await res.json()) as { result?: unknown };
      if (!body || body.result === null || body.result === undefined) {
        return null;
      }
      if (typeof body.result === "string") {
        return JSON.parse(body.result) as T;
      }
      if (typeof body.result === "object") {
        return body.result as T;
      }
      return null;
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Persists a JSON payload into Supabase (`growth_kv_store`) or Upstash/Vercel KV.
 * Fails safely without throwing unhandled errors so local/tmp write-through stays reliable.
 */
export async function writeToPersistentStore(
  storeKey: GrowthStoreKey,
  payload: unknown,
  options: PersistentStoreOptions = {}
): Promise<{ persisted: boolean; backend: PersistentBackendName }> {
  const safeKey = validateStoreKey(storeKey);
  const env = options.env ?? process.env;
  const backend = getPersistentBackendName(env);
  if (backend === "none") {
    return { persisted: false, backend: "none" };
  }
  if (
    (env.NODE_ENV === "test" || Boolean(env.VITEST)) &&
    !options.fetchImpl &&
    env.PERSISTENT_STORE_ENABLE_IN_TEST !== "true"
  ) {
    return { persisted: false, backend };
  }

  if (backend === "supabase") {
    try {
      const client = getSupabaseAdminClient(env);
      if (!client) return { persisted: false, backend: "supabase" };
      const { error } = await client.from(GROWTH_KV_TABLE).upsert(
        {
          store_key: safeKey,
          payload,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "store_key" }
      );
      return { persisted: !error, backend: "supabase" };
    } catch {
      return { persisted: false, backend: "supabase" };
    }
  }

  if (backend === "upstash_kv") {
    const cfg = getUpstashConfig(env);
    if (!cfg) return { persisted: false, backend: "upstash_kv" };
    const fetchImpl = options.fetchImpl ?? fetch;
    try {
      const fullKey = `${KV_KEY_PREFIX}${safeKey}`;
      const res = await fetchImpl(`${cfg.restUrl}/set/${encodeURIComponent(fullKey)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.restToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      return { persisted: res.ok, backend: "upstash_kv" };
    } catch {
      return { persisted: false, backend: "upstash_kv" };
    }
  }

  return { persisted: false, backend: "none" };
}

/**
 * Hydrates a local/tmp JSON store from Supabase/KV if a persistent backend is
 * configured and holds data. Ensures cold-started serverless containers see the
 * latest live GSC metrics, revenue settlements, and SEO overrides immediately.
 */
export async function hydrateJsonFileFromPersistentStore<T>(
  storeKey: GrowthStoreKey,
  targetFilePath: string,
  options: PersistentStoreOptions = {}
): Promise<{
  hydrated: boolean;
  data: T | null;
  storageMode: StorageMode;
  backend: PersistentBackendName;
}> {
  const env = options.env ?? process.env;
  const rootDir = options.rootDir ?? process.cwd();
  const backend = getPersistentBackendName(env);

  if (backend !== "none") {
    const remote = await readFromPersistentStore<T>(storeKey, options);
    if (remote !== null && typeof remote === "object") {
      try {
        writeJsonWithServerlessFallback(targetFilePath, remote, {
          rootDir,
          env,
        });
      } catch {
        // Non-fatal cache warm failure
      }
      return {
        hydrated: true,
        data: remote,
        storageMode: "persistent_db",
        backend,
      };
    }
  }

  const local = readJsonWithServerlessFallback<T>(targetFilePath, {
    rootDir,
    env,
  });
  return {
    hydrated: false,
    data: local.data,
    storageMode: getStorageMode({ rootDir, env }),
    backend,
  };
}

/**
 * Write-through persistence helper: atomically writes local/tmp JSON cache AND
 * persists to Supabase/KV when configured.
 */
export async function persistJsonStore(
  storeKey: GrowthStoreKey,
  targetFilePath: string,
  payload: unknown,
  options: PersistentStoreOptions = {}
): Promise<{
  filePath: string;
  storageMode: StorageMode;
  persistedToRemote: boolean;
  backend: PersistentBackendName;
}> {
  const env = options.env ?? process.env;
  const rootDir = options.rootDir ?? process.cwd();

  const localResult = writeJsonWithServerlessFallback(targetFilePath, payload, {
    rootDir,
    env,
  });

  if (!isPersistentDbConfigured(env)) {
    return {
      filePath: localResult.filePath,
      storageMode: localResult.storageMode,
      persistedToRemote: false,
      backend: "none",
    };
  }

  const remote = await writeToPersistentStore(storeKey, payload, options);
  return {
    filePath: localResult.filePath,
    storageMode: remote.persisted ? "persistent_db" : localResult.storageMode,
    persistedToRemote: remote.persisted,
    backend: remote.backend,
  };
}
