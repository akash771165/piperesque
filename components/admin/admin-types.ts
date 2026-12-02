export interface AdminUserProfile {
  id: string;
  adminId: string;
  email: string;
  displayName: string;
  role: "super_admin" | "editor";
  source: "env" | "store";
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string | null;
}

export interface AdminPermissions {
  canEditSeo: boolean;
  canEditContent: boolean;
  canViewLeads: boolean;
  canDeleteContent: boolean;
  canManageUsers: boolean;
  canViewAuditLogs: boolean;
}

export interface SeoCatalogItem {
  path: string;
  section: "core" | "service" | "location" | "service_area" | "blog";
  label: string;
  defaultTitle: string;
  defaultDescription: string;
  override: {
    page: string;
    title: string;
    description: string;
    canonicalUrl?: string;
    h1?: string;
    noindex?: boolean;
    updatedBy?: string;
    topQuery: string;
    previousCtr: number;
    impressions: number;
    position: number;
    optimizedAt: string;
  } | null;
}

export interface AdminBlogItem {
  slug: string;
  title: string;
  description: string;
  category: string;
  author: string;
  publishedAt: string;
  readingTime: string;
  storageType: "json_cms" | "legacy_ts";
  keywords: string[];
  introduction: string[];
  sections: Array<{ heading: string; paragraphs: string[] }>;
  faqs: Array<{ question: string; answer: string }>;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
}

export interface AdminServiceOrLocationItem {
  slug: string;
  title?: string;
  name?: string;
  city?: string;
  county?: string;
  state?: string;
  zipCodes?: string[];
  headline: string;
  summary: string;
  phoneCta: string;
  isPublished: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
  path: string;
}

export interface AdminLeadItem {
  id: string;
  createdAt: string;
  source: "supabase_form" | "leadsmart_webhook" | "site_intent" | "dashboard_simulation";
  channel: "form" | "call";
  name: string;
  phone: string;
  email: string;
  cityOrZip: string;
  service: string;
  status: string;
  revenue: number;
  isTest: boolean;
}

export interface AdminAuditItem {
  id: string;
  timestamp: string;
  actorId: string;
  actorEmail: string;
  actorRole: "super_admin" | "editor" | "system";
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
  ip: string;
}

export interface AdminCitationItem {
  id: string;
  directoryName: string;
  domain: string;
  listingUrl: string | null;
  targetUrl: string;
  category:
    | "local_citation"
    | "texas_directory"
    | "editorial_backlink"
    | "houston_hoa_realtor"
    | "press_pr"
    | "resource_page";
  anchorText: string;
  linkType: "dofollow" | "nofollow" | "citation" | "unlinked";
  status:
    | "prospect"
    | "outreach_sent"
    | "submitted"
    | "live"
    | "needs_update"
    | "rejected";
  domainRating: number;
  napConsistent: boolean;
  contactEmail: string | null;
  outreachDate: string | null;
  verifiedAt: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export function createAdminFetcher(token: string | null) {
  return async function adminFetch<T>(
    url: string,
    init: RequestInit = {}
  ): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
    const headers = new Headers(init.headers);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    const res = await fetch(url, { ...init, headers, cache: "no-store" });
    const json = (await res.json().catch(() => ({}))) as T & { error?: string };
    return { ok: res.ok, status: res.status, data: json };
  };
}
