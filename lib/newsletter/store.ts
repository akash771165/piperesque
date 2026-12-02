import crypto from "node:crypto";
import path from "node:path";
import { z } from "zod";
import { isValidSlug } from "@/lib/blog/slug";
import {
  readJsonWithServerlessFallback,
  writeJsonWithServerlessFallback,
  type StorageMode,
} from "@/lib/growth/serverless-storage";

export interface NewsletterSubscriber {
  id: string;
  email: string;
  sourceSlug: string;
  subscribedAt: string;
}

interface NewsletterStoreFile {
  version: 1;
  updatedAt: string | null;
  subscribers: NewsletterSubscriber[];
}

const MAX_SUBSCRIBERS = 5000;

export const newsletterSubscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(160, "Email address is too long."),
  sourceSlug: z.string().trim().max(140).optional(),
  website: z.string().max(200).optional(), // Hidden honeypot field
});

function resolveNewsletterStorePath(rootDir: string = process.cwd()): string {
  const baseDir = path.resolve(rootDir, "data");
  const resolved = path.resolve(baseDir, "newsletter-subscribers.json");
  if (!resolved.startsWith(`${baseDir}${path.sep}`)) {
    throw new Error("Invalid newsletter store path.");
  }
  return resolved;
}

export function readNewsletterSubscribers(
  rootDir: string = process.cwd()
): NewsletterSubscriber[] {
  const filePath = resolveNewsletterStorePath(rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<NewsletterStoreFile>>(
    filePath,
    { rootDir }
  );
  return Array.isArray(data?.subscribers) ? data.subscribers : [];
}

export function saveNewsletterSubscriber(
  input: { email: string; sourceSlug?: string },
  rootDir: string = process.cwd()
): {
  status: "subscribed" | "already_subscribed";
  subscriber: NewsletterSubscriber;
  storageMode: StorageMode;
} {
  const normalizedEmail = input.email.trim().toLowerCase();
  const safeSlug =
    input.sourceSlug && isValidSlug(input.sourceSlug)
      ? input.sourceSlug
      : "blog";

  const filePath = resolveNewsletterStorePath(rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<NewsletterStoreFile>>(
    filePath,
    { rootDir }
  );
  const existing = Array.isArray(data?.subscribers) ? data.subscribers : [];

  const found = existing.find((s) => s.email.toLowerCase() === normalizedEmail);
  if (found) {
    return {
      status: "already_subscribed",
      subscriber: found,
      storageMode: "local_fs",
    };
  }

  const created: NewsletterSubscriber = {
    id: `sub_${crypto.randomBytes(6).toString("hex")}`,
    email: normalizedEmail,
    sourceSlug: safeSlug,
    subscribedAt: new Date().toISOString(),
  };

  const nextStore: NewsletterStoreFile = {
    version: 1,
    updatedAt: created.subscribedAt,
    subscribers: [created, ...existing].slice(0, MAX_SUBSCRIBERS),
  };

  const { storageMode } = writeJsonWithServerlessFallback(filePath, nextStore, {
    rootDir,
  });

  return {
    status: "subscribed",
    subscriber: created,
    storageMode,
  };
}
