import { matchPromptToPreset } from "./presets";
import type { ConceptSceneIR } from "./schema";
import { type VerificationReport, verifyAndRepairUnknownScene, verifySceneIR } from "./verifier";

export interface CompileConceptRequest {
  readonly prompt: string;
  readonly preferredKind?: ConceptSceneIR["kind"];
  readonly imageBase64?: string;
  readonly imageName?: string;
}

export interface CompileConceptResponse {
  readonly report: VerificationReport;
  readonly source: "adaption-live" | "deterministic-fallback";
  readonly latencyMs: number;
  readonly fallbackReason?: string;
}

export interface AdaptionConfig {
  readonly apiKey?: string;
  readonly baseUrl?: string;
  readonly model?: string;
  readonly timeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
}

export interface CoachRequest {
  readonly sceneTitle: string;
  readonly courseTag: string;
  readonly currentHeadline?: string;
  readonly arrivalMood?: "rough" | "low" | "okay" | "good";
  readonly basePrompt: string;
}

export interface CoachResponse {
  readonly prompt: string;
  readonly source: "adaption-live" | "deterministic-fallback";
  readonly wordCount: number;
}

const COMPILER_SYSTEM_PROMPT = `You are the LucidField Neuro-Symbolic Concept Compiler.
Return ONLY valid JSON conforming to ConceptSceneIR (kind: SCALAR_SURFACE | VECTOR_FIELD | LINEAR_TRANSFORM | WAVE_FOURIER | STEREO_MOLECULE).
Rules:
- Never output JavaScript or executable code; only pure math expressions (sin, cos, exp, sqrt, x, y, z, ^).
- socraticSnagStep.oneNextActionPrompt MUST be <= 55 words: calm, concrete, one actionable discovery step.
- Include honest assumptionsDisclosed and calibrated llmRawConfidence in [0, 1].`;

export function clampToWordLimit(text: string, maxWords = 55): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(" ");
  return `${words.slice(0, maxWords - 1).join(" ")}…`;
}

export async function compileConceptWithAdaption(
  req: CompileConceptRequest,
  config: AdaptionConfig = {}
): Promise<CompileConceptResponse> {
  const start = Date.now();
  const combinedHint = [req.prompt, req.imageName ?? ""].filter(Boolean).join(" ").trim();
  const localCandidate = matchPromptToPreset(combinedHint || "eigenvalues");
  const fallbackKind = req.preferredKind ?? localCandidate.kind;

  const apiKey = config.apiKey?.trim();
  if (!apiKey) {
    const report = verifySceneIR(localCandidate);
    return {
      report,
      source: "deterministic-fallback",
      latencyMs: Date.now() - start,
      fallbackReason: "Local zero-latency compiler active",
    };
  }

  const baseUrl = (config.baseUrl ?? "https://api.prod.adaptionlabs.ai/api/v1").replace(/\/+$/, "");
  const model = config.model ?? "qwen3.5-397b";
  const timeoutMs = config.timeoutMs ?? 6500;
  const fetchFn = config.fetchImpl ?? fetch;

  try {
    const userContent: unknown = req.imageBase64
      ? [
          {
            type: "text",
            text: `Compile this undergraduate STEM problem into ConceptSceneIR JSON. User note: ${req.prompt || "Extract the equation/diagram from this photo."}`,
          },
          {
            type: "image_url",
            image_url: { url: req.imageBase64 },
          },
        ]
      : `Compile this undergraduate STEM concept into ConceptSceneIR JSON: ${req.prompt}`;

    const res = await fetchFn(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: COMPILER_SYSTEM_PROMPT },
          { role: "user", content: userContent },
        ],
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      const report = verifySceneIR(localCandidate);
      return {
        report,
        source: "deterministic-fallback",
        latencyMs: Date.now() - start,
        fallbackReason: `Upstream HTTP ${res.status}; seamless deterministic fallback`,
      };
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      throw new Error("Empty compiler response");
    }

    const parsedJson: unknown = JSON.parse(rawContent);
    const report = verifyAndRepairUnknownScene(parsedJson, fallbackKind);
    return {
      report,
      source: "adaption-live",
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    const report = verifySceneIR(localCandidate);
    return {
      report,
      source: "deterministic-fallback",
      latencyMs: Date.now() - start,
      fallbackReason:
        err instanceof Error ? `Offline fallback (${err.name})` : "Offline deterministic fallback",
    };
  }
}

export async function generateSocraticCoachStep(
  req: CoachRequest,
  config: AdaptionConfig = {}
): Promise<CoachResponse> {
  const calmPrefix =
    req.arrivalMood === "rough" || req.arrivalMood === "low"
      ? "Take one slow breath. "
      : "";
  const localPrompt = clampToWordLimit(`${calmPrefix}${req.basePrompt}`, 55);

  const apiKey = config.apiKey?.trim();
  if (!apiKey) {
    return {
      prompt: localPrompt,
      source: "deterministic-fallback",
      wordCount: localPrompt.split(/\s+/).filter(Boolean).length,
    };
  }

  const baseUrl = (config.baseUrl ?? "https://api.prod.adaptionlabs.ai/api/v1").replace(/\/+$/, "");
  const model = config.model ?? "qwen3.5-397b";
  const timeoutMs = config.timeoutMs ?? 5500;
  const fetchFn = config.fetchImpl ?? fetch;

  try {
    const res = await fetchFn(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: 110,
        messages: [
          {
            role: "system",
            content:
              "You are a calm undergraduate STEM coach. Write ONE actionable 3D manipulation next step in 25 to 50 words. Never exceed 55 words. No fluff, no streaks, no emojis.",
          },
          {
            role: "user",
            content: `Lab: ${req.sceneTitle} (${req.courseTag}). Current state: ${req.currentHeadline ?? "initial"}. Student arrival mood: ${req.arrivalMood ?? "okay"}.`,
          },
        ],
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      return {
        prompt: localPrompt,
        source: "deterministic-fallback",
        wordCount: localPrompt.split(/\s+/).filter(Boolean).length,
      };
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content?.trim();
    const clean = raw ? clampToWordLimit(raw, 55) : localPrompt;
    return {
      prompt: clean,
      source: raw ? "adaption-live" : "deterministic-fallback",
      wordCount: clean.split(/\s+/).filter(Boolean).length,
    };
  } catch {
    return {
      prompt: localPrompt,
      source: "deterministic-fallback",
      wordCount: localPrompt.split(/\s+/).filter(Boolean).length,
    };
  }
}
