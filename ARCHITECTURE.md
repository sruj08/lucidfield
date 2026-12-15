# LucidField Architecture

LucidField uses a **Neuro-Symbolic Scene IR** architecture: AI models never emit raw Three.js or JavaScript code. Instead, prompts, equations, and university course URLs compile into a typed Zod `ConceptSceneIR`, pass through a deterministic post-hoc invariant verifier, and execute inside five zero-allocation mathematical kernels rendered by Vanilla Three.js WebGL2.

## System Dataflow

```mermaid
flowchart LR
  U[Student Input: Equation / Photo / Course URL] --> API{Next.js App Router API}
  API -->|HTTPS Course URL| SSRF[SSRF Validator + Anakin /api/ingest]
  API -->|Equation / Prompt / Slide| COMP[Adaption Labs /api/compile]
  SSRF --> COMP
  COMP -->|Timeout / Offline <35ms| LOCAL[Deterministic Offline Matcher]
  COMP --> ZOD[Zod ConceptSceneIRSchema]
  LOCAL --> ZOD
  ZOD --> VER[Post-Hoc Invariant Verifier & Calibrated Uncertainty]
  VER -->|Tier 1 Exact / Tier 2 Idealized / Tier 3 Repair| K[5 Pure-TS Mathematical Kernels]
  K --> WEBGL[Vanilla Three.js WebGL2 Stage · 60 FPS]
  K --> KATEX[Living Color-Linked KaTeX Strip]
  K --> AUDIO[Stereo WebAudio Sonifier]
  K --> ARIA[Synchronized ARIA Scene Tree · 6 Locales]
  VER --> SHARE[Momen Guest GraphQL + Offline #ir= Permalink]
```

## Monorepo Boundaries

| Package | Responsibility | Runtime Dependencies |
| :--- | :--- | :--- |
| `packages/lucidfield-core` (`@lucidfield/core`) | Pure TypeScript math AST Pratt parser, symbolic differentiator, Zod `ConceptSceneIRSchema`, post-hoc invariant verifier, 5 mathematical kernels, 15 canonical STEM presets, SSRF validator, `#ir=` permalink codec, and 6-language ARIA narrator. | `zod` only (zero DOM/Node/WebGL coupling) |
| `apps/web` (`@lucidfield/web`) | Next.js 15 App Router shell (`DESIGN-gemini.md` tokens), HeroUI v3, Heroicons, Vanilla Three.js WebGL2 engine with Apple critically damped springs, KaTeX renderer, WebAudio stereo sonifier, 90s somatic breathing reset, Momen Guest GraphQL client, and Vercel Serverless Route Handlers (`/api/compile`, `/api/ingest`, `/api/coach`). | Next.js 15, React 19, Three.js, KaTeX, HeroUI v3, Zustand |

## 5 Composable Mathematical Kernels
1. **`SCALAR_SURFACE` (`surfaceKernel.ts`):** Pre-allocated `Float32Array` vertex/normal/color grids with exact symbolic partial derivatives (`df/dx`, `df/dy`), tangent disc, and gradient arrow.
2. **`VECTOR_FIELD` (`fieldKernel.ts`):** Batched 3D arrow lattice, 4th-order Runge-Kutta (`RK4`) streamlines (`< 0.1%` closed-loop radial drift), and interactive curl/divergence paddle probe.
3. **`LINEAR_TRANSFORM` (`eigenKernel.ts`):** 3×3 lattice morphing via critically damped springs, exact depressed-cubic real eigenpair solver (`||Av - λv|| < 1e-6`), deformed unit sphere ellipsoid, and same-frame eigenvector alignment lock.
4. **`WAVE_FOURIER` (`waveKernel.ts`):** Multi-harmonic 3D wave superposition with separated component ribbons and Parseval energy verification (`< 1e-4`).
5. **`STEREO_MOLECULE` (`stereoKernel.ts`):** 3D tetrahedral ball-and-stick stereocenters, translucent mirror plane, rotatable reflected enantiomer, and element-permutation-aware Kabsch `SO(3)` mirror RMSD chirality proof.

## Zero-Sev-1 Graceful Degradation
- **Offline / Missing Keys / Rate-Limited (`429`):** `/api/compile`, `/api/ingest`, and `/api/coach` enforce explicit `AbortSignal.timeout` (`5.5s–8s`) and fall back deterministically in `< 35ms` to verified local kernels/presets.
- **Cross-Browser Open-Web Parity:** Explicit WebGL2 (`WebGLRenderer`) verified identically on **Mozilla Firefox** and **Chromium**; background tabs pause `rAF` via `IntersectionObserver` and `visibilitychange`; `webglcontextlost` recovers cleanly.
- **Zero Per-Frame React Re-renders:** `OpticalStage` is memoized and mutates pre-allocated Three.js `Float32Array` buffers directly outside React reconciliation.
