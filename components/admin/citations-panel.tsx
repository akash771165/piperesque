"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import {
  createAdminFetcher,
  type AdminCitationItem,
  type AdminPermissions,
} from "@/components/admin/admin-types";

interface CitationsPanelProps {
  token: string;
  citations: AdminCitationItem[];
  summary: {
    total: number;
    liveCount: number;
    outreachPendingCount: number;
    dofollowLiveCount: number;
    napConsistentCount: number;
  };
  callClicksCount: number;
  dispatchLeadsCount: number;
  permissions: AdminPermissions;
  onRefresh: () => Promise<void>;
}

const STATUS_OPTIONS: Array<{
  value: AdminCitationItem["status"];
  label: string;
}> = [
  { value: "prospect", label: "Prospect" },
  { value: "outreach_sent", label: "Outreach Sent" },
  { value: "submitted", label: "Submitted" },
  { value: "live", label: "Live" },
  { value: "needs_update", label: "Needs Update" },
  { value: "rejected", label: "Rejected" },
];

const CATEGORY_LABELS: Record<AdminCitationItem["category"], string> = {
  local_citation: "Local Citation",
  texas_directory: "Texas Directory",
  editorial_backlink: "Editorial Backlink",
  houston_hoa_realtor: "Houston HOA / Realtor",
  press_pr: "Press / Local PR",
  resource_page: "Resource Page",
};

function isSafeExternalHref(url: string | null): url is string {
  if (!url) return false;
  return /^https?:\/\//i.test(url.trim());
}

export default function CitationsPanel({
  token,
  citations,
  summary,
  callClicksCount,
  dispatchLeadsCount,
  permissions,
  onRefresh,
}: CitationsPanelProps) {
  const adminFetch = useMemo(() => createAdminFetcher(token), [token]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form fields
  const [directoryName, setDirectoryName] = useState("");
  const [domain, setDomain] = useState("");
  const [listingUrl, setListingUrl] = useState("");
  const [targetUrl, setTargetUrl] = useState("https://www.piperesque.com/houston-plumbing-cost-guide");
  const [category, setCategory] = useState<AdminCitationItem["category"]>("local_citation");
  const [anchorText, setAnchorText] = useState("PipeResque Houston Plumbing");
  const [linkType, setLinkType] = useState<AdminCitationItem["linkType"]>("citation");
  const [status, setStatus] = useState<AdminCitationItem["status"]>("prospect");
  const [domainRating, setDomainRating] = useState("50");
  const [napConsistent, setNapConsistent] = useState(true);
  const [contactEmail, setContactEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return citations.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.directoryName.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.anchorText.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [citations, searchQuery, statusFilter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminFetch<{ citation?: AdminCitationItem }>("/api/admin/citations", {
        method: "POST",
        body: JSON.stringify({
          directoryName,
          domain,
          listingUrl: listingUrl.trim() || null,
          targetUrl,
          category,
          anchorText,
          linkType,
          status,
          domainRating: Number(domainRating) || 0,
          napConsistent,
          contactEmail: contactEmail.trim() || null,
          outreachDate: new Date().toISOString().slice(0, 10),
          notes,
        }),
      });
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: res.data.error || "Unable to add citation/backlink record.",
        });
        return;
      }
      setDirectoryName("");
      setDomain("");
      setListingUrl("");
      setContactEmail("");
      setNotes("");
      setShowCreateForm(false);
      setFeedback({ type: "ok", text: "Added off-page citation / backlink record." });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(
    id: string,
    nextStatus: AdminCitationItem["status"]
  ) {
    setUpdatingId(id);
    setFeedback(null);
    try {
      const res = await adminFetch("/api/admin/citations", {
        method: "PATCH",
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: res.data.error || "Update failed." });
        return;
      }
      await onRefresh();
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(id: string) {
    setUpdatingId(id);
    setFeedback(null);
    try {
      const res = await adminFetch(`/api/admin/citations?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: res.data.error || "Delete failed." });
        return;
      }
      setFeedback({ type: "ok", text: "Citation record removed." });
      await onRefresh();
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Action */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Off-Page Citations &amp; Backlinks Tracker
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Track US/Texas directory listings, NAP consistency, anchor text, domain rating,
            and outreach progress alongside live call clicks and dispatch leads.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {showCreateForm ? "Close Form" : "Add Citation / Backlink"}
        </button>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Tracked Targets</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-950">
            {summary.total}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Live Citations &amp; Links</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            {summary.liveCount}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            {summary.dofollowLiveCount} dofollow live
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Outreach Pipeline</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-amber-700">
            {summary.outreachPendingCount}
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
            {summary.napConsistentCount} NAP verified
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Tracked Call Clicks</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-950">
            {callClicksCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">877-587-3986 beacons</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Dispatch Card Leads</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-950">
            {dispatchLeadsCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">/api/leads submissions</p>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-md border px-4 py-2.5 text-xs font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
        >
          <h3 className="text-sm font-semibold text-slate-900">
            Log Directory Citation or Backlink Outreach
          </h3>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Directory / Site Name
              </label>
              <input
                type="text"
                required
                value={directoryName}
                onChange={(e) => setDirectoryName(e.target.value)}
                placeholder="Greater Houston Partnership"
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Domain</label>
              <input
                type="text"
                required
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="houston.org"
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Listing / Source URL (Optional)
              </label>
              <input
                type="url"
                value={listingUrl}
                onChange={(e) => setListingUrl(e.target.value)}
                placeholder="https://example.org/houston-resources"
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Target PipeResque URL
              </label>
              <input
                type="url"
                required
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Anchor Text</label>
              <input
                type="text"
                required
                value={anchorText}
                onChange={(e) => setAnchorText(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as AdminCitationItem["category"])
                }
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Link Type</label>
              <select
                value={linkType}
                onChange={(e) =>
                  setLinkType(e.target.value as AdminCitationItem["linkType"])
                }
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="citation">Local Citation</option>
                <option value="dofollow">Dofollow</option>
                <option value="nofollow">Nofollow</option>
                <option value="unlinked">Unlinked Brand Mention</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">Status</label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as AdminCitationItem["status"])
                }
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Domain Rating (0–100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={domainRating}
                onChange={(e) => setDomainRating(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Outreach Contact Email (Optional)
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="editor@houstonblog.com"
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                Outreach Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Sent 2026 Houston Plumbing Cost Guide pitch"
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3">
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={napConsistent}
                onChange={(e) => setNapConsistent(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300"
              />
              <span>NAP consistent (PipeResque · Houston, TX · 877-587-3986)</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="whitespace-nowrap rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Citation Target"}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search
            className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search domain, directory, or anchor..."
            className="w-full rounded-md border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${
              statusFilter === "all"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All ({citations.length})
          </button>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${
                statusFilter === opt.value
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Citations Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-slate-900">
              No off-page citations or backlinks logged yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Start tracking US/Texas directories, Houston HOA newsletters, and Cost Guide
              outreach links using &ldquo;Add Citation / Backlink&rdquo;.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                <th className="px-4 py-3">Directory / Domain</th>
                <th className="px-4 py-3">Category · Type</th>
                <th className="px-4 py-3">Anchor &amp; Target</th>
                <th className="px-4 py-3 text-right">DR</th>
                <th className="px-4 py-3">NAP</th>
                <th className="px-4 py-3">Status</th>
                {permissions.canDeleteContent && <th className="px-4 py-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{item.directoryName}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                      <span>{item.domain}</span>
                      {isSafeExternalHref(item.listingUrl) && (
                        <a
                          href={item.listingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${item.directoryName} listing`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    <div>{CATEGORY_LABELS[item.category]}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                      {item.linkType}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="max-w-[240px] truncate font-medium text-slate-800">
                      {item.anchorText}
                    </div>
                    <div className="mt-0.5 max-w-[240px] truncate font-mono text-[11px] text-slate-400">
                      {item.targetUrl.replace(/^https?:\/\/(www\.)?piperesque\.com/i, "") || "/"}
                    </div>
                  </td>

                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                    {item.domainRating}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    <span
                      className={
                        item.napConsistent ? "text-emerald-700" : "text-amber-700"
                      }
                    >
                      {item.napConsistent ? "Verified" : "Check"}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <select
                      aria-label={`Status for ${item.directoryName}`}
                      value={item.status}
                      disabled={updatingId === item.id}
                      onChange={(e) =>
                        void handleStatusChange(
                          item.id,
                          e.target.value as AdminCitationItem["status"]
                        )
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  {permissions.canDeleteContent && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={updatingId === item.id}
                        onClick={() => void handleDelete(item.id)}
                        aria-label={`Delete ${item.directoryName}`}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
