import { GoogleGenAI, Type } from "@google/genai";
import {
  buildHighCtrPlumbingMetadata,
  enforceAffiliateCompliance,
  type GscPageMetric,
} from "@/lib/growth/closed-loop-store";

export const DEFAULT_GEMINI_GROWTH_MODEL = "gemini-4-hydrogen";

export type OptimizerAiMode = "gemini_live" | "deterministic_fallback";

export interface GeminiMetadataResult {
  title: string;
  description: string;
  aiMode: OptimizerAiMode;
  modelUsed: string;
  fallbackReason?: string;
}

export function resolveGeminiModelName(
  env: NodeJS.ProcessEnv = process.env
): string {
  const configured = env.GEMINI_MODEL?.trim();
  if (configured && /^[a-z0-9._-]+$/i.test(configured)) {
    return configured;
  }
  return DEFAULT_GEMINI_GROWTH_MODEL;
}

function isTestRuntime(env: NodeJS.ProcessEnv): boolean {
  return env.NODE_ENV === "test" || Boolean(env.VITEST);
}

export function isGeminiConfigured(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  if (isTestRuntime(env) && env.GEMINI_ENABLE_IN_TEST !== "true") {
    return false;
  }
  return Boolean(env.GEMINI_API_KEY?.trim());
}

const GEMINI_OPTIMIZER_TIMEOUT_MS = 8000;

/**
 * Generates an affiliate-compliant, high-CTR Meta Title (<60 chars) and Meta
 * Description (120-155 chars) for a low-CTR Greater Houston plumbing page using
 * the official `@google/genai` SDK on the server.
 *
 * Strictly falls back to deterministic `buildHighCtrPlumbingMetadata()` when
 * `GEMINI_API_KEY` is missing, quota is exhausted, or the response fails length
 * or compliance validation. Never mutates page URLs or canonical tags.
 */
export async function generateCompliantSeoMetadataWithGemini(
  metric: GscPageMetric,
  options: {
    env?: NodeJS.ProcessEnv;
    clientFactory?: (apiKey: string) => Pick<GoogleGenAI, "models">;
    timeoutMs?: number;
  } = {}
): Promise<GeminiMetadataResult> {
  const env = options.env ?? process.env;
  const modelName = resolveGeminiModelName(env);
  const deterministic = buildHighCtrPlumbingMetadata(metric);
  const apiKey = env.GEMINI_API_KEY?.trim();

  if (
    !apiKey ||
    (!options.clientFactory &&
      isTestRuntime(env) &&
      env.GEMINI_ENABLE_IN_TEST !== "true")
  ) {
    return {
      ...deterministic,
      aiMode: "deterministic_fallback",
      modelUsed: modelName,
      fallbackReason: "GEMINI_API_KEY is not configured on the server.",
    };
  }

  try {
    const ai = options.clientFactory
      ? options.clientFactory(apiKey)
      : new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build",
            },
          },
        });

    const prompt = [
      "You are an SEO metadata specialist for PipeResque (piperesque.com), an independent Houston, TX plumbing referral platform.",
      "Rewrite ONLY the HTML meta title and meta description to improve organic CTR for this low-CTR Greater Houston page.",
      "",
      `Page Path (DO NOT CHANGE): ${metric.page}`,
      `Top Search Query: ${metric.topQuery || "Houston emergency plumbing"}`,
      `Current Impressions: ${metric.impressions}`,
      `Current CTR: ${metric.ctr.toFixed(2)}%`,
      `Average Position: ${metric.position.toFixed(1)}`,
      "",
      "STRICT COMPLIANCE & FORMAT RULES:",
      "1. Title MUST be 35 to 58 characters (strictly under 60 characters).",
      "2. Description MUST be 120 to 155 characters and include 'Call (877) 587-3986'. Describe PipeResque as a referral service.",
      "3. NEVER use prohibited phrases: 'free estimate', 'best in town', '#1 plumber', 'cheapest', 'lowest price', 'senior discount', 'guaranteed', or any '$' dollar prices.",
      "4. Do not promise 24/7 service, same-day service, immediate dispatch, arrival times, or provider availability. State that independent providers confirm coverage and terms directly.",
      "5. Do not claim PipeResque employs plumbers, owns service trucks, or holds a plumbing license.",
      "6. Return valid JSON matching the schema with keys `title` and `description`.",
    ].join("\n");

    const timeoutMs = options.timeoutMs ?? GEMINI_OPTIMIZER_TIMEOUT_MS;
    const response = await Promise.race([
      ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ["title", "description"],
          },
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Gemini request timed out after ${timeoutMs}ms.`)),
          timeoutMs
        )
      ),
    ]);

    const rawText = response.text?.trim() ?? "";
    if (!rawText) {
      return {
        ...deterministic,
        aiMode: "deterministic_fallback",
        modelUsed: modelName,
        fallbackReason: "Empty response from Gemini model.",
      };
    }

    const parsed = JSON.parse(rawText) as {
      title?: unknown;
      description?: unknown;
    };

    const candidateTitle = enforceAffiliateCompliance(
      typeof parsed.title === "string" ? parsed.title : ""
    );
    const candidateDescription = enforceAffiliateCompliance(
      typeof parsed.description === "string" ? parsed.description : ""
    );

    const titleValid =
      candidateTitle.length >= 20 && candidateTitle.length <= 59;
    const descriptionValid =
      candidateDescription.length >= 120 &&
      candidateDescription.length <= 155 &&
      candidateDescription.includes("(877) 587-3986");

    if (!titleValid || !descriptionValid) {
      return {
        title: titleValid ? candidateTitle : deterministic.title,
        description: descriptionValid
          ? candidateDescription
          : deterministic.description,
        aiMode:
          titleValid || descriptionValid
            ? "gemini_live"
            : "deterministic_fallback",
        modelUsed: modelName,
        ...(titleValid && descriptionValid
          ? {}
          : {
              fallbackReason:
                "Applied deterministic length/CTA guard to enforce strict SERP compliance.",
            }),
      };
    }

    return {
      title: candidateTitle,
      description: candidateDescription,
      aiMode: "gemini_live",
      modelUsed: modelName,
    };
  } catch (err) {
    const reason =
      err instanceof Error
        ? err.message.slice(0, 160)
        : "Gemini API request failed.";
    return {
      ...deterministic,
      aiMode: "deterministic_fallback",
      modelUsed: modelName,
      fallbackReason: reason,
    };
  }
}
