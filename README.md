# LucidField — Neuro-Symbolic 3D Scientific Concept Studio

> Turn any undergraduate STEM equation, slide, or university syllabus URL into a **post-hoc verified, touchable 3D studio** in under 1.2 seconds — zero login wall, 60 FPS on Mozilla Firefox & Chrome, stereo WebAudio sonification, and calm non-punitive pacing.

- **Live Production Studio:** [`https://lucidfield.vercel.app`](https://lucidfield.vercel.app) · Custom Domain: [`https://lucidfield.duckdns.org`](https://lucidfield.duckdns.org) · Portal: [`https://sruj08.github.io/lucidfield/`](https://sruj08.github.io/lucidfield/)
- **Contributors:** [@sruj08](https://github.com/sruj08) · [@harshadd-ops](https://github.com/harshadd-ops) · [@mridulbansal4](https://github.com/mridulbansal4)

## Why LucidField Exists
- **The Conceptual Snag Crisis:** Across 110,000 R1 university student records (*Hatfield et al., PNAS Nexus 2022*), a single grade below C in an intro STEM weed-out course slashes STEM graduation odds from 48% → 33% (and 35% → 21% for URM women), while 67% report memorizing flat symbols without conceptual intuition (*Seymour & Hunter 2020*).
- **Why Raw LLM 3D Codegen Fails:** Frontier LLMs generating raw Three.js/JS code fail **72.2%–80.1%** of the time (*WorldCoder-Bench, arXiv:2606.01869*) due to NaN geometry, syntax crashes, and unverified physics.
- **Our Neuro-Symbolic Solution:** LucidField never `eval()`s generated code. Prompts and live university course URLs compile into a strict Zod **`ConceptSceneIR`**, audited by a **Post-Hoc Mathematical Invariant Verifier + Decision-Calibrated Uncertainty Engine** (gradient residuals `< 1e-5`, eigenpair residuals `||Av - λv|| < 1e-6`, Parseval wave energy `< 1e-4`, Kabsch `SO(3)` chirality RMSD), and rendered across **5 composable WebGL2 PBR kernels** with bi-directional color-linked KaTeX, stereo harmonic sonification, synchronized ARIA scene trees, and a 90-second somatic breathing reset (*Frontiers in Psychology, Aug 2025*).

## 1-Command Local Reproduce (Works 100% Offline, Zero API Keys Required)

**Prerequisites:** Node.js `>= 22` and `pnpm` (`11.x`).

```bash
pnpm install --frozen-lockfile && pnpm test && pnpm typecheck && pnpm build
```

To launch the local studio on `http://localhost:3000`:
```bash
pnpm dev
```

To run the full cross-browser Playwright suite (Chromium + Mozilla Firefox + `@axe-core/playwright` WCAG 2.1 AA):
```bash
pnpm --filter @lucidfield/web exec playwright install chromium firefox
pnpm test:e2e
```

## Verification Summary
- **Unit & Fuzz Tests (`@lucidfield/core`):** `149/149` Vitest tests passing (including a 1,000-expression XSS/syntax/NaN fuzz suite, all 15 canonical STEM presets verified `VERIFIED EXACT`, RK4 circular radial drift `< 0.1%`, 21 SSRF block tests, and `#ir=` permalink round-trips).
- **Cross-Browser E2E (`@lucidfield/web`):** `30/30` Playwright E2E tests passing across **Chromium** and **Mozilla Firefox** — including **0 WCAG 2.1 AA violations** (`@axe-core/playwright`), 1:1 pointer drag & keyboard nudges updating KaTeX live, offline incognito `#ir=` permalink reproduction, `prefers-reduced-motion` 90s breathing reset, and `0px` horizontal overflow across `320px..1440px`.
- **Security & Dependency Hygiene:** `0` production dependency vulnerabilities (`pnpm audit --prod`), `0` leaked secrets across built client bundles (`verify-production-hygiene.mjs`), strict `Content-Security-Policy` + HSTS + COOP + per-IP rate limiting.

## Optional Environment Variables
Copy `.env.example` to `apps/web/.env.local` to enable live cloud compilation and gallery sync (every feature degrades gracefully to `< 35ms` deterministic local execution when empty):
- `ADAPTION_API_KEY` — Server-only Adaption Labs OpenAI-compatible gateway for `/api/compile` & `/api/coach`
- `ANAKIN_API_KEY` — Server-only Anakin URL scraper for `/api/ingest`
- `NEXT_PUBLIC_MOMEN_PROJECT_ID` — Public Momen Guest GraphQL project ID for Community 3D Labs

## Known Limitations (Honest Disclosure)
| Area | Current Scope & Limitation |
| :--- | :--- |
| **Symbolic Algebra** | Custom AST expressions support real-valued multivariable calculus (`x, y, z`, 21 math functions, symbolic partials). Implicit equations (`x^2 + y^2 + z^2 = 1`) and PDEs are mapped to explicit or harmonic analogues and disclosed as `IDEALIZED ANALOGUE`. |
| **Complex Eigenvalues** | 3×3 matrices with a complex-conjugate pair highlight the 1 real invariant rotation axis and disclose the rotational plane rather than plotting 6D complex phase space. |
| **Stereochemistry** | Kabsch `SO(3)` mirror RMSD verifies non-superimposability across atomic-mass-weighted element permutations (capped at 64 permutations for real-time speed on molecules up to 64 atoms). |
| **Offline Image OCR** | Without a configured vision-capable `ADAPTION_API_KEY`, uploaded homework photos fall back cleanly to filename/caption matching rather than local on-device OCR. |

## Stack & Partner Credits
Built clean-room for **Ryze Hacks 2026** with Next.js 15, React 19, TypeScript 5.7, Tailwind CSS v4, HeroUI v3, Heroicons, Vanilla Three.js (WebGL2), KaTeX, WebAudio API, Zod, Zustand, Vitest, and Playwright — integrated with **Adaption Labs**, **Anakin**, **Momen**, **Mobbin**, **Ryze**, and aligned with **Rise Research** (`riseglobaleducation.com`).

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) and [`SECURITY.md`](./SECURITY.md) for deep technical and DevSecOps documentation.
