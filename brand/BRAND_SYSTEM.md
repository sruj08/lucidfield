# LucidField — Architectural Brand Identity Specification

## 1. Visual Architecture: The Lucid Axis & Field

Three indivisible geometric primitives form the LucidField emblem:
1. **The Coordinate `L`-Axis Monolith:** An orthogonal 90-degree vertical and horizontal frame serving simultaneously as the initial **`L`** (*Lucid*) and the universal **Cartesian coordinate frame** (`Y/X`) of STEM geometry.
2. **The Lucid Optical Ring (Quadrant I):** A bold circular aperture nestled inside the positive quadrant representing **3D Field space**, **optical clarity**, and **precision observation**.
3. **The Verified Invariant Core (`< 1e-6`):** A concentric matte Optical Cobalt disc (`#0B57D0` / `#2570F0`) anchored at the ring's exact center, symbolizing deterministic post-hoc mathematical verification and the touchable 3D probe.

---

## 2. Mathematical Construction, Alignment & Optical Physics

All master vector marks are engineered on a strict **`512 × 512`** integer coordinate grid (`brand/svg/lucidfield-construction-grid.svg`):

| Parameter | Exact Coordinate / Value | Optical & Engineering Purpose |
| :--- | :--- | :--- |
| **Mark Envelope** | `[112..400] × [112..400]` (`288u × 288u`) | Exact `1:1` architectural square centered at `(256, 256)` |
| **Monolith Wall Thickness** | `36u` (`12.5%` of mark height) | High-contrast structural weight that remains crisp down to `16px` |
| **Dark-Mode Blooming Comp.** | Horizontal base `35u` (`y: 365..400`) on Obsidian | Compensates for bright-on-dark luminance blooming |
| **Optical Ring** | `cx = 296, cy = 216`, `R_out = 104u`, `R_in = 68u` | Exact `36u` wall parity; top tangent flush at `y=112`, right tangent flush at `x=400` |
| **Verified Focal Core** | `cx = 296, cy = 216`, `r = 24u` | Concentric optical singularity anchored in Quadrant I |
| **Triple Invariant Air-Gap** | `gap(L_v, Ring) = gap(L_h, Ring) = gap(Ring, Core) = 44u` | Identical `44u` breathing rhythm across every spatial boundary |
| **45-Degree Eigenvector Axis** | `x + y = 512` | Outer `L` corner `(112, 400)`, inner corner `(148, 364)`, and Ring/Core center `(296, 216)` all lie on `x + y = 512` |
| **16px Optical Ink-Trap Master** | `brand/svg/lucidfield-favicon-optical.svg` (`apps/web/public/icon.svg`) | Expanded `2.0px` channel + `R_out=36, R_in=26, r_core=13` on `128×128` (`1.625px` clear moat at `16×16`) |

---

## 3. Color System & Materiality

Calibrated to LucidField's studio tokens (`#faf9f9`, `#ffffff`, `#0b57d0`, `#9dd2ff`) alongside obsidian/titanium showcase surfaces:

| Role | Token / Hex | WCAG Contrast | Role in Studio |
| :--- | :--- | :--- | :--- |
| **Anodized Obsidian** | `#0A0D13` (`#161B24 → #06080C`) | `16.8:1` vs Alabaster | High-contrast dark 3D stage and title cards |
| **Brushed Titanium** | `#EDF1F7` (`#F7F9FC → #A6B0C0`) | `17.2:1` vs Obsidian | High-legibility dark-stage typography |
| **Studio Alabaster** | `#FAF9F9` (`#FFFFFF → #F1EFEE`) | Primary Light Ground | Calm non-punitive learning space and optical stage canvas |
| **Dense Graphite Ink** | `#0A0C10` | `18.6:1` vs White | Primary editorial typography |
| **Verified Cobalt** | `#0B57D0` (Light) / `#2570F0` (Dark) | `6.4:1` (AA+) / `4.9:1` (AA) | Mathematical verification indicators and focal links |

- **135-Degree Key Light & Micro-Grain:** Subtle directional sheen across metallic surfaces paired with procedural SVG `feTurbulence` (`baseFrequency="0.85"`, `opacity="0.022–0.040"`) and tight ambient-occlusion offset shadows (`dy="2.5"`, `stdDeviation="2.5"`).

---

## 4. Typography, Spacing & Lockup Discipline

- **Primary Editorial Lockup (`lucidfield-lockup-dark.svg` / `light.svg`):** Uses `Plus Jakarta Sans` (`700` bold on `Lucid`, `500` medium on `Field`, `-2.6` tracking) with the `150×150` emblem locked flush to cap-height and subtitle baseline across a `36px` channel.
- **Sovereign All-Caps Lockup (`lucidfield-sovereign-dark.svg` / `light.svg`):** Uses `Space Grotesk` (`500` weight, `88px`, `+17` architectural tracking) for dark headers and launch media.

---

## 5. Vector & Production Asset Inventory

- **Master Vector Marks (`brand/svg/`):** `lucidfield-mark-obsidian.svg`, `lucidfield-mark-alabaster.svg`, `lucidfield-mark-transparent-dark.svg`, `lucidfield-mark-transparent-light.svg`, `lucidfield-mark-mono-dark.svg`, `lucidfield-mark-mono-light.svg`, `lucidfield-favicon-optical.svg`, `lucidfield-lockup-dark.svg`, `lucidfield-lockup-light.svg`, `lucidfield-sovereign-dark.svg`, `lucidfield-sovereign-light.svg`, `lucidfield-construction-grid.svg`.
- **Production Web Assets (`apps/web/`):** `public/icon.svg`, `components/rail/NavRail.tsx`, `favicon.ico`, `favicon-16x16/32x32/96x96.png`, `apple-touch-icon.png`, `android-chrome-192x192/512x512.png`, `og-image.png`, `twitter-image.png`.
