import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  newsletterSubscribeSchema,
  readNewsletterSubscribers,
  saveNewsletterSubscriber,
} from "@/lib/newsletter/store";

describe("Blog Newsletter Signup Store & Validation", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "piperesque-newsletter-"));
    fs.mkdirSync(path.join(tmpDir, "data"), { recursive: true });
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("validates and normalizes valid emails while rejecting malformed addresses", () => {
    const valid = newsletterSubscribeSchema.safeParse({
      email: "  Homeowner@Example.COM ",
      sourceSlug: "sewer-backup-houston",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.email).toBe("homeowner@example.com");
    }

    const invalid = newsletterSubscribeSchema.safeParse({
      email: "not-an-email",
    });
    expect(invalid.success).toBe(false);
  });

  it("persists subscribers, deduplicates repeat emails, and sanitizes sourceSlug", () => {
    const first = saveNewsletterSubscriber(
      { email: "reader@houstonhome.com", sourceSlug: "burst-pipe-repair-houston-tx" },
      tmpDir
    );
    expect(first.status).toBe("subscribed");
    expect(first.subscriber.sourceSlug).toBe("burst-pipe-repair-houston-tx");

    const duplicate = saveNewsletterSubscriber(
      { email: "READER@HOUSTONHOME.COM", sourceSlug: "burst-pipe-repair-houston-tx" },
      tmpDir
    );
    expect(duplicate.status).toBe("already_subscribed");

    const unsafeSlug = saveNewsletterSubscriber(
      { email: "second@houstonhome.com", sourceSlug: "../../etc/passwd" },
      tmpDir
    );
    expect(unsafeSlug.subscriber.sourceSlug).toBe("blog");

    const all = readNewsletterSubscribers(tmpDir);
    expect(all).toHaveLength(2);
  });
});
