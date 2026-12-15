import { NextResponse } from "next/server";
import { z } from "zod";
import { compileConceptWithAdaption } from "@lucidfield/core";
import { checkServerRateLimit } from "../../../lib/serverRateLimit";

export const maxDuration = 15;

const CompileBodySchema = z.object({
  prompt: z.string().trim().max(1200).default(""),
  preferredKind: z
    .enum([
      "SCALAR_SURFACE",
      "VECTOR_FIELD",
      "LINEAR_TRANSFORM",
      "WAVE_FOURIER",
      "STEREO_MOLECULE",
    ])
    .optional(),
  imageBase64: z.string().max(2_500_000).optional(),
  imageName: z.string().trim().max(160).optional(),
});

export async function POST(request: Request) {
  const rl = checkServerRateLimit(request, "compile", 60);
  const rlHeaders = {
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "Cache-Control": "no-store",
  };

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many compile requests. Please wait a moment and try again." },
      { status: 429, headers: { ...rlHeaders, "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > 2_800_000) {
      return NextResponse.json(
        { error: "Uploaded image exceeds the 2.5 MB limit." },
        { status: 413, headers: rlHeaders }
      );
    }

    const raw: unknown = await request.json();
    const parsed = CompileBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid STEM concept or equation under 1,200 characters." },
        { status: 400, headers: rlHeaders }
      );
    }

    const result = await compileConceptWithAdaption(parsed.data, {
      apiKey: process.env.ADAPTION_API_KEY,
      baseUrl: process.env.ADAPTION_BASE_URL,
      model: process.env.ADAPTION_MODEL,
      timeoutMs: 6500,
    });

    return NextResponse.json(result, { status: 200, headers: rlHeaders });
  } catch {
    return NextResponse.json(
      { error: "Unable to read request body. Please check your input and try again." },
      { status: 400, headers: rlHeaders }
    );
  }
}
