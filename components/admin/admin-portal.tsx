"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  ExternalLink,
  FileText,
  Globe,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  MapPin,
  Menu,
  PhoneCall,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  createAdminFetcher,
  type AdminAuditItem,
  type AdminBlogItem,
  type AdminCitationItem,
  type AdminLeadItem,
  type AdminPermissions,
  type AdminServiceOrLocationItem,
  type AdminUserProfile,
  type SeoCatalogItem,
} from "@/components/admin/admin-types";
import BlogCmsPanel from "@/components/admin/blog-cms-panel";
import {
  AuditLogPanel,
  LeadsPanel,
  TeamUsersPanel,
} from "@/components/admin/leads-audit-users-panels";
import SeoEditorPanel from "@/components/admin/seo-editor-panel";
import ServicesLocationsPanel from "@/components/admin/services-locations-panel";
import CitationsPanel from "@/components/admin/citations-panel";

type AdminSection =
  | "overview"
  | "seo"
  | "citations"
  | "blogs"
  | "services"
  | "leads"
  | "users"
  | "audit";

const SECTION_LABELS: Record<AdminSection, string> = {
  overview: "Overview",
  seo: "SEO Metadata",
  citations: "Citations & Backlinks",
  blogs: "Blog CMS",
  services: "Services & Locations",
  leads: "Leads & Calls",
  users: "Team & Roles",
  audit: "Audit Log",
};

export default function AdminPortal() {
  // Session token held strictly in React state memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUserProfile | null>(null);
  const [permissions, setPermissions] = useState<AdminPermissions | null>(null);

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [configuredViaEnv, setConfiguredViaEnv] = useState(false);
  const [storageMode, setStorageMode] = useState<string>("local_fs");

  // Auth form fields
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [setupAdminId, setSetupAdminId] = useState("superadmin");
  const [setupEmail, setSetupEmail] = useState("");
  const [setupDisplayName, setSetupDisplayName] = useState("Company Super Admin");
  const [setupPassword, setSetupPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Active workspace state
  const [section, setSection] = useState<AdminSection>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [seoInitialPath, setSeoInitialPath] = useState<string | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  // Loaded data
  const [seoItems, setSeoItems] = useState<SeoCatalogItem[]>([]);
  const [seoOverridesCount, setSeoOverridesCount] = useState(0);
  const [blogs, setBlogs] = useState<AdminBlogItem[]>([]);
  const [services, setServices] = useState<AdminServiceOrLocationItem[]>([]);
  const [serviceAreas, setServiceAreas] = useState<AdminServiceOrLocationItem[]>([]);
  const [locations, setLocations] = useState<AdminServiceOrLocationItem[]>([]);
  const [leads, setLeads] = useState<AdminLeadItem[]>([]);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [leadTotals, setLeadTotals] = useState({
    totalLeads: 0,
    qualifiedCalls: 0,
    formInquiries: 0,
    totalRevenue: 0,
  });
  const [teamUsers, setTeamUsers] = useState<AdminUserProfile[]>([]);
  const [auditEntries, setAuditEntries] = useState<AdminAuditItem[]>([]);
  const [citations, setCitations] = useState<AdminCitationItem[]>([]);
  const [citationSummary, setCitationSummary] = useState({
    total: 0,
    liveCount: 0,
    outreachPendingCount: 0,
    dofollowLiveCount: 0,
    napConsistentCount: 0,
  });
  const [callClicksCount, setCallClicksCount] = useState(0);
  const [dispatchLeadsCount, setDispatchLeadsCount] = useState(0);

  const adminFetch = useMemo(() => createAdminFetcher(token), [token]);

  useEffect(() => {
    let active = true;
    async function loadStatus() {
      try {
        const res = await fetch("/api/admin/auth/status", { cache: "no-store" });
        const json = await res.json();
        if (!active) return;
        setNeedsSetup(Boolean(json.needsSetup));
        setConfiguredViaEnv(Boolean(json.configuredViaEnv));
        if (json.storageMode) setStorageMode(String(json.storageMode));
      } catch {
        // Leave login mode as fallback
      } finally {
        if (active) setCheckingStatus(false);
      }
    }
    void loadStatus();
    return () => {
      active = false;
    };
  }, []);

  const refreshWorkspace = useCallback(
    async (activeToken: string, activePerms: AdminPermissions) => {
      const fetcher = createAdminFetcher(activeToken);
      setLoadingWorkspace(true);
      try {
        const [
          seoRes,
          contentRes,
          leadsRes,
          auditRes,
          citationsRes,
          eventsRes,
          dispatchLeadsRes,
          usersRes,
        ] = await Promise.all([
          fetcher<{ items?: SeoCatalogItem[]; overridesCount?: number }>("/api/admin/seo"),
          fetcher<{
            blogs?: AdminBlogItem[];
            services?: AdminServiceOrLocationItem[];
            serviceAreas?: AdminServiceOrLocationItem[];
            locations?: AdminServiceOrLocationItem[];
          }>("/api/admin/content"),
          fetcher<{
            leads?: AdminLeadItem[];
            supabaseConnected?: boolean;
            totals?: {
              totalLeads: number;
              qualifiedCalls: number;
              formInquiries: number;
              totalRevenue: number;
            };
          }>("/api/admin/leads"),
          fetcher<{ entries?: AdminAuditItem[] }>("/api/admin/audit?limit=100"),
          fetcher<{
            citations?: AdminCitationItem[];
            summary?: {
              total: number;
              liveCount: number;
              outreachPendingCount: number;
              dofollowLiveCount: number;
              napConsistentCount: number;
            };
          }>("/api/admin/citations"),
          fetcher<{ summary?: { callClicks?: number } }>("/api/events?limit=200"),
          fetcher<{ total?: number }>("/api/leads?limit=200"),
          activePerms.canManageUsers
            ? fetcher<{ users?: AdminUserProfile[] }>("/api/admin/users")
            : Promise.resolve({ ok: true, status: 200, data: { users: [] } }),
        ]);

        if (seoRes.status === 401 || contentRes.status === 401) {
          setToken(null);
          setUser(null);
          setPermissions(null);
          setAuthError("Your session expired. Please sign in again.");
          return;
        }

        if (seoRes.ok) {
          setSeoItems(seoRes.data.items ?? []);
          setSeoOverridesCount(seoRes.data.overridesCount ?? 0);
        }
        if (contentRes.ok) {
          setBlogs(contentRes.data.blogs ?? []);
          setServices(contentRes.data.services ?? []);
          setServiceAreas(contentRes.data.serviceAreas ?? []);
          setLocations(contentRes.data.locations ?? []);
        }
        if (leadsRes.ok) {
          setLeads(leadsRes.data.leads ?? []);
          setSupabaseConnected(Boolean(leadsRes.data.supabaseConnected));
          if (leadsRes.data.totals) setLeadTotals(leadsRes.data.totals);
        }
        if (auditRes.ok) {
          setAuditEntries(auditRes.data.entries ?? []);
        }
        if (citationsRes.ok) {
          setCitations(citationsRes.data.citations ?? []);
          if (citationsRes.data.summary) setCitationSummary(citationsRes.data.summary);
        }
        if (eventsRes.ok) {
          setCallClicksCount(eventsRes.data.summary?.callClicks ?? 0);
        }
        if (dispatchLeadsRes.ok) {
          setDispatchLeadsCount(dispatchLeadsRes.data.total ?? 0);
        }
        if (usersRes.ok && activePerms.canManageUsers) {
          setTeamUsers(usersRes.data.users ?? []);
        }
      } finally {
        setLoadingWorkspace(false);
      }
    },
    []
  );

  async function completeAuthSession(issuedToken: string, profile: AdminUserProfile) {
    const isSuper = profile.role === "super_admin";
    const perms: AdminPermissions = {
      canEditSeo: true,
      canEditContent: true,
      canViewLeads: true,
      canDeleteContent: isSuper,
      canManageUsers: isSuper,
      canViewAuditLogs: true,
    };
    setToken(issuedToken);
    setUser(profile);
    setPermissions(perms);
    setNeedsSetup(false);
    setPassword("");
    setSetupPassword("");
    await refreshWorkspace(issuedToken, perms);
  }

  async function handleSetupSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: setupAdminId,
          email: setupEmail,
          displayName: setupDisplayName,
          password: setupPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Unable to complete initial Super Admin setup.");
        return;
      }
      await completeAuthSession(json.token, json.user);
    } catch {
      setAuthError("Network error while claiming Super Admin account.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Invalid credentials.");
        return;
      }
      await completeAuthSession(json.token, json.user);
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    if (token) {
      await adminFetch("/api/admin/auth/logout", { method: "POST" }).catch(() => {});
    }
    setToken(null);
    setUser(null);
    setPermissions(null);
    setSection("overview");
    setTeamUsers([]);
    setAuditEntries([]);
  }

  const refreshCurrent = useCallback(async () => {
    if (!token || !permissions) return;
    await refreshWorkspace(token, permissions);
  }, [token, permissions, refreshWorkspace]);

  // Loading bootstrap status
  if (checkingStatus) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-900">PipeResque Admin</p>
          <p className="mt-2 text-xs text-slate-500">Verifying console configuration...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated view: First-Run Super Admin Claim OR Standard Sign-In
  if (!token || !user || !permissions) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12">
        <div className="mx-auto w-full max-w-md rounded-lg border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-900 text-white">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                PipeResque Admin
              </h1>
              <p className="text-xs text-slate-500">
                {needsSetup
                  ? "First-Run Super Admin Setup"
                  : "Authorized Company Access Only"}
              </p>
            </div>
          </div>

          {needsSetup ? (
            <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4">
              <p className="text-xs leading-relaxed text-slate-600">
                No company Super Admin has been configured yet. Claim your initial Super Admin
                credentials below. Your password is hashed on the server with{" "}
                <span className="font-mono">scrypt</span>, and this one-time setup locks
                automatically after claim.
              </p>

              <div>
                <label htmlFor="setup-id" className="text-xs font-semibold text-slate-700">
                  Admin ID
                </label>
                <input
                  id="setup-id"
                  type="text"
                  required
                  value={setupAdminId}
                  onChange={(e) => setSetupAdminId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="setup-email" className="text-xs font-semibold text-slate-700">
                  Company Email
                </label>
                <input
                  id="setup-email"
                  type="email"
                  required
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  placeholder="admin@piperesque.com"
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="setup-name" className="text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  id="setup-name"
                  type="text"
                  required
                  value={setupDisplayName}
                  onChange={(e) => setSetupDisplayName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="setup-pw" className="text-xs font-semibold text-slate-700">
                  Super Admin Password (minimum 10 characters)
                </label>
                <input
                  id="setup-pw"
                  type="password"
                  required
                  minLength={10}
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  placeholder="Enter a strong password"
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {authError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {authLoading ? "Creating Super Admin..." : "Claim Super Admin & Sign In"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-id" className="text-xs font-semibold text-slate-700">
                  Admin ID or Company Email
                </label>
                <input
                  id="admin-id"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@piperesque.com or superadmin"
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-pw" className="text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  id="admin-pw"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {authError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {authLoading ? "Signing In..." : "Sign In"}
              </button>

              <p className="text-[11px] text-slate-500">
                {configuredViaEnv
                  ? "Protected by server environment credentials and brute-force lockout."
                  : "Protected by scrypt password hashing, brute-force lockout, and signed sessions."}
              </p>
            </form>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Return to piperesque.com
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    hidden?: boolean;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "seo", label: "SEO Metadata", icon: Globe },
    { id: "citations", label: "Citations & Backlinks", icon: Link2 },
    { id: "blogs", label: "Blog CMS", icon: FileText },
    { id: "services", label: "Services & Locations", icon: MapPin },
    { id: "leads", label: "Leads & Calls", icon: PhoneCall },
    {
      id: "users",
      label: "Team & Roles",
      icon: Users,
      hidden: !permissions.canManageUsers,
    },
    { id: "audit", label: "Audit Log", icon: ClipboardList },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <span className="whitespace-nowrap text-base font-bold tracking-tight text-slate-900">
            PipeResque Admin
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Admin Navigation">
          {navItems
            .filter((item) => !item.hidden)
            .map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <p className="truncate text-xs font-semibold text-slate-900">{user.displayName}</p>
          <p className="mt-0.5 truncate text-[11px] text-slate-500">
            {user.role === "super_admin" ? "Super Admin" : "Editor"} · {user.adminId}
          </p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <Link href="/growth" className="hover:text-blue-600">
              Growth Dashboard
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <span className="text-base font-bold text-slate-900">PipeResque Admin</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="rounded p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems
                .filter((item) => !item.hidden)
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSection(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
                        section === item.id
                          ? "bg-blue-50 text-blue-700"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">PipeResque Admin</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <h1 className="truncate font-semibold text-slate-900">
                {SECTION_LABELS[section]}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-8">
          {section === "overview" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                    Operations &amp; SEO Command Overview
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Signed in as {user.email} · {user.role === "super_admin" ? "Super Admin" : "Editor"} · Storage:{" "}
                    <span className="font-mono">{storageMode}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSection("seo")}
                  className="whitespace-nowrap rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Edit Live SEO Metadata
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Managed Public URLs</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                    {seoItems.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {seoOverridesCount} custom SEO overrides active
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Published Articles</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                    {blogs.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {services.length} services · {serviceAreas.length} service areas
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Live Inquiries &amp; Calls</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                    {leadTotals.totalLeads}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {leadTotals.qualifiedCalls} calls · {leadTotals.formInquiries} forms
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Security &amp; Compliance</p>
                  <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Enforced</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Affiliate sanitizer · noindex admin
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                  <h3 className="text-sm font-semibold text-slate-900">Recent Admin Activity</h3>
                  <button
                    type="button"
                    onClick={() => setSection("audit")}
                    className="text-xs font-medium text-blue-600 hover:text-blue-800"
                  >
                    View Full Audit Log
                  </button>
                </div>
                {loadingWorkspace && auditEntries.length === 0 ? (
                  <div className="p-6 text-xs text-slate-500">Loading recent activity...</div>
                ) : auditEntries.length === 0 ? (
                  <div className="p-6 text-xs text-slate-500">No recent activity yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {auditEntries.slice(0, 6).map((entry) => (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-mono font-medium text-slate-900">
                            {entry.action}
                          </span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="text-slate-600">{entry.summary}</span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400">
                          {entry.actorEmail} · {new Date(entry.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {section === "seo" && (
            <SeoEditorPanel
              key={seoInitialPath ?? "seo-root"}
              token={token}
              items={seoItems}
              permissions={permissions}
              initialSelectedPath={seoInitialPath}
              onRefresh={refreshCurrent}
            />
          )}

          {section === "citations" && (
            <CitationsPanel
              token={token}
              citations={citations}
              summary={citationSummary}
              callClicksCount={callClicksCount}
              dispatchLeadsCount={dispatchLeadsCount}
              permissions={permissions}
              onRefresh={refreshCurrent}
            />
          )}

          {section === "blogs" && (
            <BlogCmsPanel
              token={token}
              blogs={blogs}
              permissions={permissions}
              onRefresh={refreshCurrent}
            />
          )}

          {section === "services" && (
            <ServicesLocationsPanel
              token={token}
              services={services}
              serviceAreas={serviceAreas}
              locations={locations}
              onRefresh={refreshCurrent}
              onJumpToSeo={(path) => {
                setSeoInitialPath(path);
                setSection("seo");
              }}
            />
          )}

          {section === "leads" && (
            <LeadsPanel
              leads={leads}
              supabaseConnected={supabaseConnected}
              totals={leadTotals}
              onRefresh={refreshCurrent}
            />
          )}

          {section === "users" && permissions.canManageUsers && (
            <TeamUsersPanel
              token={token}
              currentUserId={user.id}
              users={teamUsers}
              onRefresh={refreshCurrent}
            />
          )}

          {section === "audit" && <AuditLogPanel entries={auditEntries} />}
        </main>
      </div>
    </div>
  );
}
