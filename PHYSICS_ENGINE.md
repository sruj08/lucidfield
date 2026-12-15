# Physics, Numerical & Scientific Engine Reference

LucidField is built as a **deterministic scientific instrument** rather than a heuristic graphics demo. Every equation, vector field, matrix transformation, Fourier wave, and chiral molecule is compiled into a typed `ConceptSceneIR`, audited numerically post-hoc, and rendered via zero-allocation `Float32Array` WebGL2 buffers driven by critically damped physical springs.

---

## 1. Safe Symbolic Math Engine (`packages/lucidfield-core/src/astParser.ts`)

Instead of calling `eval()` or `new Function()`, LucidField parses mathematical expressions with a hand-written **recursive-descent Pratt compiler**:

- **Parser Bounds:** `<= 512` characters, maximum AST depth `32`, maximum `256` AST nodes, explicit prototype/global identifier denylist, and `21` whitelisted pure functions (`sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`, `sinh`, `cosh`, `tanh`, `exp`, `ln`, `log`, `sqrt`, `abs`, `sign`, `floor`, `ceil`, `min`, `max`, `clamp`) plus constants `pi`, `e`, and `tau`.
- **Exact Symbolic Partial Differentiation (`differentiateAst`):** Applies exact symbolic sum, product, quotient, power, and chain rules (`∂f/∂x`, `∂f/∂y`, `∂f/∂z`) directly over the AST—powering analytic tangent planes, surface normals, divergence, and curl without finite-difference jitter on smooth expressions.

---

## 2. Five Composable Mathematical & Physics Kernels

### 2.1 `SCALAR_SURFACE` — Multivariable Calculus & Differential Geometry
*Source: `packages/lucidfield-core/src/kernels/surfaceKernel.ts` · `apps/web/components/viewport/surfaceStage.ts`*

- **Discrete Mesh & Right-Handed Mapping:** Pre-allocates `(n + 1)²` vertices and `6n²` triangle indices once (`Float32Array` / `Uint32Array`), mapping mathematical `(x, y, z = f(x, y))` into right-handed Three.js Y-up coordinates `(x, z, -y)` with smooth height clamping (`±3.2`) and Okabe-Ito cobalt → teal → amber elevation ramps.
- **Exact Surface Normal & Gradient Vector:** At any dragged probe `(x₀, y₀)`:
  \[
  \nabla f(x_0, y_0) = \left(\frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}\right), \qquad \hat{n} = \frac{\left(-\partial_x f,\ 1,\ \partial_y f\right)}{\sqrt{(\partial_x f)^2 + (\partial_y f)^2 + 1}}
  \]
- **Post-Hoc Verification:** Compares symbolic partials against central finite differences \(\frac{f(x+h) - f(x-h)}{2h}\) (\(h = 10^{-4}\)), requiring residual `< 1e-5` across sampled interior points.

### 2.2 `VECTOR_FIELD` — Electromagnetism, Divergence, Curl & RK4 Dynamics
*Source: `packages/lucidfield-core/src/kernels/fieldKernel.ts` · `apps/web/components/viewport/fieldStage.ts`*

- **4th-Order Runge-Kutta (`RK4`) Streamline Integrator:** Integrates particle trajectories \(\frac{d\mathbf{p}}{dt} = \mathbf{F}(\mathbf{p})\) with `dt = 0.05`, `126` steps, and smooth singularity velocity clamping (`||F|| <= 25`):
  \[
  \mathbf{p}_{k+1} = \mathbf{p}_k + \frac{\Delta t}{6}\left(\mathbf{k}_1 + 2\mathbf{k}_2 + 2\mathbf{k}_3 + \mathbf{k}_4\right)
  \]
  Verified on circular rotational fields (`maxwell-curl`) to maintain **`< 0.1%` closed-loop radial drift**.
- **Symbolic Divergence & Curl Probe:** Computes exact symbolic divergence and curl at the live 3D probe:
  \[
  \nabla \cdot \mathbf{F} = \frac{\partial F_x}{\partial x} + \frac{\partial F_y}{\partial y} + \frac{\partial F_z}{\partial z}, \qquad \nabla \times \mathbf{F} = \left(\frac{\partial F_z}{\partial y} - \frac{\partial F_y}{\partial z},\ \frac{\partial F_x}{\partial z} - \frac{\partial F_z}{\partial x},\ \frac{\partial F_y}{\partial x} - \frac{\partial F_x}{\partial y}\right)
  \]
- **Post-Hoc Verification:** Audits symbolic divergence and curl against central finite differences (`< 1e-5`).

### 2.3 `LINEAR_TRANSFORM` — Spectral Algebra & Invariant Subspaces
*Source: `packages/lucidfield-core/src/kernels/eigenKernel.ts` · `packages/lucidfield-core/src/mathUtils.ts`*

- **Exact 3×3 Real Eigenpair Solver (`solveRealEigen3x3`):**
  1. Forms the characteristic cubic \(\lambda^3 - \operatorname{tr}(A)\lambda^2 + c_1\lambda - \det(A) = 0\), where \(c_1\) is the sum of principal `2×2` minors.
  2. Solves depressed-cubic real roots analytically (Cardano for 1 real root; trigonometric *casus irreducibilis* \(\cos(\phi/3)\) for 3 real roots).
  3. Polishes every root via **8 Newton–Raphson iterations** (`|dx| < 1e-14`).
  4. Extracts orthonormal nullspace eigenvectors of \(B = A - \lambda I\) via row cross-products and rank-1 fallback projections.
- **Post-Hoc Verification & Live Lock:** Requires \(\|A\mathbf{v} - \lambda\mathbf{v}\|_2 < 10^{-6}\) and trace/determinant spectral consistency. During 1:1 pointer dragging, `alignmentCosine = |v̂ · (Av)̂| >= 0.998` (`< 3.6°`) triggers a same-frame eigenvector lock visual + `1 : 5/4 : 3/2` acoustic triad.

### 2.4 `WAVE_FOURIER` — Wave Mechanics & Parseval Spectral Conservation
*Source: `packages/lucidfield-core/src/kernels/waveKernel.ts` · `apps/web/components/viewport/waveStage.ts`*

- **Harmonic Superposition:** Evaluates \(N\) Fourier modes with optional viscous exponential damping \(\gamma\) and wave speed \(c\):
  \[
  u(x, t) = e^{-\gamma (t \bmod 8)} \sum_{m=1}^{N} A_m \sin\left(k_m x - \omega_m t + \phi_m\right), \qquad k_m = \frac{2\pi n_m s_m}{L}, \quad \omega_m = k_m c
  \]
- **Parseval Energy Audit:** Verifies discrete spatial mean-square energy over \([0, L]\) against the analytic harmonic energy sum \(\frac{1}{2}\sum A_m^2\) within **`< 1e-4` residual** when modes are orthogonal and undamped.

### 2.5 `STEREO_MOLECULE` — 3D Stereochemistry & Kabsch `SO(3)` Chirality
*Source: `packages/lucidfield-core/src/kernels/stereoKernel.ts` · `packages/lucidfield-core/src/mathUtils.ts`*

- **Mirror Reflection & `SO(3)` Rotation:** Reflects atomic coordinates across the optical mirror slab (\(x \mapsto -x\)), applies user-controlled Y-axis rotation, and translates by `mirrorOffset`.
- **Mass-Weighted Kabsch Alignment (`computeKabschMirrorRmsd`):**
  1. Centers original coordinates \(P\) and mirror coordinates \(Q\) at their atomic-mass-weighted centroids.
  2. Builds the `3×3` covariance matrix \(H = P^\top W Q\) and solves the `4×4` / `3×3` symmetric eigenproblem via **40-sweep Jacobi diagonalization** (`1e-12` tolerance) to find the optimal proper rotation \(R \in SO(3)\) (\(\det R = +1\), preventing improper reflections from falsely superimposing chiral enantiomers!).
  3. Searches across element-preserving atomic permutations (up to 64 permutations for real-time bounds on molecules up to 64 atoms) to return the minimal mirror RMSD:
     - **Chiral `(R)` / `(S)` verified:** `RMSD > 0.05 Å`
     - **Achiral (`orgo-achiral-dcm`):** `RMSD = 0.0000 Å`
- **Physical Bond Audit:** Verifies every covalent bond length stays within physical `0.4–3.5 Å` bounds.

---

## 3. Epistemic Calibration Engine (`packages/lucidfield-core/src/verifier.ts`)

Every `ConceptSceneIR` receives a deterministic empirical confidence score:

\[
C_{\text{cal}} = \operatorname{clamp}\Big(0.72 \cdot \frac{k_{\text{pass}}}{k_{\text{total}}} + 0.28 \cdot \big(0.15 + 0.85 \cdot p_{\text{raw}}\big) - P_{\text{residual}},\ 0.05,\ 0.99\Big)
\]

- **`VERIFIED EXACT`:** All invariant checks pass AND `llmRawConfidence >= 0.72` (`90%–99%` calibrated confidence).
- **`IDEALIZED ANALOGUE`:** Checks pass with disclosed physical/domain idealizations (singular matrix, damping, non-orthogonal modes, complex conjugate eigenvalues, or low prior) (`55%–89%`).
- **`SAFE PRESET REPAIR`:** Schema or numerical invariant failure triggers deterministic replacement with a verified scene of the same `SceneKind` plus explicit failure diagnostics.

---

## 4. Real-Time Spring Physics, WebGL2 PBR & Sonification

- **Apple WWDC 2018 Critically Damped Springs (`apps/web/lib/springs.ts`):** Camera spherical coordinates `(\theta, \phi, r)` and matrix morph interpolants integrate \(\ddot{x} = -\omega^2(x - x_{\text{target}}) - 2\zeta\omega\dot{x}\) (\(\omega = 2\pi / T_{\text{response}}\), \(\zeta = 1.0\), \(T = 0.35\text{s}\)) with 2 semi-implicit Euler substeps per frame for seamless mid-flight interruption, plus exponential momentum projection `projectMomentum()` (`d = 0.998`) and progressive `rubberband()` boundary resistance.
- **Gallery Softbox PBR (`apps/web/components/viewport/studioMaterials.ts`):** Hardware GPUs receive a `PMREMGenerator` convolved multi-panel softbox environment (`#ffffff` zenith, `#fff7ed` warm key, `#dbeafe` cool fill), while software rasterizers automatically switch to a lightweight `32×16` equirectangular reflection texture—preserving 60 FPS parity across Chromium, Firefox, and headless CI. Cached `96×96` procedural micro-normal maps impart bead-blasted titanium and alabaster tactility with zero runtime allocations.
- **Zero-Pop Stereo WebAudio Sonification (`apps/web/lib/sonification.ts`):** Maps live probe readouts smoothly across `220–580 Hz` and `StereoPannerNode` `[-0.85, +0.85]` using `AudioParam.setTargetAtTime`, blooming into a pure **`1 : 5/4 : 3/2` just-intonation triad** on exact invariant alignment.
