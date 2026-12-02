"use client";

import { useMemo, useState } from "react";
import { Check, ExternalLink, RotateCcw, Search, Trash2 } from "lucide-react";
import type { AdminPermissions, SeoCatalogItem } from "@/components/admin/admin-types";
import { createAdminFetcher } from "@/components/admin/admin-types";

const RESTRICTED_PATTERN =
  /(best\s+in\s+town|#\s*1\s+plumber|lowest\s+prices?|cheapest|senior\s+discounts?|free\s+estimates?|guaranteed|\$\s*\d+)/i;

interface SeoEditorPanelProps {
  token: string;
  items: SeoCatalogItem[];
  permissions: AdminPermissions;
  initialSelectedPath?: string | null;
  onRefresh: () => Promise<void>;
}

const SECTION_FILTERS: Array<{ id: "all" | SeoCatalogItem["section"]; label: string }> = [
  { id: "all", label: "All Pages" },
  { id: "core", label: "Core" },
  { id: "service", label: "Services" },
  { id: "location", label: "Locations" },
  { id: "service_area", label: "Areas" },
  { id: "blog", label: "Blog" },
];

export default function SeoEditorPanel({
  token,
  items,
  permissions,
  initialSelectedPath,
  onRefresh,
}: SeoEditorPanelProps) {
  const [search, setSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState<"all" | SeoCatalogItem["section"]>("all");
  const [onlyOverrides, setOnlyOverrides] = useState(false);

  const initialItem =
    items.find((i) => i.path === initialSelectedPath) ?? items[0] ?? null;

  const [selectedPath, setSelectedPath] = useState<string>(initialItem?.path ?? "/");
  const [title, setTitle] = useState<string>(
    initialItem?.override?.title ?? initialItem?.defaultTitle ?? ""
  );
  const [description, setDescription] = useState<string>(
    initialItem?.override?.description ?? initialItem?.defaultDescription ?? ""
  );
  const [canonicalUrl, setCanonicalUrl] = useState<string>(
    initialItem?.override?.canonicalUrl ?? ""
  );
  const [h1, setH1] = useState<string>(initialItem?.override?.h1 ?? "");
  const [topQuery, setTopQuery] = useState<string>(
    initialItem?.override?.topQuery ?? ""
  );
  const [noindex, setNoindex] = useState<boolean>(
    Boolean(initialItem?.override?.noindex)
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(
    null
  );

  const adminFetch = useMemo(() => createAdminFetcher(token), [token]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (sectionFilter !== "all" && item.section !== sectionFilter) return false;
      if (onlyOverrides && !item.override) return false;
      if (!q) return true;
      return (
        item.path.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        (item.override?.title ?? item.defaultTitle).toLowerCase().includes(q)
      );
    });
  }, [items, search, sectionFilter, onlyOverrides]);

  const selectedItem = items.find((i) => i.path === selectedPath) ?? null;

  function selectPage(item: SeoCatalogItem) {
    setSelectedPath(item.path);
    setTitle(item.override?.title ?? item.defaultTitle);
    setDescription(item.override?.description ?? item.defaultDescription);
    setCanonicalUrl(item.override?.canonicalUrl ?? "");
    setH1(item.override?.h1 ?? "");
    setTopQuery(item.override?.topQuery ?? "");
    setNoindex(Boolean(item.override?.noindex));
    setFeedback(null);
  }

  const titleLen = title.trim().length;
  const descLen = description.trim().length;
  const hasComplianceWarning =
    RESTRICTED_PATTERN.test(title) ||
    RESTRICTED_PATTERN.test(description) ||
    RESTRICTED_PATTERN.test(h1);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminFetch<{
        override?: { title: string; description: string; canonicalUrl?: string };
        complianceModified?: boolean;
        storageMode?: string;
      }>("/api/admin/seo", {
        method: "POST",
        body: JSON.stringify({
          page: selectedPath,
          title,
          description,
          canonicalUrl,
          h1,
          topQuery,
          noindex,
        }),
      });
      if (!res.ok) {
        setFeedback({ kind: "error", text: res.data.error || "Unable to save SEO metadata." });
        return;
      }
      if (res.data.override) {
        setTitle(res.data.override.title);
        setDescription(res.data.override.description);
        setCanonicalUrl(res.data.override.canonicalUrl ?? "");
      }
      await onRefresh();
      setFeedback({
        kind: "success",
        text: res.data.complianceModified
          ? "Saved & revalidated live page. Restricted marketing phrases were automatically sanitized."
          : "Saved & revalidated live metadata and sitemap.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveOverride() {
    if (!selectedItem?.override || !permissions.canDeleteContent) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminFetch<{ deleted?: boolean }>(
        `/api/admin/seo?page=${encodeURIComponent(selectedPath)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setFeedback({ kind: "error", text: res.data.error || "Unable to reset override." });
        return;
      }
      await onRefresh();
      setTitle(selectedItem.defaultTitle);
      setDescription(selectedItem.defaultDescription);
      setCanonicalUrl("");
      setH1("");
      setNoindex(false);
      setFeedback({ kind: "success", text: "Custom override removed. Default page metadata restored." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Page Catalog */}
      <div className="flex flex-col rounded-lg border border-slate-200 bg-white lg:col-span-5">
        <div className="border-b border-slate-200 p-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search URL path or title..."
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1 rounded-md bg-slate-100 p-1">
            {SECTION_FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectionFilter(tab.id)}
                className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  sectionFilter === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span className="tabular-nums">
              {filteredItems.length} of {items.length} URLs
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-slate-600">
              <input
                type="checkbox"
                checked={onlyOverrides}
                onChange={(e) => setOnlyOverrides(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
              />
              Custom overrides only
            </label>
          </div>
        </div>

        <div className="max-h-[620px] divide-y divide-slate-100 overflow-y-auto">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No public pages match your filter.
            </div>
          ) : (
            filteredItems.map((item) => {
              const isSelected = item.path === selectedPath;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => selectPage(item)}
                  className={`block w-full px-4 py-3 text-left transition-colors ${
                    isSelected ? "bg-blue-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-medium text-slate-900">
                      {item.path}
                    </span>
                    <span
                      className={`shrink-0 text-xs font-medium ${
                        item.override ? "text-blue-700" : "text-slate-400"
                      }`}
                    >
                      {item.override ? "Custom" : "Default"}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-600">
                    {item.override?.title ?? item.defaultTitle}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400 tabular-nums">
                    <span>{item.section.replace("_", " ")}</span>
                    <span aria-hidden="true">·</span>
                    <span>{(item.override?.title ?? item.defaultTitle).length}ch title</span>
                    {item.override?.noindex ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700">noindex</span>
                      </>
                    ) : null}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Metadata & SERP Editor */}
      <div className="rounded-lg border border-slate-200 bg-white lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">Editing Live Route Metadata</p>
            <h2 className="truncate font-mono text-sm font-semibold text-slate-900">
              {selectedPath}
            </h2>
          </div>
          <a
            href={selectedPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Preview Live Page
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-6">
          {/* Live Google SERP Preview */}
          <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">Live Search Snippet Preview</p>
            <p className="mt-2 truncate font-mono text-xs text-slate-600">
              {canonicalUrl.trim() || `https://www.piperesque.com${selectedPath}`}
            </p>
            <p className="mt-1 text-base font-medium leading-snug text-blue-800">
              {title.trim() || "Untitled Page"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {description.trim() || "Enter a compliant 145–155 character meta description."}
            </p>
          </div>

          {hasComplianceWarning && (
            <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              Compliance notice: Restricted phrases (e.g., superlatives, dollar pricing, or
              &ldquo;free estimate&rdquo;) will be automatically sanitized on save to keep ad &amp;
              affiliate compliance intact.
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="seo-title" className="text-xs font-semibold text-slate-700">
                Title Tag
              </label>
              <span
                className={`font-mono text-xs tabular-nums ${
                  titleLen > 60 ? "text-amber-700" : "text-emerald-700"
                }`}
              >
                {titleLen} / 60 chars {titleLen <= 60 ? "· Optimal" : "· Over 60"}
              </span>
            </div>
            <input
              id="seo-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              placeholder="24/7 Emergency Plumber Houston TX | Fast Local Dispatch"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="seo-description" className="text-xs font-semibold text-slate-700">
                Meta Description
              </label>
              <span
                className={`font-mono text-xs tabular-nums ${
                  descLen >= 145 && descLen <= 155
                    ? "text-emerald-700"
                    : descLen > 160
                      ? "text-red-700"
                      : "text-amber-700"
                }`}
              >
                {descLen} / 155 chars{" "}
                {descLen >= 145 && descLen <= 155 ? "· Optimal" : "· Aim 145–155"}
              </span>
            </div>
            <textarea
              id="seo-description"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              placeholder="Include urgency + Call (877) 587-3986..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seo-canonical" className="text-xs font-semibold text-slate-700">
                Canonical URL Override (Optional)
              </label>
              <input
                id="seo-canonical"
                type="text"
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                placeholder={`https://www.piperesque.com${selectedPath}`}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="seo-query" className="text-xs font-semibold text-slate-700">
                Primary Target Query
              </label>
              <input
                id="seo-query"
                type="text"
                value={topQuery}
                onChange={(e) => setTopQuery(e.target.value)}
                placeholder="sewer line repair houston tx"
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seo-h1" className="text-xs font-semibold text-slate-700">
                H1 Heading Reference (Optional)
              </label>
              <input
                id="seo-h1"
                type="text"
                value={h1}
                onChange={(e) => setH1(e.target.value)}
                placeholder="24/7 Emergency Plumber in Houston, TX"
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={noindex}
                  onChange={(e) => setNoindex(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Set robots to noindex (use for duplicate/staging pages)
              </label>
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-md border px-4 py-3 text-xs font-medium ${
                feedback.kind === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              {selectedItem && (
                <button
                  type="button"
                  onClick={() => selectPage(selectedItem)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Revert Edits
                </button>
              )}
              {selectedItem?.override && permissions.canDeleteContent && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleRemoveOverride}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Restore Default
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? "Saving & Revalidating..." : "Save & Publish Live"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
