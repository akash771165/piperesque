import crypto from "node:crypto";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getStorageMode,
  readJsonWithServerlessFallback,
  writeJsonWithServerlessFallback,
  type StorageMode,
} from "@/lib/growth/serverless-storage";

export type DbStorageMode = StorageMode | "supabase_pg";

export type CallEventType =
  | "tel_click"
  | "sticky_bar_call"
  | "hero_call_click"
  | "pricing_table_call"
  | "quick_dispatch_submit"
  | "cite_snippet_copy"
  | "cta_click";

export interface CallEventRecord {
  id: string;
  eventType: CallEventType;
  phoneNumber: string;
  pagePath: string;
  placement: string;
  serviceSlug: string | null;
  areaSlug: string | null;
  ga4PropertyId: string;
  referrer: string | null;
  deviceType: "mobile" | "tablet" | "desktop" | "unknown";
  ipHash: string | null;
  userAgentHash: string | null;
  metadata: Record<string, string | number | boolean>;
  createdAt: string;
}

export interface DispatchLeadRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  zipCode: string;
  serviceSlug: string;
  serviceLabel: string;
  areaSlug: string | null;
  urgency: "emergency" | "same_day" | "scheduled";
  issueSummary: string;
  sourcePage: string;
  consentAccepted: boolean;
  qualificationStatus: "QUALIFIED" | "OUT_OF_SERVICE_AREA";
  dispatchStatus: "NEW" | "CONTACTED" | "ROUTED" | "SOLD" | "CLOSED";
  ipHash: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CitationCategory =
  | "local_citation"
  | "texas_directory"
  | "editorial_backlink"
  | "houston_hoa_realtor"
  | "press_pr"
  | "resource_page";

export type CitationLinkType = "dofollow" | "nofollow" | "citation" | "unlinked";

export type CitationStatus =
  | "prospect"
  | "outreach_sent"
  | "submitted"
  | "live"
  | "needs_update"
  | "rejected";

export interface CitationBacklinkRecord {
  id: string;
  directoryName: string;
  domain: string;
  listingUrl: string | null;
  targetUrl: string;
  category: CitationCategory;
  anchorText: string;
  linkType: CitationLinkType;
  status: CitationStatus;
  domainRating: number;
  napConsistent: boolean;
  contactEmail: string | null;
  outreachDate: string | null;
  verifiedAt: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface EventsStoreFile {
  version: 1;
  events: CallEventRecord[];
}

interface DispatchLeadsStoreFile {
  version: 1;
  leads: DispatchLeadRecord[];
}

interface CitationsStoreFile {
  version: 1;
  citations: CitationBacklinkRecord[];
}

let cachedSupabaseClient: SupabaseClient | null = null;
let cachedSupabaseKeySignature = "";

export function getServerSupabaseClient(
  env: NodeJS.ProcessEnv = process.env
): SupabaseClient | null {
  const url = (env.SUPABASE_URL || "").trim();
  const key = (env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) return null;

  const signature = `${url}:${key.slice(0, 12)}`;
  if (!cachedSupabaseClient || cachedSupabaseKeySignature !== signature) {
    cachedSupabaseClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedSupabaseKeySignature = signature;
  }
  return cachedSupabaseClient;
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeDomain(input: string): string {
  const trimmed = input.trim().toLowerCase();
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./, "")
      .split("/")[0]
      .slice(0, 120);
  }
}

export function hashTelemetryIdentifier(value: string): string {
  const salt = process.env.SUPABASE_URL || "piperesque-telemetry-v1";
  return crypto.createHash("sha256").update(`${salt}:${value}`).digest("hex").slice(0, 32);
}

function resolveDataFile(
  fileName: "call-events.json" | "dispatch-leads.json" | "citations-backlinks.json",
  rootDir: string = process.cwd()
): string {
  const baseDir = path.resolve(rootDir, "data");
  const resolved = path.resolve(baseDir, fileName);
  if (!resolved.startsWith(`${baseDir}${path.sep}`)) {
    throw new Error(`Invalid storage file path: ${fileName}`);
  }
  return resolved;
}

/* ============================================================================
   1. CALL & CONVERSION TELEMETRY EVENTS
============================================================================ */

export async function recordCallEvent(
  input: Omit<CallEventRecord, "id" | "createdAt">,
  options: { rootDir?: string; env?: NodeJS.ProcessEnv } = {}
): Promise<{ record: CallEventRecord; storageMode: DbStorageMode }> {
  const now = new Date().toISOString();
  const record: CallEventRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
  };

  const supabase = getServerSupabaseClient(options.env);
  if (supabase) {
    const { error } = await supabase.from("call_events").insert({
      id: record.id,
      event_type: record.eventType,
      phone_number: record.phoneNumber,
      page_path: record.pagePath,
      placement: record.placement,
      service_slug: record.serviceSlug,
      area_slug: record.areaSlug,
      ga4_property_id: record.ga4PropertyId,
      referrer: record.referrer,
      device_type: record.deviceType,
      ip_hash: record.ipHash,
      user_agent_hash: record.userAgentHash,
      metadata: record.metadata,
      created_at: record.createdAt,
    });
    if (!error) {
      return { record, storageMode: "supabase_pg" };
    }
  }

  const rootDir = options.rootDir ?? process.cwd();
  const filePath = resolveDataFile("call-events.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<EventsStoreFile>>(filePath, {
    rootDir,
  });
  const events = Array.isArray(data?.events) ? data.events : [];
  events.unshift(record);
  const trimmed = events.slice(0, 2000);
  const written = writeJsonWithServerlessFallback(
    filePath,
    { version: 1, events: trimmed },
    { rootDir }
  );
  return { record, storageMode: written.storageMode };
}

export async function listCallEvents(
  limit: number = 100,
  options: { rootDir?: string; env?: NodeJS.ProcessEnv } = {}
): Promise<{ events: CallEventRecord[]; storageMode: DbStorageMode }> {
  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 500);
  const supabase = getServerSupabaseClient(options.env);
  if (supabase) {
    const { data, error } = await supabase
      .from("call_events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(safeLimit);

    if (!error && Array.isArray(data)) {
      const mapped: CallEventRecord[] = data.map((row) => ({
        id: String(row.id),
        eventType: row.event_type as CallEventType,
        phoneNumber: String(row.phone_number || "+18775873986"),
        pagePath: String(row.page_path || "/"),
        placement: String(row.placement || "content"),
        serviceSlug: row.service_slug ? String(row.service_slug) : null,
        areaSlug: row.area_slug ? String(row.area_slug) : null,
        ga4PropertyId: String(row.ga4_property_id || "545324869"),
        referrer: row.referrer ? String(row.referrer) : null,
        deviceType: (row.device_type || "unknown") as CallEventRecord["deviceType"],
        ipHash: row.ip_hash ? String(row.ip_hash) : null,
        userAgentHash: row.user_agent_hash ? String(row.user_agent_hash) : null,
        metadata:
          row.metadata && typeof row.metadata === "object"
            ? (row.metadata as Record<string, string | number | boolean>)
            : {},
        createdAt: String(row.created_at),
      }));
      return { events: mapped, storageMode: "supabase_pg" };
    }
  }

  const rootDir = options.rootDir ?? process.cwd();
  const filePath = resolveDataFile("call-events.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<EventsStoreFile>>(
    filePath,
    { rootDir }
  );
  const events = Array.isArray(data?.events) ? data.events.slice(0, safeLimit) : [];
  return { events, storageMode: getStorageMode() };
}

/* ============================================================================
   2. QUALIFIED DISPATCH LEADS (/api/leads)
============================================================================ */

export async function createDispatchLead(
  input: Omit<DispatchLeadRecord, "id" | "createdAt" | "updatedAt">,
  options: { rootDir?: string; env?: NodeJS.ProcessEnv } = {}
): Promise<{ record: DispatchLeadRecord; storageMode: DbStorageMode }> {
  const now = new Date().toISOString();
  const record: DispatchLeadRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };

  const supabase = getServerSupabaseClient(options.env);
  if (supabase) {
    const { error } = await supabase.from("dispatch_leads").insert({
      id: record.id,
      full_name: record.fullName,
      phone: record.phone,
      email: record.email,
      zip_code: record.zipCode,
      service_slug: record.serviceSlug,
      service_label: record.serviceLabel,
      area_slug: record.areaSlug,
      urgency: record.urgency,
      issue_summary: record.issueSummary,
      source_page: record.sourcePage,
      consent_accepted: record.consentAccepted,
      qualification_status: record.qualificationStatus,
      dispatch_status: record.dispatchStatus,
      ip_hash: record.ipHash,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (!error) {
      return { record, storageMode: "supabase_pg" };
    }
  }

  const rootDir = options.rootDir ?? process.cwd();
  const filePath = resolveDataFile("dispatch-leads.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<DispatchLeadsStoreFile>>(
    filePath,
    { rootDir }
  );
  const leads = Array.isArray(data?.leads) ? data.leads : [];
  leads.unshift(record);
  const written = writeJsonWithServerlessFallback(
    filePath,
    { version: 1, leads: leads.slice(0, 1000) },
    { rootDir }
  );
  return { record, storageMode: written.storageMode };
}

export async function listDispatchLeads(
  limit: number = 100,
  options: { rootDir?: string; env?: NodeJS.ProcessEnv } = {}
): Promise<{ leads: DispatchLeadRecord[]; storageMode: DbStorageMode }> {
  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 500);
  const supabase = getServerSupabaseClient(options.env);
  if (supabase) {
    const { data, error } = await supabase
      .from("dispatch_leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(safeLimit);

    if (!error && Array.isArray(data)) {
      const mapped: DispatchLeadRecord[] = data.map((row) => ({
        id: String(row.id),
        fullName: String(row.full_name || ""),
        phone: String(row.phone || ""),
        email: row.email ? String(row.email) : null,
        zipCode: String(row.zip_code || ""),
        serviceSlug: String(row.service_slug || "24-7-emergency-plumber"),
        serviceLabel: String(row.service_label || "24/7 Emergency Plumber"),
        areaSlug: row.area_slug ? String(row.area_slug) : null,
        urgency: (row.urgency || "emergency") as DispatchLeadRecord["urgency"],
        issueSummary: String(row.issue_summary || ""),
        sourcePage: String(row.source_page || "/"),
        consentAccepted: Boolean(row.consent_accepted),
        qualificationStatus:
          (row.qualification_status || "QUALIFIED") as DispatchLeadRecord["qualificationStatus"],
        dispatchStatus:
          (row.dispatch_status || "NEW") as DispatchLeadRecord["dispatchStatus"],
        ipHash: row.ip_hash ? String(row.ip_hash) : null,
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at || row.created_at),
      }));
      return { leads: mapped, storageMode: "supabase_pg" };
    }
  }

  const rootDir = options.rootDir ?? process.cwd();
  const filePath = resolveDataFile("dispatch-leads.json", rootDir);
  const { data } = readJsonWithServerlessFallback<
    Partial<DispatchLeadsStoreFile>
  >(filePath, { rootDir });
  const leads = Array.isArray(data?.leads) ? data.leads.slice(0, safeLimit) : [];
  return { leads, storageMode: getStorageMode() };
}

/* ============================================================================
   3. OFF-PAGE CITATIONS & BACKLINKS TRACKER
============================================================================ */

function mapSupabaseCitationRow(row: Record<string, unknown>): CitationBacklinkRecord {
  return {
    id: String(row.id),
    directoryName: String(row.directory_name || ""),
    domain: String(row.domain || ""),
    listingUrl: row.listing_url ? String(row.listing_url) : null,
    targetUrl: String(row.target_url || "https://www.piperesque.com/"),
    category: (row.category || "local_citation") as CitationCategory,
    anchorText: String(row.anchor_text || "PipeResque"),
    linkType: (row.link_type || "citation") as CitationLinkType,
    status: (row.status || "prospect") as CitationStatus,
    domainRating: Number(row.domain_rating ?? 0),
    napConsistent: Boolean(row.nap_consistent ?? true),
    contactEmail: row.contact_email ? String(row.contact_email) : null,
    outreachDate: row.outreach_date ? String(row.outreach_date) : null,
    verifiedAt: row.verified_at ? String(row.verified_at) : null,
    notes: String(row.notes || ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at || row.created_at),
  };
}

export async function listCitations(
  options: { rootDir?: string; env?: NodeJS.ProcessEnv } = {}
): Promise<{ citations: CitationBacklinkRecord[]; storageMode: DbStorageMode }> {
  const supabase = getServerSupabaseClient(options.env);
  if (supabase) {
    const { data, error } = await supabase
      .from("citations_backlinks")
      .select("*")
      .order("updated_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      return {
        citations: data.map((row) =>
          mapSupabaseCitationRow(row as Record<string, unknown>)
        ),
        storageMode: "supabase_pg",
      };
    }
  }

  const rootDir = options.rootDir ?? process.cwd();
  const filePath = resolveDataFile("citations-backlinks.json", rootDir);
  const { data } = readJsonWithServerlessFallback<
    Partial<CitationsStoreFile>
  >(filePath, { rootDir });
  const citations = Array.isArray(data?.citations) ? data.citations : [];
  return { citations, storageMode: getStorageMode() };
}

export async function createCitation(
  input: Omit<CitationBacklinkRecord, "id" | "createdAt" | "updatedAt">,
  options: { rootDir?: string; env?: NodeJS.ProcessEnv } = {}
): Promise<{ record: CitationBacklinkRecord; storageMode: DbStorageMode }> {
  const now = new Date().toISOString();
  const record: CitationBacklinkRecord = {
    ...input,
    id: crypto.randomUUID(),
    domain: normalizeDomain(input.domain),
    createdAt: now,
    updatedAt: now,
  };

  const supabase = getServerSupabaseClient(options.env);
  if (supabase) {
    const { error } = await supabase.from("citations_backlinks").insert({
      id: record.id,
      directory_name: record.directoryName,
      domain: record.domain,
      listing_url: record.listingUrl,
      target_url: record.targetUrl,
      category: record.category,
      anchor_text: record.anchorText,
      link_type: record.linkType,
      status: record.status,
      domain_rating: record.domainRating,
      nap_consistent: record.napConsistent,
      contact_email: record.contactEmail,
      outreach_date: record.outreachDate,
      verified_at: record.verifiedAt,
      notes: record.notes,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (!error) {
      return { record, storageMode: "supabase_pg" };
    }
  }

  const rootDir = options.rootDir ?? process.cwd();
  const filePath = resolveDataFile("citations-backlinks.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<CitationsStoreFile>>(
    filePath,
    { rootDir }
  );
  const citations = Array.isArray(data?.citations) ? data.citations : [];
  citations.unshift(record);
  const written = writeJsonWithServerlessFallback(
    filePath,
    { version: 1, citations },
    { rootDir }
  );
  return { record, storageMode: written.storageMode };
}

export async function updateCitation(
  id: string,
  patch: Partial<Omit<CitationBacklinkRecord, "id" | "createdAt">>,
  options: { rootDir?: string; env?: NodeJS.ProcessEnv } = {}
): Promise<{ record: CitationBacklinkRecord | null; storageMode: DbStorageMode }> {
  const now = new Date().toISOString();
  const supabase = getServerSupabaseClient(options.env);

  if (supabase) {
    const updatePayload: Record<string, unknown> = { updated_at: now };
    if (patch.directoryName !== undefined) updatePayload.directory_name = patch.directoryName;
    if (patch.domain !== undefined) updatePayload.domain = normalizeDomain(patch.domain);
    if (patch.listingUrl !== undefined) updatePayload.listing_url = patch.listingUrl;
    if (patch.targetUrl !== undefined) updatePayload.target_url = patch.targetUrl;
    if (patch.category !== undefined) updatePayload.category = patch.category;
    if (patch.anchorText !== undefined) updatePayload.anchor_text = patch.anchorText;
    if (patch.linkType !== undefined) updatePayload.link_type = patch.linkType;
    if (patch.status !== undefined) {
      updatePayload.status = patch.status;
      if (patch.status === "live") {
        updatePayload.verified_at = now;
      }
    }
    if (patch.domainRating !== undefined) updatePayload.domain_rating = patch.domainRating;
    if (patch.napConsistent !== undefined) updatePayload.nap_consistent = patch.napConsistent;
    if (patch.contactEmail !== undefined) updatePayload.contact_email = patch.contactEmail;
    if (patch.outreachDate !== undefined) updatePayload.outreach_date = patch.outreachDate;
    if (patch.notes !== undefined) updatePayload.notes = patch.notes;

    const { data, error } = await supabase
      .from("citations_backlinks")
      .update(updatePayload)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (!error) {
      return {
        record: data ? mapSupabaseCitationRow(data as Record<string, unknown>) : null,
        storageMode: "supabase_pg",
      };
    }
  }

  const rootDir = options.rootDir ?? process.cwd();
  const filePath = resolveDataFile("citations-backlinks.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<CitationsStoreFile>>(
    filePath,
    { rootDir }
  );
  const citations = Array.isArray(data?.citations) ? data.citations : [];
  const idx = citations.findIndex((item) => item.id === id);
  if (idx === -1) {
    return { record: null, storageMode: getStorageMode({ rootDir, env: options.env }) };
  }

  const current = citations[idx];
  const updated: CitationBacklinkRecord = {
    ...current,
    ...patch,
    domain: patch.domain ? normalizeDomain(patch.domain) : current.domain,
    verifiedAt: patch.status === "live" ? now : current.verifiedAt,
    updatedAt: now,
  };
  citations[idx] = updated;
  const written = writeJsonWithServerlessFallback(
    filePath,
    { version: 1, citations },
    { rootDir }
  );
  return { record: updated, storageMode: written.storageMode };
}

export async function deleteCitation(
  id: string,
  options: { rootDir?: string; env?: NodeJS.ProcessEnv } = {}
): Promise<{ deleted: boolean; storageMode: DbStorageMode }> {
  const supabase = getServerSupabaseClient(options.env);
  if (supabase) {
    const { data, error } = await supabase
      .from("citations_backlinks")
      .delete()
      .eq("id", id)
      .select("id");
    if (!error) {
      return {
        deleted: Array.isArray(data) && data.length > 0,
        storageMode: "supabase_pg",
      };
    }
  }

  const rootDir = options.rootDir ?? process.cwd();
  const filePath = resolveDataFile("citations-backlinks.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<CitationsStoreFile>>(
    filePath,
    { rootDir }
  );
  const citations = Array.isArray(data?.citations) ? data.citations : [];
  const next = citations.filter((item) => item.id !== id);
  if (next.length === citations.length) {
    return { deleted: false, storageMode: getStorageMode({ rootDir, env: options.env }) };
  }
  const written = writeJsonWithServerlessFallback(
    filePath,
    { version: 1, citations: next },
    { rootDir }
  );
  return { deleted: true, storageMode: written.storageMode };
}
