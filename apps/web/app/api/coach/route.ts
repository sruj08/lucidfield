import { NextResponse } from "next/server";
import { z } from "zod";
import { generateSocraticCoachStep } from "@lucidfield/core";
import { checkServerRateLimit } from "../../../lib/serverRateLimit";

export const maxDuration = 15;

const CoachBodySchema = z.object({
  sceneTitle: z.string().trim().min(1).max(160),
  courseTag: z.string().trim().min(1).max(80),
  currentHeadline: z.string().trim().max(200).optional(),
  arrivalMood: z.enum(["rough", "low", "okay", "good"]).optional(),
  basePrompt: z.string().trim().min(1).max(500),
});

export async function POST(request: Request) {
  const rl = checkServerRateLimit(request, "coach", 60);
  const rlHeaders = {
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "Cache-Control": "no-store",
  };

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Coach guidance is cooling down. Try again in a few seconds." },
      { status: 429, headers: { ...rlHeaders, "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const raw: unknown = await request.json();
    const parsed = CoachBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Unable to generate a coaching hint for this state." },
        { status: 400, headers: rlHeaders }
      );
    }

    const result = await generateSocraticCoachStep(parsed.data, {
      apiKey: process.env.ADAPTION_API_KEY,
      baseUrl: process.env.ADAPTION_BASE_URL,
      model: process.env.ADAPTION_MODEL,
      timeoutMs: 5500,
    });

    return NextResponse.json(result, { status: 200, headers: rlHeaders });
  } catch {
    return NextResponse.json(
      { error: "Unable to read coaching request." },
      { status: 400, headers: rlHeaders }
    );
  }
}
