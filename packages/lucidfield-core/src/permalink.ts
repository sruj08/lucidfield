import type { ConceptSceneIR } from "./schema";
import { type VerificationReport, verifyAndRepairUnknownScene } from "./verifier";

export interface PermalinkPayload {
  readonly v: 1;
  readonly scene: ConceptSceneIR;
  readonly params: Record<string, number>;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64url.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function encodeScenePermalink(
  scene: ConceptSceneIR,
  params: Record<string, number>
): string {
  const payload: PermalinkPayload = { v: 1, scene, params };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return `ir=${bytesToBase64Url(bytes)}`;
}

export function decodeScenePermalink(
  hashOrToken: string
): { readonly report: VerificationReport; readonly params: Record<string, number> } | null {
  try {
    const cleaned = hashOrToken.replace(/^#/, "");
    const match = cleaned.match(/(?:^|&)ir=([A-Za-z0-9_-]+)/);
    const token = match ? match[1]! : cleaned.startsWith("ir=") ? cleaned.slice(3) : cleaned;
    if (!token || token.length > 24_000) return null;

    const bytes = base64UrlToBytes(token);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<PermalinkPayload>;
    if (!parsed || parsed.v !== 1 || !parsed.scene) return null;

    const report = verifyAndRepairUnknownScene(parsed.scene);
    const safeParams: Record<string, number> = {};
    for (const p of report.scene.parameters) {
      const candidate = parsed.params?.[p.id];
      if (typeof candidate === "number" && Number.isFinite(candidate)) {
        safeParams[p.id] = Math.min(Math.max(candidate, p.min), p.max);
      } else {
        safeParams[p.id] = p.value;
      }
    }

    return { report, params: safeParams };
  } catch {
    return null;
  }
}
