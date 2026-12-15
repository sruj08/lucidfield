<div align="center">

<a href="https://lucidfield.duckdns.org">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./brand/previews/lucidfield-lockup-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./brand/previews/lucidfield-lockup-light.png" />
    <img alt="LucidField — Neuro-Symbolic 3D Scientific Concept Studio" src="./brand/previews/lucidfield-lockup-light.png" width="460" />
  </picture>
</a>

<h3><strong>Step inside any concept. Touch the math.</strong></h3>

<p>
  <strong>Turn any undergraduate STEM equation, whiteboard photo, or live university syllabus URL into a mathematically verified, touchable 60 FPS WebGL2 3D instrument in under 1.2 seconds.</strong><br/>
  Zero login wall · Zero <code>eval()</code> · Live residual auditing down to <code>10⁻¹⁵</code> · 100% offline-ready.
</p>

<p>
  <a href="https://lucidfield.duckdns.org"><img src="https://img.shields.io/badge/LAUNCH_LIVE_STUDIO-lucidfield.duckdns.org-0B57D0?style=for-the-badge&logo=vercel&logoColor=white" alt="Launch Live Production Studio" /></a>
  <a href="https://youtu.be/cTTFIbyWdzk"><img src="https://img.shields.io/badge/WATCH_2%3A47_DEMO_FILM-YouTube-0A0D13?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch 2:47 Launch and Live Product Film" /></a>
  <a href="https://github.com/sruj08/lucidfield/actions/workflows/ci.yml"><img src="https://github.com/sruj08/lucidfield/actions/workflows/ci.yml/badge.svg" alt="CI Build and Verification Status" /></a>
  <a href="https://lucidfield.duckdns.org/api/health"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Flucidfield.duckdns.org%2Fapi%2Fhealth&query=%24.verifierSelfCheck&label=Live%20Verifier&color=0F766E&style=flat-square" alt="Live Production Verifier Status" /></a>
  <a href="https://lucidfield.duckdns.org/api/health"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Flucidfield.duckdns.org%2Fapi%2Fhealth&query=%24.maxResidual&label=Live%20Residual&color=0B57D0&style=flat-square" alt="Live Production Verifier Residual" /></a>
  <a href="https://lucidfield.duckdns.org/llms.txt"><img src="https://img.shields.io/badge/AI_Spec-llms.txt-0A0D13?style=flat-square" alt="Machine-Readable llms.txt Specification" /></a>
</p>

<p>
  <a href="#why-existing-ai-tutors-fail-and-why-lucidfield-wins"><strong>Why LucidField</strong></a> ·
  <a href="#live-proof-input--conceptsceneir--verifier-audit"><strong>Live Math Proof</strong></a> ·
  <a href="#5-composable-webgl2-mathematical-kernels"><strong>5 Live 3D Kernels</strong></a> ·
  <a href="#physics-numerical--scientific-engine"><strong>Physics Engine</strong></a> ·
  <a href="#multisensory-accessibility--calm-wellbeing"><strong>Accessibility &amp; Calm</strong></a> ·
  <a href="#capability-to-proof-traceability-matrix"><strong>Proof Matrix</strong></a> ·
  <a href="#system-architecture"><strong>Architecture</strong></a> ·
  <a href="#1-command-local-reproduce-100-offline"><strong>1-Command Run</strong></a> ·
  <a href="./CONTRIBUTING.md"><strong>Contributing</strong></a>
</p>

<br/>

<a href="https://lucidfield.duckdns.org">
  <img src="./docs/screenshots/01-hero-eigen-morph.png" alt="LucidField live studio rendering Eigen-Morph 3D Lattice at 60 FPS with Living KaTeX equation, draggable probe vector, Socratic coach, and VERIFIED EXACT mathematical proof badge" width="100%" />
</a>
<br/>
<sub><strong>Live Production Capture (<code>https://lucidfield.duckdns.org</code> · Mirror: <code>https://lucidfield.vercel.app</code>):</strong> 3D Eigen-Morph Lattice running at 60 FPS in WebGL2 with bi-directional Living KaTeX, draggable eigenvector probe, critically damped springs, and deterministic post-hoc verification.</sub>

</div>

---

## Why Existing AI Tutors Fail (And Why LucidField Wins)

Across **110,000 R1 university student records** (*Hatfield et al., PNAS Nexus 2022*), a single grade below C in an introductory STEM weed-out course slashes STEM graduation odds from **48% → 33%** (and **35% → 21%** for underrepresented women). Meanwhile, **67% of STEM students** admit memorizing flat chalkboard symbols without ever grasping the underlying 3D geometry (*Seymour & Hunter 2020*).

Everyone else in AI education tried the obvious shortcut: ask an LLM to write raw Three.js/JavaScript code and run it in the browser. Peer-reviewed benchmarks prove raw LLM 3D code generation fails **72.2%–80.1% of the time** (*WorldCoder-Bench, arXiv:2606.01869*) — spitting out `NaN` meshes, silently wrong physics, XSS injection vulnerabilities, and frozen browser tabs.

**We didn't build another chatbot wrapper. We built a Neuro-Symbolic 3D Scientific Compiler.**

Instead of letting an LLM touch executable JavaScript, LucidField compiles any equation, lecture slide photo, or live **MIT OCW / OpenStax / LibreTexts** syllabus URL into a strict, `jitless` Zod **`ConceptSceneIR`**, proves every mathematical invariant deterministically post-hoc before a single pixel renders, and executes inside **5 zero-allocation WebGL2 PBR kernels** at 60 FPS across Chromium and Firefox.

### Architectural Comparison

| Dimension | **LucidField** | Raw LLM 3D Codegen | Static 3D Videos (YouTube / 3B1B) | Legacy CAS (GeoGebra / Mathematica) |
| :--- | :--- | :--- | :--- | :--- |
| **Mathematical Accuracy** | **Post-Hoc Proven** (`< 1e-5` to `1e-15` residual + 3-tier uncertainty badge) | Fails **72.2%–80.1%** (*WorldCoder-Bench*); silent physics errors | Accurate for one frozen example only | Accurate, but steep syntax barrier |
| **Execution Safety** | **Zero `eval()`** · Hand-written Pratt AST · 1,000-case XSS fuzzing · 21 SSRF guards | Arbitrary JS execution / XSS / `NaN` browser crashes | Safe, non-interactive | Heavy desktop install or paid cloud |
| **Time to Touchable 3D** | **`< 1.2s` cloud / `< 35ms` offline** · Zero login wall · 1-click MIT/OpenStax URLs | 15–45s + broken retry loops | Fixed video; cannot test *your* equation | Manual scripting & setup |
| **Equation ↔ 3D Link** | **Living KaTeX** — hover/click any symbol (`λ₁`, `∇f`, `∇×B`) to highlight its 3D mesh live | None | Static overlays | Disconnected algebra pane |
| **Accessibility & Inclusion** | **0 WCAG 2.1 AA violations** · Stereo WebAudio sonification · 6-language ARIA tree (incl. RTL Arabic) · Atkinson Hyperlegible · Okabe-Ito colorblind ink | Inaccessible `<canvas>` black box | Visual-only | Minimal screen-reader 3D narration |
| **Cognitive Wellbeing** | **Calm non-punitive pacing** (`Rough / Low / Okay / Good`) + **90s 4-4-6 breathing reset** · Zero streaks | Wall-of-text cognitive overload | Passive watching | Cold utilitarian tool |
| **Offline & Sharing** | **100% Offline-Ready** · Lossless `#ir=` Base64URL permalinks + Momen Community Labs | Requires API keys & internet | Requires streaming | Proprietary files or account walls |

---

## Live Proof: Input → `ConceptSceneIR` → Verifier Audit

Here is what actually happens under the hood when a student pastes an equation or clicks **MIT 18.06 Eigenvalues** — zero generated JavaScript, pure deterministic math from prompt to pixel:

1. **Input:** `"Eigen-Morph 3D Lattice"` or `z = a * x^2 - 0.55 * y^2` or `https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/`
2. **Typed Neuro-Symbolic IR (`packages/lucidfield-core/src/schema.ts` & `presets.ts`):**

```json
{
  "id": "eigen-morph-3d",
  "kind": "LINEAR_TRANSFORM",
  "courseTag": "Linear Algebra",
  "latexEquation": "A \\htmlClass{sym-v}{\\vec{v}} = \\htmlClass{sym-lambda}{\\lambda_1} \\htmlClass{sym-v}{\\vec{v}}, \\quad \\det(A) = \\lambda_1 \\lambda_2 \\lambda_3",
  "matrix3x3": [[1.9, 0.35, 0], [0.35, 1.1, 0], [0, 0, 0.75]],
  "socraticSnagStep": {
    "oneNextActionPrompt": "Drag the teal vector tip until it aligns cleanly with the cobalt transformed image. Notice the amber invariant axis glow."
  }
}
```

3. **Live Deterministic Post-Hoc Audit (`GET https://lucidfield.duckdns.org/api/health`):**

```json
{
  "status": "ok",
  "service": "lucidfield-web",
  "coreVersion": "0.1.0",
  "verifierSelfCheck": "VERIFIED_EXACT",
  "maxResidual": 4.1082002493372e-15,
  "presetCount": 15
}
```

> **Try it in 5 seconds:** Open [`https://lucidfield.duckdns.org`](https://lucidfield.duckdns.org), drag the teal 3D probe (or press Arrow/WASD keys), toggle **Sonify** to hear the `1 : 5/4 : 3/2` harmonic chord lock on invariant alignment, and click **Share lab** to mint an offline `#ir=` permalink that reproduces your exact scene in an incognito window with zero backend.

---

## 5 Composable WebGL2 Mathematical Kernels

Every screenshot below is a **live `1440×900` production capture** directly from [`https://lucidfield.duckdns.org`](https://lucidfield.duckdns.org).

- **`LINEAR_TRANSFORM` (`eigenKernel.ts` — Hero above):** `3×3` lattice morphing via critically damped springs (`apps/web/lib/springs.ts`), deformed unit-sphere ellipsoid, exact depressed-cubic real eigen-rails (`||Av - λv|| < 1e-6`), and `>= 99.8%` eigenvector lock feedback.
- **`SCALAR_SURFACE` (`surfaceKernel.ts`):** Pre-allocated `Float32Array` topographic surface grid with exact symbolic partial derivatives (`∂f/∂x`, `∂f/∂y`), etched polar tangent disc, crimson gradient arrow (`∇f`), and `< 1e-5` central-difference residual verification.
- **`VECTOR_FIELD` (`fieldKernel.ts`):** Batched 3D `InstancedMesh` arrow lattice, volumetric `TubeGeometry` **4th-order Runge-Kutta (`RK4`)** streamlines (`< 0.1%` closed-loop radial drift), and live divergence/curl (`∇·F`, `∇×F`) paddle probe.
- **`WAVE_FOURIER` (`waveKernel.ts`):** Real-time multi-harmonic 3D wave superposition with separated overtone ribbons, 56 `InstancedMesh` comb oscillator pins, and **Parseval spectral energy** audit (`< 1e-4`).
- **`STEREO_MOLECULE` (`stereoKernel.ts`):** Tetrahedral 3D stereocenters with machined single/double/triple bond rods, framed optical mirror slab, independently rotatable reflection, and element-permutation-aware **Kabsch `SO(3)` mirror RMSD** chirality proof (`0.4–3.5 Å` bond audit).

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/02-calc3-saddle-surface.png" alt="Calculus III Hyperbolic Saddle scalar surface kernel with tangent disc and crimson gradient vector" width="100%" />
      <br/>
      <strong><code>SCALAR_SURFACE</code> · Calculus III Hyperbolic Saddle</strong><br/>
      <sub>Exact symbolic gradient <code>∇f = (2ax, -2y)</code> · residual <code>&lt; 1e-5</code></sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/03-maxwell-curl-vector-field.png" alt="Electromagnetism Maxwell Magnetic Curl Vortex vector field kernel with RK4 streamlines and curl probe" width="100%" />
      <br/>
      <strong><code>VECTOR_FIELD</code> · Maxwell Magnetic Curl Vortex</strong><br/>
      <sub>4th-order RK4 streamlines (<code>&lt; 0.1%</code> drift) · live <code>∇×B</code> paddle probe</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/04-fourier-harmonic-synthesis.png" alt="Waves and Signals Fourier Harmonic Synthesis kernel showing odd sine harmonics stacking into a square wave" width="100%" />
      <br/>
      <strong><code>WAVE_FOURIER</code> · Fourier Harmonic Synthesis</strong><br/>
      <sub>Multi-mode overtone ribbons · Parseval energy residual <code>&lt; 1e-4</code></sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/05-orgo-chirality-stereo.png" alt="Organic Chemistry R/S Enantiomer Chirality kernel showing tetrahedral CHBrClF across a mirror plane" width="100%" />
      <br/>
      <strong><code>STEREO_MOLECULE</code> · R/S Enantiomer Chirality</strong><br/>
      <sub>Kabsch <code>SO(3)</code> mirror RMSD chirality proof · <code>0.4–3.5 Å</code> bond audit</sub>
    </td>
  </tr>
</table>

---

## Launch Film & Interactive Demo

<div align="center">
  <a href="https://youtu.be/cTTFIbyWdzk">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./docs/thumbnails/lucidfield-thumb-dark.png" />
      <source media="(prefers-color-scheme: light)" srcset="./docs/thumbnails/lucidfield-thumb-light.png" />
      <img src="./docs/thumbnails/lucidfield-thumb-light.png" alt="LucidField — Step inside. Touch the math. Watch the 2:47 launch film on YouTube" width="82%" />
    </picture>
  </a>
  <br/>
  <sub><strong><a href="https://youtu.be/cTTFIbyWdzk">Watch the 2:47 1080p Launch &amp; Live Product Film on YouTube</a>:</strong> Built in Remotion 4 using real Chromium &amp; Mozilla Firefox WebGL2 captures, Gemini TTS narration, Whisper word-sync, and <code>-14.0 LUFS</code> EBU R128 mastering. See <a href="./video/README.md"><code>video/README.md</code></a> · <a href="./video/captions/lucidfield-launch.srt"><code>.srt</code></a> · <a href="./video/captions/lucidfield-launch.vtt"><code>.vtt</code></a>.</sub>
</div>

---

## Post-Hoc Mathematical Verifier & Epistemic Calibration

Most AI tutors hallucinate with 100% confidence. LucidField **audits every compiled scene deterministically before rendering** and exposes the exact numerical residual in the one-click **Verifier Audit** panel (shown below on the **High-Contrast Dark 3D Stage**).

<div align="center">
  <img src="./docs/screenshots/06-high-contrast-verifier-audit.png" alt="LucidField High-Contrast Dark Stage with expanded Post-Hoc Verifier Audit showing VERIFIED EXACT badge, eigenpair residual, and spectral identity checks" width="100%" />
  <br/>
  <sub><strong>High-Contrast Dark Stage + Expanded Verifier Audit:</strong> Live deterministic proof showing <code>VERIFIED EXACT</code>, temperature-calibrated confidence, exact <code>||Av - λv||</code> eigenpair residual, trace/determinant spectral identity, and disclosed modeling assumptions.</sub>
</div>

Instead of trusting raw LLM priors, `packages/lucidfield-core/src/verifier.ts` computes empirical calibrated confidence (`0.72 * invariantPassRatio + 0.28 * shrunkLlmPrior - residualPenalty`) and assigns one of three transparent epistemic tiers:

| Tier Badge | Trigger Condition | Guaranteed Behavior |
| :--- | :--- | :--- |
| **`VERIFIED EXACT`** | Every numerical & symbolic invariant passes within strict tolerance (`< 1e-5` / `< 1e-6` / `< 1e-4`) and prior `>= 0.72` | Calibrated `90%–99%` confidence with inspectable residual breakdown |
| **`IDEALIZED ANALOGUE`** | Isolated poles, viscous damping, non-orthogonal frequencies, singular matrix (`det = 0`), or low compiler prior (`< 0.72`) | Calibrated `55%–89%` confidence with plain-English modeling disclosures |
| **`SAFE PRESET REPAIR`** | Schema violation, `NaN` domain collapse, unphysical bond length, or failed eigenpair/chirality invariant | Deterministically auto-repaired to a verified baseline of the same `SceneKind` with full failure disclosure |

---

## Physics, Numerical & Scientific Engine

LucidField runs as a **deterministic numerical and physical simulation pipeline** rather than heuristic LLM graphics generation — see the full mathematical specification in [`PHYSICS_ENGINE.md`](./PHYSICS_ENGINE.md).

| Subsystem | Numerical / Physical Method | Implementation & Verified Guarantee |
| :--- | :--- | :--- |
| **Symbolic Calculus & AST** | Zero-`eval` recursive-descent Pratt compiler (`<= 512` chars, depth `<= 32`, `<= 256` nodes, 21 whitelisted pure math functions) with exact sum/product/quotient/chain-rule symbolic differentiation (`∂f/∂x, ∂f/∂y, ∂f/∂z`) | `packages/lucidfield-core/src/astParser.ts` · Gradient residuals `< 1e-5` vs. central finite differences |
| **Electromagnetism & RK4** | **4th-order Runge–Kutta (`RK4`)** streamline integrator (`dp/dt = F(p)`, `dt = 0.05`, 126 steps, singularity soft-cap `<= 25`) + symbolic divergence (`∇·F`) & curl (`∇×F`) probe | `packages/lucidfield-core/src/kernels/fieldKernel.ts` · Closed-loop radial drift `< 0.1%` |
| **Spectral Linear Algebra** | Exact `3×3` characteristic cubic (`λ³ − tr(A)λ² + c₁λ − det(A) = 0`) solved via Cardano / *casus irreducibilis* trigonometry + 8-step Newton root polishing (`1e-14`) + nullspace row cross-products | `packages/lucidfield-core/src/mathUtils.ts`, `eigenKernel.ts` · `||Av − λv|| < 1e-6`, lock at `cos >= 0.998` |
| **Fourier Wave Mechanics** | Multi-harmonic damped superposition `u(x,t) = e^(−γt) Σ Aₙ sin(kₙx − ωₙt + φₙ)` audited against **Parseval spectral energy** `E ≈ ½ Σ Aₙ²` | `packages/lucidfield-core/src/kernels/waveKernel.ts` · Energy residual `< 1e-4` |
| **Stereochemistry & `SO(3)`** | Mass-weighted **Kabsch `SO(3)`** proper-rotation alignment via 40-sweep **Jacobi symmetric eigensolver** (`1e-12`) across element-preserving permutations (up to 64) | `packages/lucidfield-core/src/kernels/stereoKernel.ts` · Chiral RMSD `> 0.05 Å`, bonds `0.4–3.5 Å` |
| **Spring Physics & WebGL2 PBR** | **Apple WWDC 2018** critically damped ODE (`ω = 2π/T`, `ζ = 1.0`, `T = 0.35s`, 2 substeps/frame), `PMREM` softbox studio lighting + cached `96×96` micro-normal maps | `apps/web/lib/springs.ts`, `threeEngine.ts`, `studioMaterials.ts` · Zero per-frame heap churn |
| **Psychoacoustic Sonification** | Click-free `setTargetAtTime` pitch (`220–580 Hz`) & stereo pan (`-0.85..+0.85`) blossoming into a **`1 : 5/4 : 3/2` just-intonation triad** on invariant lock | `apps/web/lib/sonification.ts` · Same-frame visual + audio lock |

---

## Multisensory Accessibility & Calm Wellbeing

Accessibility is engineered directly into the WebGL2 physics loop and audited continuously via **`@axe-core/playwright` (`0` WCAG 2.1 AA violations across Chromium and Mozilla Firefox)**.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/07-multisensory-accessibility.png" alt="LucidField Multisensory and Accessibility Drawer showing stereo harmonic sonification, Atkinson Hyperlegible spacing, 6-language narration, keyboard probe controls, and synchronized ARIA 3D scene tree" width="100%" />
      <br/>
      <strong>Multisensory &amp; Accessibility Drawer</strong><br/>
      <sub>Stereo WebAudio sonification · Atkinson Hyperlegible · 6 locales (incl. RTL العربية) · Keyboard probe pad · Live ARIA <code>role="tree"</code></sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/08-somatic-breathing-reset.png" alt="LucidField in-stage 90-second somatic breathing reset overlay with calm 4-4-6 pacing" width="100%" />
      <br/>
      <strong>90-Second Somatic Breathing Reset</strong><br/>
      <sub>Evidence-backed 4s inhale / 4s hold / 6s exhale micro-break (<em>Frontiers in Psychology, Aug 2025</em>) · <code>prefers-reduced-motion</code> compliant</sub>
    </td>
  </tr>
</table>

- **Continuous Stereo WebAudio Harmonic Sonification (`apps/web/lib/sonification.ts`):** Maps live probe geometry to smooth pitch (`220–580 Hz`) and stereo panning (`-0.85..+0.85`) via click-free `setTargetAtTime` exponential ramps — blossoming into a pure **`1 : 5/4 : 3/2` just-intonation triad** on the exact frame a geometric invariant locks.
- **6-Language Intuition Narration (`packages/lucidfield-core/src/ariaNarrator.ts`):** Synchronized screen-reader live regions and localized geometric descriptions in **English (`en`)**, **हिन्दी (`hi`)**, **العربية (`ar`, full `dir="rtl"`)**, **Español (`es`)**, **中文 (`zh`)**, and **Français (`fr`)**.
- **Okabe-Ito Colorblind-Safe Scientific Ink & Calm Pacing:** Every 3D mesh and Living KaTeX highlight uses verified deuteranopia/protanopia-safe ink (`#0B57D0`, `#0F766E`, `#D97706`, `#E11D48`, `#7C3AED`). Arrival mood (`Rough | Low | Okay | Good`) gently adjusts Socratic coaching tone with **zero streaks, zero timers, and zero punitive red-X grading**.

---

## Capability-to-Proof Traceability Matrix

Every architectural pillar maps directly to source files and an automated verification gate:

| Engineering Pillar | Concrete Mechanism | Primary Source Files | Automated Proof Gate |
| :--- | :--- | :--- | :--- |
| **Zero-`eval` Math AST** | Hand-written Pratt parser (`<= 512` chars, depth `<= 32`, `<= 256` nodes, 21 whitelisted pure math fns) + symbolic differentiator | `packages/lucidfield-core/src/astParser.ts` | `pnpm test` (`68` AST tests incl. 1,000-expression XSS/NaN fuzz suite) |
| **Post-Hoc Invariant Verifier** | Gradient/div/curl `< 1e-5`, eigenpair `< 1e-6`, Parseval `< 1e-4`, Kabsch `SO(3)` mirror RMSD, calibrated epistemic tiers | `packages/lucidfield-core/src/verifier.ts` | `pnpm test` (`22` verifier tests) + live `GET /api/health` (`4.11e-15`) |
| **5 WebGL2 PBR Kernels & 15 Labs** | Zero-allocation `Float32Array` & `InstancedMesh` stages, RK4 `< 0.1%` radial drift, critically damped springs, 0 React re-renders/frame | `packages/lucidfield-core/src/kernels/*`, `presets.ts`, `apps/web/components/viewport/*` | `pnpm test` (`26` kernel/preset tests) + `pnpm test:e2e` |
| **SSRF-Hardened Syllabus Ingest** | 21-vector SSRF blocker (`https:` only; blocks localhost, RFC1918, `169.254.169.254`, IPv6, hex/int IPs) + Anakin live scrape | `packages/lucidfield-core/src/ingest.ts`, `apps/web/app/api/ingest/route.ts` | `pnpm test` (`21` SSRF & ingest tests) |
| **Cross-Browser WCAG 2.1 AA** | Synchronized ARIA `role="tree"`, 6-language narration, stereo WebAudio sonifier, Atkinson Hyperlegible, `prefers-reduced-motion` | `apps/web/components/accessibility/AccessibilityDrawer.tsx`, `sonification.ts`, `ariaNarrator.ts` | `pnpm test:e2e` (`30/30` Chromium + Firefox tests, **`0` Axe violations**) |
| **Offline-First & Zero-Leak Security** | `< 35ms` deterministic fallback, lossless `#ir=` Base64URL permalinks, strict CSP/HSTS/COOP, per-IP rate limiting, static bundle secret scan | `permalink.ts`, `apps/web/next.config.ts`, `serverRateLimit.ts`, `verify-production-hygiene.mjs` | `pnpm audit --prod` (`0` vulns) + hygiene bundle scan (`0` leaks) |

---

## System Architecture

LucidField is a two-package `pnpm` monorepo isolating pure deterministic mathematics (`@lucidfield/core`, `zod` as its sole runtime dependency, zero DOM/Node/WebGL coupling) from the Next.js 15 / Vanilla Three.js WebGL2 studio (`@lucidfield/web`). See [`ARCHITECTURE.md`](./ARCHITECTURE.md) and [`SECURITY.md`](./SECURITY.md) for deep technical specifications.

```mermaid
flowchart LR
  U["Student Input<br/>Equation · Slide Photo · MIT/OpenStax URL"] --> API{"Next.js 15 App Router<br/>Rate-Limited API"}
  API -->|"HTTPS Course URL"| SSRF["SSRF Guard (21 Vectors)<br/>+ Anakin /api/ingest"]
  API -->|"Prompt / Equation / Photo"| COMP["Adaption Labs qwen3.5-397b<br/>/api/compile (6.5s timeout)"]
  SSRF --> COMP
  COMP -->|"Offline / 429 / Timeout (<35ms)"| LOCAL["Deterministic Offline Matcher<br/>& Direct Equation Compiler"]
  COMP --> ZOD["Zod jitless ConceptSceneIRSchema<br/>+ Zero-eval Pratt Math AST"]
  LOCAL --> ZOD
  ZOD --> VER["Post-Hoc Invariant Verifier<br/>& Calibrated Uncertainty Engine"]
  VER -->|"VERIFIED EXACT / IDEALIZED / SAFE REPAIR"| K["5 Zero-Allocation TS Math Kernels<br/>Surface · Field · Eigen · Wave · Stereo"]
  K --> WEBGL["Vanilla Three.js WebGL2 Stage<br/>60 FPS · 0 React Re-renders/Frame"]
  K --> KATEX["Bi-Directional Living KaTeX<br/>Sanitized \\htmlClass Bindings"]
  K --> AUDIO["Stereo WebAudio Sonifier<br/>Zero-Pop Ramps + 1:5/4:3/2 Triad"]
  K --> ARIA["Synchronized ARIA Tree<br/>6 Locales (EN·HI·AR·ES·ZH·FR)"]
  VER --> SHARE["Lossless Offline #ir= Permalink<br/>+ Momen Guest GraphQL Gallery"]
```

### API Contracts & Zero-Sev-1 Degradation

| Endpoint | Purpose | Protection & Reliability Contract |
| :--- | :--- | :--- |
| `POST /api/compile` | Compiles STEM prompt, equation, or whiteboard photo (`<= 2.5 MB`) via Adaption Labs into verified `ConceptSceneIR` | `60 req/min` per-IP · `6.5s` `AbortSignal.timeout` · `< 35ms` deterministic offline fallback |
| `POST /api/ingest` | Scrapes & compiles public HTTPS university syllabus URLs (MIT OCW, OpenStax, LibreTexts) via Anakin | `45 req/min` per-IP · 21-vector SSRF blocker · `8s` timeout · cached course fallback |
| `POST /api/coach` | Generates calm, mood-aware Socratic next manipulation step | `60 req/min` per-IP · Clamped strictly to `<= 55` words (zero streaks/fluff) · `5.5s` timeout |
| `GET /api/health` | Production & deployment rollback self-check | Runs live `verifySceneIR()` (`< 1e-6` required) → `200 OK` or `503 Degraded` |

### All 15 Canonical Undergraduate STEM Labs (`Cmd/Ctrl + K`)

| # | Preset ID | Course | Kernel | Verified Mathematical Focus |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `eigen-morph-3d` | Linear Algebra | `LINEAR_TRANSFORM` | Real symmetric `3×3` eigenbasis (`\|\|Av - λv\|\| < 1e-6`, `det = λ₁λ₂λ₃`) |
| 2 | `calc3-saddle` | Calculus III | `SCALAR_SURFACE` | Hyperbolic paraboloid `a·x² - 0.55·y²`, critical-point gradient reversal (`< 1e-5`) |
| 3 | `maxwell-curl` | Electromagnetism | `VECTOR_FIELD` | `B = (-ωy, ωx, 0)`, constant axial curl `∇×B = (0,0,2ω)`, RK4 `< 0.1%` drift |
| 4 | `fourier-square` | Waves & Signals | `WAVE_FOURIER` | 6 odd sine harmonics (`n = 1..11`), Gibbs overshoot, Parseval `< 1e-4` |
| 5 | `orgo-chiral-rs` | Organic Chemistry | `STEREO_MOLECULE` | Tetrahedral `CHBrClF` `(R)` vs `(S)`, Kabsch `SO(3)` mirror RMSD `> 0.05 Å` |
| 6 | `calc3-gaussian-peak` | Calculus III | `SCALAR_SURFACE` | Gaussian bell `a·exp(-(x²+y²))`, orthogonal level curves & inflection ring `r = 1/√2` |
| 7 | `calc3-ripple-interference` | Calculus III | `SCALAR_SURFACE` | Radial standing ripple `a·sin(2·sqrt(x²+y²+0.1))`, regularized origin |
| 8 | `linalg-shear-3d` | Linear Algebra | `LINEAR_TRANSFORM` | Volume-preserving 3D Jordan-block shear (`det(A) = 1`, fixed invariant plane) |
| 9 | `linalg-rotation-axis` | Linear Algebra | `LINEAR_TRANSFORM` | `SO(3)` z-axis rotation (`λ₁,₂ = e^{±iθ}`) + 1 real invariant axis |
| 10 | `em-dipole-sink` | Electromagnetism | `VECTOR_FIELD` | Gauss Law radial source/sink `E = k(x,y,z)`, `∇·E = 3k`, irrotational `∇×E = 0` |
| 11 | `em-helical-lorentz` | Electromagnetism | `VECTOR_FIELD` | Helical Lorentz cyclotron flow `v = (-ωy, ωx, 0.45)`, incompressible 3D helices |
| 12 | `waves-beat-packet` | Waves & Signals | `WAVE_FOURIER` | Two-mode acoustic beats (`n = 4, 5`) showing carrier vs. group envelope |
| 13 | `waves-standing-harmonics` | Waves & Signals | `WAVE_FOURIER` | Plucked-string overtones (`n = 1..4`) with live Parseval spectral energy |
| 14 | `orgo-l-alanine` | Organic Chemistry | `STEREO_MOLECULE` | L-Alanine `(S)` α-carbon (`-NH₂ > -COOH > -CH₃ > -H`) vs. D-Alanine mirror |
| 15 | `orgo-achiral-dcm` | Organic Chemistry | `STEREO_MOLECULE` | Achiral `CH₂Cl₂` internal `C₂v` symmetry plane verified at `0.0000 Å` RMSD |

<details>
<summary><strong>Preview: 15-Lab Explorer Modal &amp; Mathematical Brand Construction Grid</strong></summary>

<br/>
<div align="center">
  <img src="./docs/screenshots/09-explore-15-labs.png" alt="LucidField Explore All 15 Canonical STEM Labs modal" width="90%" />
  <br/><br/>
  <img src="./brand/previews/lucidfield-construction-grid.png" alt="LucidField 512x512 mathematical brand grid aligned on the 45-degree eigenvector axis x + y = 512" width="85%" />
  <br/>
  <sub>Full design tokens &amp; architectural mark specification in <a href="./brand/BRAND_SYSTEM.md"><code>brand/BRAND_SYSTEM.md</code></a>.</sub>
</div>

</details>

---

## 1-Command Local Reproduce (100% Offline)

**Prerequisites:** Node.js `>= 22` and `pnpm` (`11.x`). Zero API keys required.

```bash
git clone https://github.com/sruj08/lucidfield.git && cd lucidfield && pnpm install --frozen-lockfile && pnpm test && pnpm typecheck && pnpm build
```

Start the local studio at `http://localhost:3000`:

```bash
pnpm dev
```

Run the full cross-browser Playwright E2E + `@axe-core/playwright` WCAG 2.1 AA suite on Chromium and Mozilla Firefox (`30/30` tests):

```bash
pnpm --filter @lucidfield/web exec playwright install chromium firefox
pnpm test:e2e
```

<details>
<summary><strong>Optional Cloud Environment Variables &amp; Monorepo Directory Map</strong></summary>

### Optional Environment Variables
Copy `.env.example` to `apps/web/.env.local` to enable live cloud compilation, syllabus scraping, and community gallery sync. Every feature falls back cleanly to `< 35ms` deterministic local execution when omitted.

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `ADAPTION_API_KEY` | Server-only | Adaption Labs OpenAI-compatible gateway (`qwen3.5-397b`) for `/api/compile` &amp; `/api/coach` |
| `ANAKIN_API_KEY` | Server-only | Anakin live university syllabus scraper for `/api/ingest` |
| `NEXT_PUBLIC_MOMEN_PROJECT_ID` | Public client | Momen Guest GraphQL project ID for Community 3D Labs |

### Repository Map

```text
lucidfield/
├── packages/lucidfield-core/   # Pure TS math engine (sole runtime dep: zod)
│   ├── src/                    # astParser · schema · verifier · compiler · ingest · presets · permalink · ariaNarrator · kernels/
│   └── test/                   # 8 Vitest suites (149 tests incl. 1,000-expression XSS/NaN fuzzing)
├── apps/web/                   # Next.js 15 App Router + React 19 + Vanilla Three.js WebGL2 Studio
│   ├── app/api/                # /api/compile · /api/ingest · /api/coach · /api/health
│   ├── components/             # StudioShell · OpticalStage · LivingKatexStrip · AccessibilityDrawer · BreathingResetOverlay
│   ├── lib/                    # studioStore · sonification · springs · momenClient · serverRateLimit
│   └── e2e/                    # 15 Playwright specs x 2 browsers (Chromium + Firefox = 30 tests)
├── brand/                      # Architectural Brand System (BRAND_SYSTEM.md), SVGs & retina previews
├── docs/
│   ├── screenshots/            # 9 verified 1440x900 live production screenshots
│   └── thumbnails/             # Light/dark launch film & OpenGraph thumbnails (1920x1080)
├── video/                      # Remotion 4 1080p launch film, Whisper timings & SRT/VTT captions
├── ARCHITECTURE.md             # Deep architectural blueprint & dataflow
├── CONTRIBUTING.md             # Contributor workflow, monorepo invariants & kernel addition guide
├── PHYSICS_ENGINE.md           # Full numerical solvers, equations, PBR & spring physics reference
└── SECURITY.md                 # Zero-eval, KaTeX, SSRF, CSP & minor-safe privacy policy
```

</details>

---

## Contributing

Contributions are welcome — whether adding a canonical STEM preset, extending a numerical kernel, or improving screen-reader localization. Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) before opening a pull request; all PRs must pass `pnpm typecheck`, `pnpm test`, `pnpm build`, and `verify-production-hygiene.mjs` with zero client-side secret leaks.

---

## Honest Scope & Known Limitations

| Area | Current Scope & Transparent Boundary |
| :--- | :--- |
| **Symbolic Algebra** | Custom Pratt AST supports real-valued multivariable calculus (`x, y, z`, 21 pure math functions, exact symbolic partials). Implicit equations (`x² + y² + z² = 1`) and PDEs map to explicit or harmonic analogues and disclose `IDEALIZED ANALOGUE`. |
| **Complex Eigenvalues** | `3×3` matrices with a complex-conjugate pair highlight the 1 real invariant rotation axis and disclose the rotational plane rather than plotting 6D complex phase space. |
| **Stereochemistry** | Kabsch `SO(3)` mirror RMSD verifies non-superimposability across atomic-mass-weighted element permutations (capped at 64 permutations for real-time speed on molecules up to 64 atoms). |
| **Offline Image OCR** | Without a configured vision-capable `ADAPTION_API_KEY`, uploaded homework photos fall back cleanly to filename/caption concept matching rather than on-device neural OCR. |

---

## Stack, Integrations & Team

- **Core Stack:** Next.js 15 · React 19 · TypeScript 5.7 · Tailwind CSS v4 · HeroUI v3 · Heroicons · Vanilla Three.js (WebGL2) · KaTeX · WebAudio API · Zod · Zustand · Vitest · Playwright (`@axe-core/playwright`).
- **Live Cloud Integrations (All Optional, Graceful `< 35ms` Local Fallback):** **Adaption Labs** (`POST /api/compile` &amp; `POST /api/coach`) · **Anakin** (`POST /api/ingest` university syllabus scraping) · **Momen** (Guest GraphQL Community 3D Labs gallery).
- **Discovery & Docs:** [`https://lucidfield.duckdns.org`](https://lucidfield.duckdns.org) · [`https://youtu.be/cTTFIbyWdzk`](https://youtu.be/cTTFIbyWdzk) · [`https://lucidfield.vercel.app`](https://lucidfield.vercel.app) · [`https://sruj08.github.io/lucidfield/`](https://sruj08.github.io/lucidfield/) · [`/llms.txt`](https://lucidfield.duckdns.org/llms.txt) · [`/llms-full.txt`](https://lucidfield.duckdns.org/llms-full.txt) · [`ARCHITECTURE.md`](./ARCHITECTURE.md) · [`PHYSICS_ENGINE.md`](./PHYSICS_ENGINE.md) · [`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`SECURITY.md`](./SECURITY.md) · [`video/README.md`](./video/README.md)
- **Built for Ryze Hacks 2026** by [@sruj08](https://github.com/sruj08) · [@harshadd-ops](https://github.com/harshadd-ops) · [@mridulbansal4](https://github.com/mridulbansal4)
