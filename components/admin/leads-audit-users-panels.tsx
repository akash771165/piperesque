"use client";

import { useMemo, useState } from "react";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import type {
  AdminAuditItem,
  AdminLeadItem,
  AdminUserProfile,
} from "@/components/admin/admin-types";
import { createAdminFetcher } from "@/components/admin/admin-types";

/* =========================================================
   LEADS & INQUIRIES PANEL
========================================================= */

export function LeadsPanel({
  leads,
  supabaseConnected,
  totals,
  onRefresh,
}: {
  leads: AdminLeadItem[];
  supabaseConnected: boolean;
  totals: {
    totalLeads: number;
    qualifiedCalls: number;
    formInquiries: number;
    totalRevenue: number;
  };
  onRefresh: () => Promise<void>;
}) {
  const [channelFilter, setChannelFilter] = useState<"all" | "call" | "form">("all");
  const filtered = useMemo(
    () =>
      leads.filter((l) =>
        channelFilter === "all" ? true : l.channel === channelFilter
      ),
    [leads, channelFilter]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Live Leads (Non-Test)</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {totals.totalLeads}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Inbound Calls</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {totals.qualifiedCalls}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Form Inquiries</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {totals.formInquiries}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Attributed Revenue</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            ${totals.totalRevenue.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
          {(["all", "call", "form"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setChannelFilter(mode)}
              className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                channelFilter === mode
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {mode === "all" ? "All Channels" : `${mode}s`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>
            Supabase DB:{" "}
            <strong className={supabaseConnected ? "text-emerald-700" : "text-slate-700"}>
              {supabaseConnected ? "Connected" : "Awaiting env credentials"}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => void onRefresh()}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-900">No live inquiries recorded yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Form submissions saved to Supabase and inbound call postbacks from Lead Smart will
              appear here automatically.
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Contact / Ref</th>
                <th className="px-4 py-3">Service &amp; Area</th>
                <th className="px-4 py-3">Channel · Status</th>
                <th className="px-4 py-3 text-right">Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((lead) => (
                <tr key={`${lead.source}-${lead.id}-${lead.createdAt}`} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs tabular-nums text-slate-500">
                    {lead.createdAt ? new Date(lead.createdAt).toLocaleString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs font-medium text-slate-900">{lead.name}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {lead.phone} {lead.email !== "—" ? `· ${lead.email}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {lead.service} <span className="text-slate-400">·</span> {lead.cityOrZip}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <span className="capitalize">{lead.channel}</span>{" "}
                    <span className="text-slate-400">·</span>{" "}
                    <span className={lead.isTest ? "text-amber-700" : "text-emerald-700"}>
                      {lead.isTest ? "[TEST] " : ""}
                      {lead.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs font-medium tabular-nums text-slate-900">
                    ${lead.revenue.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   TEAM & RBAC USERS PANEL (SUPER ADMIN ONLY)
========================================================= */

export function TeamUsersPanel({
  token,
  currentUserId,
  users,
  onRefresh,
}: {
  token: string;
  currentUserId: string;
  users: AdminUserProfile[];
  onRefresh: () => Promise<void>;
}) {
  const [adminId, setAdminId] = useState("");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<"editor" | "super_admin">("editor");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(
    null
  );

  const adminFetch = useMemo(() => createAdminFetcher(token), [token]);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await adminFetch("/api/admin/users", {
        method: "POST",
        body: JSON.stringify({ adminId, email, displayName, role, password }),
      });
      if (!res.ok) {
        setFeedback({ kind: "error", text: res.data.error || "Unable to create admin user." });
        return;
      }
      setAdminId("");
      setEmail("");
      setDisplayName("");
      setPassword("");
      setRole("editor");
      await onRefresh();
      setFeedback({ kind: "success", text: "New team member account created with hashed password." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleRole(user: AdminUserProfile) {
    setFeedback(null);
    const nextRole = user.role === "super_admin" ? "editor" : "super_admin";
    const res = await adminFetch("/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({ id: user.id, role: nextRole }),
    });
    if (!res.ok) {
      setFeedback({ kind: "error", text: res.data.error || "Unable to change role." });
      return;
    }
    await onRefresh();
    setFeedback({ kind: "success", text: `Updated ${user.email} to ${nextRole}.` });
  }

  async function handleToggleActive(user: AdminUserProfile) {
    setFeedback(null);
    const res = await adminFetch("/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({ id: user.id, isActive: !user.isActive }),
    });
    if (!res.ok) {
      setFeedback({ kind: "error", text: res.data.error || "Unable to update status." });
      return;
    }
    await onRefresh();
  }

  async function handleDeleteUser(user: AdminUserProfile) {
    setFeedback(null);
    const res = await adminFetch(`/api/admin/users?id=${encodeURIComponent(user.id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setFeedback({ kind: "error", text: res.data.error || "Unable to delete user." });
      return;
    }
    await onRefresh();
    setFeedback({ kind: "success", text: `Removed ${user.email}.` });
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreateUser}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
      >
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Add Admin or SEO Editor</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Editors can update SEO metadata, blog articles, and service copy. Super Admins can
            also manage team accounts and delete records.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="text-xs font-semibold text-slate-700">Admin ID</label>
            <input
              type="text"
              required
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
              placeholder="seo.editor"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Company Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@piperesque.com"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Display Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="SEO Specialist"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "editor" | "super_admin")}
              className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="editor">Editor (Content &amp; SEO)</option>
              <option value="super_admin">Super Admin (Full Access)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Initial Password (10+ chars)</label>
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 10 characters"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          {feedback ? (
            <p
              className={`text-xs font-medium ${
                feedback.kind === "success" ? "text-emerald-700" : "text-red-700"
              }`}
            >
              {feedback.text}
            </p>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            {submitting ? "Creating..." : "Create Account"}
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-4 py-3">User &amp; ID</th>
              <th className="px-4 py-3">Role · Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              const isEnv = u.source === "env";
              return (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="text-xs font-semibold text-slate-900">
                      {u.displayName} {isSelf ? "(You)" : ""}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {u.adminId} · {u.email}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <span className="font-medium">
                      {u.role === "super_admin" ? "Super Admin" : "Editor"}
                    </span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="text-slate-500">
                      {isEnv ? "Env Secret" : "Managed Store"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className={u.isActive !== false ? "text-emerald-700" : "text-red-700"}>
                      {u.isActive !== false ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {isEnv ? (
                      <span className="text-slate-400">Managed via env</span>
                    ) : (
                      <div className="inline-flex items-center gap-3 font-medium">
                        <button
                          type="button"
                          onClick={() => void handleToggleRole(u)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Switch Role
                        </button>
                        {!isSelf && (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleToggleActive(u)}
                              className="text-slate-600 hover:text-slate-900"
                            >
                              {u.isActive !== false ? "Suspend" : "Activate"}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteUser(u)}
                              className="inline-flex items-center gap-1 text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* =========================================================
   AUDIT LOG PANEL
========================================================= */

export function AuditLogPanel({ entries }: { entries: AdminAuditItem[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      {entries.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          No audit events recorded yet.
        </div>
      ) : (
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Actor · Role</th>
              <th className="px-4 py-3">Action · Resource</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => (
              <tr key={entry.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs tabular-nums text-slate-500">
                  {new Date(entry.timestamp).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-xs">
                  <span className="font-medium text-slate-900">{entry.actorEmail}</span>
                  <span className="mx-1.5 text-slate-400">·</span>
                  <span className="text-slate-500">{entry.actorRole}</span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-700">
                  {entry.action} · {entry.resourceId}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{entry.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
