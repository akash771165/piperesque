import { z } from "zod";

export const ADMIN_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const ADMIN_ID_REGEX = /^[a-zA-Z0-9._@+-]{3,120}$/;

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeCanonicalUrl(raw?: string | null): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/")) {
    if (trimmed.includes("..") || /[\r\n\t<>]/.test(trimmed)) {
      throw new Error("Invalid relative canonical path.");
    }
    return `https://www.piperesque.com${trimmed.replace(/\/{2,}/g, "/")}`;
  }
  if (!isSafeHttpUrl(trimmed)) {
    throw new Error("Canonical URL must start with https://, http://, or /.");
  }
  return trimmed;
}

export const adminRoleSchema = z.enum(["super_admin", "editor"]);
export type AdminRole = z.infer<typeof adminRoleSchema>;

export const adminSetupSchema = z.object({
  adminId: z
    .string()
    .trim()
    .min(3, "Admin ID must be at least 3 characters.")
    .max(64, "Admin ID must be under 64 characters.")
    .regex(/^[a-zA-Z0-9._-]+$/, "Admin ID may only contain letters, numbers, dots, underscores, or hyphens."),
  email: z.string().trim().email("Enter a valid company email address.").max(120),
  displayName: z.string().trim().min(2, "Enter a display name.").max(80),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters.")
    .max(128, "Password must be under 128 characters."),
});

export const adminLoginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Enter your Admin ID or email.")
    .max(120)
    .regex(ADMIN_ID_REGEX, "Invalid Admin ID or email format."),
  password: z.string().min(1, "Password is required.").max(128),
});

export const createAdminUserSchema = z.object({
  adminId: z
    .string()
    .trim()
    .min(3)
    .max(64)
    .regex(/^[a-zA-Z0-9._-]+$/, "Admin ID may only contain letters, numbers, dots, underscores, or hyphens."),
  email: z.string().trim().email().max(120),
  displayName: z.string().trim().min(2).max(80),
  role: adminRoleSchema,
  password: z.string().min(10, "Password must be at least 10 characters.").max(128),
});

export const updateAdminUserSchema = z.object({
  id: z.string().trim().min(1),
  displayName: z.string().trim().min(2).max(80).optional(),
  role: adminRoleSchema.optional(),
  isActive: z.boolean().optional(),
  newPassword: z.string().min(10, "Password must be at least 10 characters.").max(128).optional(),
});

export const seoOverrideUpsertSchema = z.object({
  page: z
    .string()
    .trim()
    .min(1, "Page path is required.")
    .max(200)
    .refine(
      (val) => val.startsWith("/") && !val.includes("..") && !/[\r\n\t<>]/.test(val),
      "Page path must be a valid relative path starting with /."
    ),
  title: z.string().trim().min(5, "Title tag must be at least 5 characters.").max(120),
  description: z.string().trim().min(20, "Meta description must be at least 20 characters.").max(320),
  canonicalUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .or(z.literal("")),
  h1: z.string().trim().max(160).optional().or(z.literal("")),
  noindex: z.boolean().optional(),
  topQuery: z.string().trim().max(160).optional(),
});

export const blogSectionSchema = z.object({
  heading: z.string().trim().min(2).max(160),
  paragraphs: z.array(z.string().trim().min(1).max(3000)).min(1),
});

export const blogFaqSchema = z.object({
  question: z.string().trim().min(5).max(240),
  answer: z.string().trim().min(5).max(1500),
});

export const blogPostUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters.")
    .max(120)
    .regex(ADMIN_SLUG_REGEX, "Slug must be lowercase kebab-case (letters, numbers, hyphens)."),
  title: z.string().trim().min(5).max(160),
  description: z.string().trim().min(20).max(320),
  category: z.string().trim().min(2).max(60).default("Emergency Plumbing"),
  author: z.string().trim().min(2).max(80).default("PipeResque Editorial"),
  readingTime: z.string().trim().min(2).max(30).default("5 min read"),
  keywords: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  introduction: z.array(z.string().trim().min(1).max(3000)).min(1),
  sections: z.array(blogSectionSchema).max(20).default([]),
  faqs: z.array(blogFaqSchema).max(15).default([]),
  seoTitle: z.string().trim().max(120).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(320).optional().or(z.literal("")),
  canonicalUrl: z.string().trim().max(300).optional().or(z.literal("")),
});

export const contentOverrideUpsertSchema = z.object({
  entityType: z.enum(["service", "location", "service_area"]),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(ADMIN_SLUG_REGEX, "Slug must be lowercase kebab-case."),
  headline: z.string().trim().min(3).max(160),
  summary: z.string().trim().min(10).max(1200),
  phoneCta: z.string().trim().max(80).optional().or(z.literal("")),
  isPublished: z.boolean().default(true),
});
