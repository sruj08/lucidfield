# Security & Privacy Policy — LucidField

LucidField is engineered for students aged 13–22 with zero tracking cookies, zero login walls, and deterministic execution safety.

## 1. Zero-`eval` Mathematical Compilation
- User-entered and LLM-compiled mathematical expressions (`fxy`, `fx`, `fy`, `fz`) are **never** passed to `eval()`, `new Function()`, or dynamic script injection.
- All expressions are tokenized and parsed by a hand-written recursive-descent Pratt compiler (`packages/lucidfield-core/src/astParser.ts`) with strict bounds:
  - Maximum input length: `512` characters
  - Maximum AST nesting depth: `32`
  - Maximum AST node budget: `256`
  - Explicit identifier denylist (`__proto__`, `prototype`, `constructor`, `window`, `globalThis`, `process`, `eval`, `Function`, `fetch`, `require`, `import`)
  - Explicit whitelist of 21 pure mathematical functions (`sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`, `sinh`, `cosh`, `tanh`, `exp`, `ln`, `log`, `sqrt`, `abs`, `sign`, `floor`, `ceil`, `min`, `max`, `clamp`)
- Verified continuously by a deterministic 1,000-expression XSS/syntax/NaN fuzz test in `packages/lucidfield-core/test/astParser.test.ts`.

## 2. KaTeX Macro Sanitization
- Living equation symbol bindings use KaTeX's `trust` callback restricted strictly to `\htmlClass` commands whose class matches `/^sym-[a-z0-9-]+$/`.
- Raw `<script>`, `javascript:`, event attributes, and TeX file I/O macros (`\write`, `\input`, `\include`) are rejected at Zod schema validation (`packages/lucidfield-core/src/schema.ts`).

## 3. SSRF Prevention on `/api/ingest`
- `validatePublicHttpsUrl` (`packages/lucidfield-core/src/ingest.ts`) enforces:
  - `https:` scheme only (rejects `http:`, `file:`, `javascript:`, `data:`)
  - No embedded credentials (`user:pass@`)
  - Blocks `localhost`, `*.localhost`, `*.local`, `*.internal`
  - Blocks IPv4 loopback (`127.0.0.0/8`), RFC1918 private ranges (`10/8`, `172.16/12`, `192.168/16`), link-local / cloud metadata (`169.254.0.0/16`), CGNAT (`100.64/10`), and `0.0.0.0`
  - Blocks IPv6 literals (`[::1]`, `fc00::/7`, `fe80::/10`) and integer/hex IP bypasses (`2130706433`, `0x7f000001`)

## 4. Secrets, Rate Limiting, Headers & Supply Chain
- All API credentials (`ADAPTION_API_KEY`, `ANAKIN_API_KEY`) live exclusively in server-side environment variables and are never prefixed with `NEXT_PUBLIC_` or bundled into browser JavaScript. Automated bundle verification (`node scripts/verify-production-hygiene.mjs`) scans all compiled `.next/static` files for leaked keys or tokens.
- Server-side Route Handlers (`/api/compile`, `/api/ingest`, `/api/coach`) enforce per-IP sliding-window rate limiting (`apps/web/lib/serverRateLimit.ts`), request size caps, strict Zod validation, and sanitized user-facing error payloads (zero stack-trace leakage).
- Production HTTP headers (`apps/web/next.config.ts`) enforce `Strict-Transport-Security` (HSTS preload), `Content-Security-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-Permitted-Cross-Domain-Policies: none`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `poweredByHeader: false`.
- Runtime health & rollback verification: `GET /api/health` executes a deterministic `verifySceneIR` invariant self-check (`< 1e-6` residual) and returns `200 OK` (or `503` if degraded) for instant Vercel deployment rollback verification.
- Reproducible CI (`.github/workflows/ci.yml`) runs pinned Node 22 and `pnpm install --frozen-lockfile`.

## 5. Minor-Safe Privacy Posture
- Zero third-party analytics scripts, zero advertising pixels, zero authentication walls, and zero tracking cookies. Shared `#ir=` permalinks encode only mathematical scene state in the URL fragment (never sent to servers).
