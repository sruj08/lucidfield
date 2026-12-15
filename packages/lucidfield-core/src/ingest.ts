import { type AdaptionConfig, compileConceptWithAdaption } from "./compiler";
import { getPresetById, matchPromptToPreset } from "./presets";
import { type VerificationReport, verifySceneIR } from "./verifier";

export interface UniversityCourseChip {
  readonly id: string;
  readonly institution: string;
  readonly label: string;
  readonly url: string;
  readonly presetId: string;
}

export const UNIVERSITY_COURSE_CHIPS: readonly UniversityCourseChip[] = [
  {
    id: "mit-1806",
    institution: "MIT OCW 18.06",
    label: "MIT 18.06 Eigenvalues",
    url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
    presetId: "eigen-morph-3d",
  },
  {
    id: "mit-1802",
    institution: "MIT OCW 18.02",
    label: "MIT 18.02 Saddles",
    url: "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/",
    presetId: "calc3-saddle",
  },
  {
    id: "openstax-em",
    institution: "OpenStax Physics",
    label: "OpenStax Ampere Curl",
    url: "https://openstax.org/books/university-physics-volume-2/pages/12-5-amperes-law",
    presetId: "maxwell-curl",
  },
  {
    id: "libretexts-orgo",
    institution: "LibreTexts Orgo",
    label: "LibreTexts R/S Chirality",
    url: "https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Stereochemistry",
    presetId: "orgo-chiral-rs",
  },
];

export interface UrlValidationResult {
  readonly valid: boolean;
  readonly normalizedUrl?: string;
  readonly reason?: string;
}

function isPrivateOrReservedIpv4(host: string): boolean {
  const parts = host.split(".");
  if (parts.length !== 4 || !parts.every((p) => /^\d{1,3}$/.test(p))) {
    return false;
  }
  const nums = parts.map(Number);
  if (nums.some((n) => n < 0 || n > 255)) return true;
  const [a, b] = nums as [number, number, number, number];
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  return false;
}

/**
 * Strict SSRF validator allowing ONLY public HTTPS URLs.
 * Blocks localhost, private RFC1918/CGNAT/metadata IPs, IPv6 loopback/ULA,
 * non-HTTPS schemes, embedded credentials, and numeric/hex IP bypasses.
 */
export function validatePublicHttpsUrl(rawUrl: string): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) {
    return { valid: false, reason: "URL must be between 1 and 2048 characters" };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: "Malformed URL syntax" };
  }

  if (parsed.protocol !== "https:") {
    return { valid: false, reason: "Only HTTPS URLs are permitted" };
  }
  if (parsed.username || parsed.password) {
    return { valid: false, reason: "Embedded credentials are forbidden" };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return { valid: false, reason: "Local or internal hostnames are blocked (SSRF)" };
  }

  // Block IPv6 literals (loopback ::1, ULA fc/fd, link-local fe80, IPv4-mapped ::ffff:)
  if (host.startsWith("[") || host.includes(":")) {
    return { valid: false, reason: "Direct IPv6 literals are blocked (SSRF)" };
  }

  // Block pure integer / hex / octal IP bypasses (e.g. 2130706433, 0x7f000001)
  if (/^(0x[0-9a-f]+|\d+)$/i.test(host)) {
    return { valid: false, reason: "Numeric IP literals are blocked (SSRF)" };
  }

  if (isPrivateOrReservedIpv4(host)) {
    return { valid: false, reason: "Private or reserved IPv4 addresses are blocked (SSRF)" };
  }

  if (!host.includes(".")) {
    return { valid: false, reason: "Hostname must be a public FQDN" };
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

export interface AnakinIngestConfig {
  readonly anakinApiKey?: string;
  readonly anakinBaseUrl?: string;
  readonly timeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
  readonly adaption?: AdaptionConfig;
}

export interface IngestUrlResponse {
  readonly report: VerificationReport;
  readonly source: "anakin-live" | "cached-course" | "deterministic-fallback";
  readonly sourceUrl: string;
  readonly extractedTitle?: string;
  readonly latencyMs: number;
}

export async function ingestCourseUrlWithAnakin(
  rawUrl: string,
  config: AnakinIngestConfig = {}
): Promise<IngestUrlResponse> {
  const start = Date.now();
  const check = validatePublicHttpsUrl(rawUrl);
  if (!check.valid || !check.normalizedUrl) {
    throw new Error(check.reason ?? "Invalid URL");
  }
  const url = check.normalizedUrl;

  const matchedChip = UNIVERSITY_COURSE_CHIPS.find(
    (c) => url.startsWith(c.url) || c.url === url
  );

  const anakinKey = config.anakinApiKey?.trim();
  const fetchFn = config.fetchImpl ?? fetch;

  if (anakinKey) {
    try {
      const base = (config.anakinBaseUrl ?? "https://api.anakin.io").replace(/\/+$/, "");
      const res = await fetchFn(`${base}/v1/url-scraper/scrape`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": anakinKey,
        },
        body: JSON.stringify({ url, generateJson: true }),
        signal: AbortSignal.timeout(config.timeoutMs ?? 8000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          title?: string;
          markdown?: string;
          content?: string;
          data?: { markdown?: string; title?: string };
        };
        const title = data.title ?? data.data?.title ?? "";
        const markdown = (data.markdown ?? data.content ?? data.data?.markdown ?? "").slice(0, 2400);
        const compiled = await compileConceptWithAdaption(
          { prompt: `${title}\n${markdown}\nSource: ${url}` },
          config.adaption
        );
        const withSource = verifySceneIR({ ...compiled.report.scene, sourceUrl: url });
        return {
          report: withSource,
          source: "anakin-live",
          sourceUrl: url,
          extractedTitle: title || withSource.scene.title,
          latencyMs: Date.now() - start,
        };
      }
    } catch {
      // Fall through cleanly to cached university chip or URL-slug matcher
    }
  }

  const preset = matchedChip
    ? getPresetById(matchedChip.presetId)!
    : matchPromptToPreset(decodeURIComponent(url));
  const report = verifySceneIR({ ...preset, sourceUrl: url });

  return {
    report,
    source: matchedChip ? "cached-course" : "deterministic-fallback",
    sourceUrl: url,
    extractedTitle: matchedChip?.label ?? report.scene.title,
    latencyMs: Date.now() - start,
  };
}
