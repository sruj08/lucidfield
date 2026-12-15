import { NextResponse } from "next/server";
import {
  CANONICAL_STEM_PRESETS,
  LUCIDFIELD_CORE_VERSION,
  verifySceneIR,
} from "@lucidfield/core";

export async function GET() {
  const sample = CANONICAL_STEM_PRESETS[0]!;
  const audit = verifySceneIR(sample);
  const healthy = audit.tier === "VERIFIED_EXACT" && audit.maxResidual < 1e-6;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "lucidfield-web",
      coreVersion: LUCIDFIELD_CORE_VERSION,
      verifierSelfCheck: audit.tier,
      maxResidual: audit.maxResidual,
      presetCount: CANONICAL_STEM_PRESETS.length,
      timestamp: new Date().toISOString(),
    },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
