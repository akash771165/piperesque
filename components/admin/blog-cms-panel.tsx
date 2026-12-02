"use client";

import { useMemo, useState } from "react";
import { Check, ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import type { AdminBlogItem, AdminPermissions } from "@/components/admin/admin-types";
import { createAdminFetcher } from "@/components/admin/admin-types";

interface BlogCmsPanelProps {
  token: string;
  blogs: AdminBlogItem[];
  permissions: AdminPermissions;
  onRefresh: () => Promise<void>;
}

function slugifyInput(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export default function BlogCmsPanel({
  token,
  blogs,
  permissions,
  onRefresh,
}: BlogCmsPanelProps) {
  const [search, setSearch] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(blogs[0]?.slug ?? null);
  const [isCreating, setIsCreating] = useState(blogs.length === 0);

  const initial = blogs[0] ?? null;
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? "Emergency Plumbing");
  const [author, setAuthor] = useState(initial?.author ?? "PipeResque Editorial");
  const [readingTime, setReadingTime] = useState(initial?.readingTime ?? "5 min read");
  const [keywordsText, setKeywordsText] = useState((initial?.keywords ?? []).join(", "));
  const [introText, setIntroText] = useState((initial?.introduction ?? []).join("\n\n"));
  const [sections, setSections] = useState<Array<{ heading: string; body: string }>>(
    (initial?.sections ?? []).map((s) => ({
      heading: s.heading,
      body: s.paragraphs.join("\n\n"),
    }))
  );
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>(
    initial?.faqs ?? []
  );
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [canonicalUrl, setCanonicalUrl] = useState(initial?.canonicalUrl ?? "");

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(
    null
  );

  const adminFetch = useMemo(() => createAdminFetcher(token), [token]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return blogs;
    return blogs.filter(
      (b) =>
        b.slug.toLowerCase().includes(q) ||
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
    );
  }, [blogs, search]);

  function loadBlog(blog: AdminBlogItem) {
    setIsCreating(false);
    setSelectedSlug(blog.slug);
    setSlug(blog.slug);
    setTitle(blog.title);
    setDescription(blog.description);
    setCategory(blog.category);
    setAuthor(blog.author);
    setReadingTime(blog.readingTime);
    setKeywordsText(blog.keywords.join(", "));
    setIntroText(blog.introduction.join("\n\n"));
    setSections(
      blog.sections.map((s) => ({
        heading: s.heading,
        body: s.paragraphs.join("\n\n"),
      }))
    );
    setFaqs(blog.faqs);
    setSeoTitle(blog.seoTitle ?? "");
    setSeoDescription(blog.seoDescription ?? "");
    setCanonicalUrl(blog.canonicalUrl ?? "");
    setFeedback(null);
  }

  function startNewPost() {
    setIsCreating(true);
    setSelectedSlug(null);
    setSlug("");
    setTitle("");
    setDescription("");
    setCategory("Emergency Plumbing");
    setAuthor("PipeResque Editorial");
    setReadingTime("5 min read");
    setKeywordsText("");
    setIntroText("");
    setSections([{ heading: "Key Signs & Immediate Next Steps", body: "" }]);
    setFaqs([{ question: "", answer: "" }]);
    setSeoTitle("");
    setSeoDescription("");
    setCanonicalUrl("");
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const normalizedSlug = slugifyInput(slug || title);
    const introParagraphs = introText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const normalizedSections = sections
      .filter((s) => s.heading.trim() && s.body.trim())
      .map((s) => ({
        heading: s.heading.trim(),
        paragraphs: s.body
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      }));
    const normalizedFaqs = faqs
      .filter((f) => f.question.trim() && f.answer.trim())
      .map((f) => ({
        question: f.question.trim(),
        answer: f.answer.trim(),
      }));

    try {
      const res = await adminFetch<{ slug?: string }>("/api/admin/content", {
        method: "POST",
        body: JSON.stringify({
          kind: "blog",
          data: {
            slug: normalizedSlug,
            title,
            description,
            category,
            author,
            readingTime,
            keywords: keywordsText
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean),
            introduction: introParagraphs,
            sections: normalizedSections,
            faqs: normalizedFaqs,
            seoTitle,
            seoDescription,
            canonicalUrl,
          },
        }),
      });

      if (!res.ok) {
        setFeedback({ kind: "error", text: res.data.error || "Unable to save blog post." });
        return;
      }

      setSlug(normalizedSlug);
      setSelectedSlug(normalizedSlug);
      setIsCreating(false);
      await onRefresh();
      setFeedback({
        kind: "success",
        text: `Published /blog/${normalizedSlug} and revalidated sitemap.xml.`,
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedSlug || !permissions.canDeleteContent) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminFetch<{ deleted?: boolean }>(
        `/api/admin/content?slug=${encodeURIComponent(selectedSlug)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setFeedback({ kind: "error", text: res.data.error || "Unable to delete blog post." });
        return;
      }
      await onRefresh();
      startNewPost();
      setFeedback({ kind: "success", text: `Deleted /blog/${selectedSlug}.` });
    } finally {
      setSaving(false);
    }
  }

  const activeBlog = blogs.find((b) => b.slug === selectedSlug) ?? null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Post list */}
      <div className="flex flex-col rounded-lg border border-slate-200 bg-white lg:col-span-4">
        <div className="border-b border-slate-200 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 tabular-nums">
              {blogs.length} Articles
            </span>
            <button
              type="button"
              onClick={startNewPost}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              New Article
            </button>
          </div>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blog posts..."
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="max-h-[640px] divide-y divide-slate-100 overflow-y-auto">
          {filtered.map((post) => (
            <button
              key={post.slug}
              type="button"
              onClick={() => loadBlog(post)}
              className={`block w-full px-4 py-3 text-left transition-colors ${
                selectedSlug === post.slug && !isCreating
                  ? "bg-blue-50/70"
                  : "hover:bg-slate-50"
              }`}
            >
              <p className="truncate text-sm font-medium text-slate-900">{post.title}</p>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="truncate font-mono">/blog/{post.slug}</span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">
                  {post.storageType === "json_cms" ? "JSON CMS" : "Static TS"}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Article Editor */}
      <div className="rounded-lg border border-slate-200 bg-white lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div>
            <p className="text-xs text-slate-500">
              {isCreating ? "Creating New JSON CMS Article" : "Editing Published Article"}
            </p>
            <h2 className="font-mono text-sm font-semibold text-slate-900">
              /blog/{slug || "new-article-slug"}
            </h2>
          </div>
          {!isCreating && slug && (
            <a
              href={`/blog/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              View Live Post
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Article Title (H1)</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (isCreating) setSlug(slugifyInput(e.target.value));
                }}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                placeholder="How to Shut Off Your Main Water Valve in Houston"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">URL Slug</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugifyInput(e.target.value))}
                readOnly={!isCreating}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 read-only:bg-slate-50 focus:border-blue-600 focus:outline-none"
                placeholder="main-water-shutoff-houston-tx"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Summary / Meta Description
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Author</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Reading Time</label>
              <input
                type="text"
                value={readingTime}
                onChange={(e) => setReadingTime(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">
              Introduction Paragraphs (separate paragraphs with a blank line)
            </label>
            <textarea
              required
              rows={4}
              value={introText}
              onChange={(e) => setIntroText(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Sections */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-700">Body Sections (H2)</h3>
              <button
                type="button"
                onClick={() => setSections([...sections, { heading: "", body: "" }])}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                + Add Section
              </button>
            </div>
            {sections.map((sec, idx) => (
              <div key={idx} className="space-y-2 rounded-md border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={sec.heading}
                    onChange={(e) => {
                      const next = [...sections];
                      next[idx] = { ...next[idx], heading: e.target.value };
                      setSections(next);
                    }}
                    placeholder={`Section ${idx + 1} H2 Heading`}
                    className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSections(sections.filter((_, i) => i !== idx))}
                    className="shrink-0 text-xs text-slate-400 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={sec.body}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...next[idx], body: e.target.value };
                    setSections(next);
                  }}
                  placeholder="Section body paragraphs (blank line between paragraphs)"
                  className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            ))}
          </div>

          {/* FAQs */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-700">FAQ Schema Items</h3>
              <button
                type="button"
                onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                + Add FAQ
              </button>
            </div>
            {faqs.map((faq, idx) => (
              <div key={idx} className="space-y-2 rounded-md border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...faqs];
                      next[idx] = { ...next[idx], question: e.target.value };
                      setFaqs(next);
                    }}
                    placeholder="Question"
                    className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                    className="shrink-0 text-xs text-slate-400 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    setFaqs(next);
                  }}
                  placeholder="Compliant answer"
                  className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            ))}
          </div>

          {/* SEO Fields */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-700">Keywords (comma separated)</label>
              <input
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Canonical URL (Optional)</label>
              <input
                type="text"
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                placeholder={`https://www.piperesque.com/blog/${slug || "..."}`}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">SEO Title Override</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">SEO Description Override</label>
              <input
                type="text"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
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
            <div>
              {!isCreating &&
                activeBlog?.storageType === "json_cms" &&
                permissions.canDeleteContent && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete JSON Post
                  </button>
                )}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? "Publishing..." : "Save & Publish Article"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
