# Contributing to LucidField

Thank you for contributing to **LucidField** — an open-source, zero-`eval()`, neuro-symbolic 3D scientific concept studio built for accessibility, mathematical rigor, and calm learning.

---

## 1. Core Architectural Invariants (Read Before Coding)

Every contribution must preserve five non-negotiable engineering boundaries:

1. **Strict Monorepo Separation (`@lucidfield/core` vs. `@lucidfield/web`):**
   - `packages/lucidfield-core` MUST remain **pure TypeScript** with **`zod` as its sole runtime dependency**. Never import React, Next.js, Three.js, DOM APIs (`window`, `document`), or Node built-ins (`fs`, `crypto`, `http`) inside `@lucidfield/core`.
   - All mathematical parsing, numerical solvers, invariant verification, preset schemas, SSRF URL guards, permalink codecs, and ARIA narration live in `@lucidfield/core`.
2. **Zero `eval()` / Zero Arbitrary Code Execution:**
   - User-entered or LLM-generated expressions MUST pass strictly through `parseMathExpression` / `compileMathExpression` in `packages/lucidfield-core/src/astParser.ts`. Never introduce `eval()`, `new Function()`, or unsanitized HTML/TeX injection.
3. **Zero Client-Side Secrets:**
   - Server credentials (`ADAPTION_API_KEY`, `ANAKIN_API_KEY`, `GEMINI_API_KEY`) must NEVER use the `NEXT_PUBLIC_` prefix or leak into `.next/static`. Verify with `node apps/web/scripts/verify-production-hygiene.mjs`.
4. **Cross-Browser & WCAG 2.1 AA Parity:**
   - Every UI change must pass `@axe-core/playwright` (`0` AA violations), keyboard-only navigation, `prefers-reduced-motion`, and `0px` horizontal overflow (`320px–1440px`) on both **Chromium** and **Mozilla Firefox**.
5. **Calm, Non-Punitive Learning UX:**
   - Follow `DESIGN-gemini.md` tokens (`#faf9f9` canvas, `#ffffff` surfaces, `#9dd2ff` primary pill with `#000000` ink, `#0b57d0` links, zero streaks, zero timers, zero emojis in chrome). Keep Socratic coach guidance `<= 55` words.

---

## 2. Local Development Setup

**Prerequisites:** Node.js `>= 22`, `pnpm` (`11.x`). No API keys are required (`< 35ms` deterministic local fallbacks work 100% offline).

```bash
git clone https://github.com/sruj08/lucidfield.git
cd lucidfield
pnpm install --frozen-lockfile
pnpm dev
```

Optional environment variables for cloud compilation (`apps/web/.env.local`, copied from `.env.example`):
- `ADAPTION_API_KEY` — Adaption Labs gateway for `/api/compile` and `/api/coach`
- `ANAKIN_API_KEY` — Anakin URL scraper for `/api/ingest`
- `NEXT_PUBLIC_MOMEN_PROJECT_ID` — Public Momen Guest GraphQL project ID for Community 3D Labs

---

## 3. Mandatory Verification Gates

Run all four checks before opening a pull request (matching [`.github/workflows/ci.yml`](.github/workflows/ci.yml)):

```bash
pnpm typecheck    # Strict TypeScript check across @lucidfield/core & @lucidfield/web
pnpm test         # 149+ Vitest unit, solver, SSRF, and 1,000-expression XSS/NaN fuzz tests
pnpm build        # Production Next.js & core build
node apps/web/scripts/verify-production-hygiene.mjs  # Client bundle secret scan & public asset check
```

To run the full cross-browser Playwright E2E suite (Chromium + Mozilla Firefox):

```bash
pnpm --filter @lucidfield/web exec playwright install chromium firefox
pnpm test:e2e
```

If you modify `video/`, also verify the Remotion project separately:

```bash
cd video && npm install && npm run typecheck
```

---

## 4. How to Add a Canonical STEM Lab Preset

1. Add the typed `ConceptSceneIR` entry in `packages/lucidfield-core/src/presets.ts`.
   - Use sanitized `\htmlClass{sym-<id>}{...}` bindings inside `latexEquation` so hovering any symbol highlights its matching 3D mesh.
   - Mark the single most intuitive slider `isPrimary: true` so **Calm Mode** stays uncluttered.
   - Keep `socraticSnagStep.oneNextActionPrompt` concise (`<= 55` words) and discovery-oriented.
2. Verify it passes `verifySceneIR()` at `VERIFIED_EXACT` inside `packages/lucidfield-core/test/kernels245AndPresets.test.ts`.
3. Ensure `packages/lucidfield-core/src/ariaNarrator.ts` narrates the concept cleanly across all 6 locales (`en`, `hi`, `ar`, `es`, `zh`, `fr`).

---

## 5. How to Add or Extend a Mathematical Kernel

1. **Schema (`packages/lucidfield-core/src/schema.ts`):** Extend the Zod `ConceptSceneIRSchema` discriminated union cleanly without breaking existing `#ir=` v1 permalinks.
2. **Pure-TS Kernel (`packages/lucidfield-core/src/kernels/`):** Implement deterministic geometry/math evaluation with pre-allocated `Float32Array` / `Uint32Array` buffers (zero per-frame heap churn).
3. **Post-Hoc Verifier (`packages/lucidfield-core/src/verifier.ts`):** Add quantitative numerical invariant checks with explicit residuals and tolerances (`< 1e-5` / `< 1e-6` / `< 1e-4`), plus a safe fallback repair scene.
4. **WebGL2 Stage (`apps/web/components/viewport/`):** Implement a `KernelStageController` with `setPointerCapture` 1:1 direct manipulation, Okabe-Ito ink colors, and `dispose()` cleanup.
5. **Tests:** Add golden mathematical residual tests in `packages/lucidfield-core/test/` and E2E interaction + `@axe-core/playwright` checks in `apps/web/e2e/`.

---

## 6. Commit & Pull Request Guidelines

- Use concise [Conventional Commits](https://www.conventionalcommits.org/): `feat(core): ...`, `fix(web): ...`, `docs(physics): ...`, `test(e2e): ...`, `perf(webgl): ...`.
- Keep PRs focused, include before/after verification command output, and never commit `.env` files, API keys, or large unignored media binaries.
