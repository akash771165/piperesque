import fs from "fs";
import path from "path";

import { BlogContent } from "@/types/blog";
import { blogContent } from "@/lib/data/blog-content";
import { isValidSlug } from "@/lib/blog/slug";
import { readJsonWithServerlessFallback } from "@/lib/growth/serverless-storage";

const blogsDirectory = path.join(process.cwd(), "content/blogs");

type RawBlogJson = Partial<BlogContent> & {
  service?: string | BlogContent["service"];
  hero?: { image?: string };
  createdAt?: string;
  date?: string;
  readTime?: string;
  keyword?: string;
  content?: string;
  faq?: BlogContent["faqs"];
};

export function getBlogData(
  slug: string
): BlogContent | null {

  if (!isValidSlug(slug)) {
    return null;
  }

  const jsonPath = path.join(
    blogsDirectory,
    `${slug}.json`
  );

  // Check serverless /tmp mirror first (for live Admin Panel CMS edits on Vercel),
  // then fall back to bundled content/blogs/<slug>.json with strict parse error reporting.
  const serverlessRead = readJsonWithServerlessFallback<RawBlogJson>(jsonPath);
  let json: RawBlogJson | null = serverlessRead.fromTmp
    ? serverlessRead.data
    : null;

  if (!json && fs.existsSync(jsonPath)) {
    const file = fs.readFileSync(
      jsonPath,
      "utf-8"
    );

    try {
      json = JSON.parse(file) as RawBlogJson;
    } catch (error) {
      throw new Error(
        `Blog "${slug}" has invalid JSON: ${jsonPath}`,
        { cause: error }
      );
    }
  }

  // New JSON CMS Blogs
  if (json) {

    const serviceObj =
      typeof json.service === "object" && json.service !== null
        ? json.service
        : undefined;
    const serviceCategoryFallback =
      typeof json.service === "string"
        ? json.service
        : serviceObj?.name;

    const article: BlogContent = {
      ...json,
      service: serviceObj,

      title: json.title ?? "",

      description: json.description ?? "",

      author: json.author ?? "PipeResque",

      category:
        json.category ??
        serviceCategoryFallback ??
        "Plumbing",

      image:
        json.image ??
        json.hero?.image ??
        "/images/blog/default.jpg",

      imageAlt:
        json.imageAlt ??
        json.title ??
        "PipeResque",

      publishedAt:
        json.publishedAt ??
        json.createdAt ??
        json.date ??
        "",

      updatedAt:
        json.updatedAt ??
        json.createdAt ??
        json.date ??
        "",

      readingTime:
        json.readingTime ??
        json.readTime ??
        "5 min read",

      keywords:
        json.keywords ??
        (json.keyword
          ? [json.keyword]
          : []),

      introduction:
        json.introduction ??
        (json.content
          ? [json.content]
          : []),

      sections:
        json.sections ??
        [],

      faqs:
        json.faqs ??
        json.faq ??
        [],

      callToAction:
        json.callToAction ?? {
          title: "Need Emergency Plumbing Service?",
          description:
            "Contact a plumbing service provider today.",
          button: "Call (877) 587-3986",
          phone: "+1-877-587-3986",
        },

      seo:
        json.seo ?? {},

      schema:
        json.schema ?? {},
    };

    return article;
  }

  // Old TypeScript Blogs
  return (
    blogContent[
      slug as keyof typeof blogContent
    ] as BlogContent | undefined
  ) ?? null;
}