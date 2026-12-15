import { NextResponse } from "next/server";
import { z } from "zod";
import { ingestCourseUrlWithAnakin, validatePublicHttpsUrl } from "@lucidfield/core";
import { checkServerRateLimit } from "../../../lib/serverRateLimit";

export const maxDuration = 15;

const IngestBodySchema = z.object({
  url: z.string().trim().min(8).max(2048),
});

export async function POST(request: Request) {
  const rl = checkServerRateLimit(request, "ingest", 45);
  const rlHeaders = {
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "Cache-Control": "no-store",
  };

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many URL ingestion requests. Please wait a moment and try again." },
      { status: 429, headers: { ...rlHeaders, "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const raw: unknown = await request.json();
    const parsed = IngestBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid public HTTPS course URL." },
        { status: 400, headers: rlHeaders }
      );
    }

    const ssrfCheck = validatePublicHttpsUrl(parsed.data.url);
    if (!ssrfCheck.valid) {
      return NextResponse.json(
        { error: ssrfCheck.reason ?? "Only public HTTPS syllabus URLs are permitted." },
        { status: 400, headers: rlHeaders }
      );
    }

    const result = await ingestCourseUrlWithAnakin(parsed.data.url, {
      anakinApiKey: process.env.ANAKIN_API_KEY,
      timeoutMs: 8000,
      adaption: {
        apiKey: process.env.ADAPTION_API_KEY,
        baseUrl: process.env.ADAPTION_BASE_URL,
        model: process.env.ADAPTION_MODEL,
        timeoutMs: 6500,
      },
    });

    return NextResponse.json(result, { status: 200, headers: rlHeaders });
  } catch {
    return NextResponse.json(
      { error: "Could not load that syllabus URL. Try pasting the equation directly." },
      { status: 400, headers: rlHeaders }
    );
  }
}
