"use client";

import { useMemo, useState } from "react";
import { Check, ExternalLink, Search, SlidersHorizontal } from "lucide-react";
import type { AdminServiceOrLocationItem } from "@/components/admin/admin-types";
import { createAdminFetcher } from "@/components/admin/admin-types";

interface ServicesLocationsPanelProps {
  token: string;
  services: AdminServiceOrLocationItem[];
  serviceAreas: AdminServiceOrLocationItem[];
  locations: AdminServiceOrLocationItem[];
  onRefresh: () => Promise<void>;
  onJumpToSeo: (path: string) => void;
}

type EntityTab = "service" | "service_area" | "location";

export default function ServicesLocationsPanel({
  token,
  services,
  serviceAreas,
  locations,
  onRefresh,
  onJumpToSeo,
}: ServicesLocationsPanelProps) {
  const [tab, setTab] = useState<EntityTab>("service");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<AdminServiceOrLocationItem | null>(null);
  const [headline, setHeadline] = useState("");
  const [summary, setSummary] = useState("");
  const [phoneCta, setPhoneCta] = useState("(877) 587-3986");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(
    null
  );

  const adminFetch = useMemo(() => createAdminFetcher(token), [token]);

  const activeList =
    tab === "service" ? services : tab === "service_area" ? serviceAreas : locations;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeList;
    return activeList.filter(
      (item) =>
        item.slug.toLowerCase().includes(q) ||
        (item.title || item.name || item.city || "").toLowerCase().includes(q) ||
        item.headline.toLowerCase().includes(q)
    );
  }, [activeList, search]);

  function openEditor(item: AdminServiceOrLocationItem) {
    setEditing(item);
    setHeadline(item.headline);
    setSummary(item.summary);
    setPhoneCta(item.phoneCta || "(877) 587-3986");
    setIsPublished(item.isPublished);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await adminFetch("/api/admin/content", {
        method: "POST",
        body: JSON.stringify({
          kind: "entity_override",
          data: {
            entityType: tab,
            slug: editing.slug,
            headline,
            summary,
            phoneCta,
            isPublished,
          },
        }),
      });
      if (!res.ok) {
        setFeedback({ kind: "error", text: res.data.error || "Unable to save content." });
        return;
      }
      await onRefresh();
      setFeedback({
        kind: "success",
        text: `Updated ${editing.path} and triggered live cache revalidation.`,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("service");
              setEditing(null);
            }}
            className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "service"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Core Services ({services.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("service_area");
              setEditing(null);
            }}
            className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "service_area"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Service Areas ({serviceAreas.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("location");
              setEditing(null);
            }}
            className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "location"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Locations ({locations.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name or slug..."
            className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs text-slate-500">Editing Content Override</p>
              <h3 className="font-mono text-sm font-semibold text-slate-900">{editing.path}</h3>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Close Editor
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Primary Headline</label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Dispatch Phone CTA</label>
              <input
                type="text"
                value={phoneCta}
                onChange={(e) => setPhoneCta(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Page Summary / Intro Copy</label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Published on live website
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Override"}
            </button>
          </div>

          {feedback && (
            <div
              className={`rounded-md border px-4 py-2.5 text-xs font-medium ${
                feedback.kind === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {feedback.text}
            </div>
          )}
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-4 py-3">Entity &amp; Route</th>
              <th className="px-4 py-3">Headline</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <tr key={item.slug} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">
                    {item.title || item.name || item.city}
                  </div>
                  <div className="font-mono text-xs text-slate-500">{item.path}</div>
                </td>
                <td className="max-w-md truncate px-4 py-3 text-xs text-slate-600">
                  {item.headline}
                </td>
                <td className="px-4 py-3 text-xs">
                  <span
                    className={
                      item.isPublished ? "font-medium text-emerald-700" : "font-medium text-amber-700"
                    }
                  >
                    {item.isPublished ? "Published" : "Hidden"}
                  </span>
                  {item.updatedBy ? (
                    <span className="ml-1.5 text-slate-400">· Edited</span>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-3 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => openEditor(item)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Edit Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToSeo(item.path)}
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
                    >
                      <SlidersHorizontal className="h-3 w-3" />
                      SEO
                    </button>
                    <a
                      href={item.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-slate-700"
                      aria-label={`Open ${item.path}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
