# LucidField Launch Film — Attribution, Data Sources & Visual Disclosure

## Audio & Sound Design Licenses
All stock music and sound effects are sourced from **Mixkit** under the [Mixkit Free License](https://mixkit.co/license/) (commercial & non-commercial video use permitted) and fetched by asset ID:

| File | Asset | Duration | Source |
| :--- | :--- | :---: | :--- |
| `music/bed-tension.mp3` | Mixkit Music #184 (Vastness — dark atmospheric pulse) | 229.82s | https://assets.mixkit.co/music/184/184.mp3 |
| `music/bed-drive.mp3` | Mixkit Music #13 (Tech House / Modern Electronic Pulse) | 138.78s | https://assets.mixkit.co/music/13/13.mp3 |
| `music/bed-resolve.mp3` | Mixkit Music #23 (Clean Ambient Piano & Electronic Swell) | 109.88s | https://assets.mixkit.co/music/23/23.mp3 |
| `sfx/transition/swoosh-slow.mp3` | Mixkit SFX #1489 (Fast subtle air swoosh) | 2.32s | https://assets.mixkit.co/active_storage/sfx/1489/1489-preview.mp3 |
| `sfx/transition/transition-soft.mp3` | Mixkit SFX #1490 (Clean cinematic transition whoosh) | 1.76s | https://assets.mixkit.co/active_storage/sfx/1490/1490-preview.mp3 |
| `sfx/transition/air-woosh-deep.mp3` | Mixkit SFX #2617 (Deep air whoosh sweep) | 0.66s | https://assets.mixkit.co/active_storage/sfx/2617/2617-preview.mp3 |
| `sfx/impact/sub-drop.mp3` | Mixkit SFX #2770 (Clean modern impact hit) | 1.24s | https://assets.mixkit.co/active_storage/sfx/2770/2770-preview.mp3 |
| `sfx/ui/click-crisp.mp3` | Mixkit SFX #2568 (Tactile mechanical interface click) | 0.20s | https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3 |
| `sfx/ui/switch-light.mp3` | Mixkit SFX #2570 (Soft precision switch tap) | 1.50s | https://assets.mixkit.co/active_storage/sfx/2570/2570-preview.mp3 |
| `sfx/light/verify-chime.mp3` | Mixkit SFX #2869 (Clean harmonic verification resonance) | 1.95s | https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3 |
| `sfx/light/sonify-chord.mp3` | Synthesized Just-Intonation `1 : 5/4 : 3/2` harmonic triad (`220/275/330/440 Hz`) illustrating LucidField WebAudio sonification | 2.80s | Original (ffmpeg sine synthesis) |
| `vo/*.wav` | Narration voiceover (`Charon`) | Various | Google Gemini 2.5 Flash TTS (`gemini-2.5-flash-preview-tts`), Whisper-verified |

## Verified Empirical Statistics Cited On Screen
Every statistic shown in the film is grounded in peer-reviewed research or our own verified test suite:

| Statistic | Citation / Verification Source |
| :--- | :--- |
| `110,000` university records; `48% → 33%` STEM graduation drop after one grade below C in an intro weed-out course | Hatfield et al. (2022), *PNAS Nexus*, `doi:10.1093/pnasnexus/pgac167` |
| `67%` of intro STEM students report memorizing flat symbols without conceptual understanding | Seymour & Hunter (2020), *Talking About Leaving Revisited*, `doi:10.1090/noti2145` |
| `72.2%–80.1%` failure rate for frontier LLM raw Three.js/JS code generation | *WorldCoder-Bench* (2026), `arXiv:2606.01869` |
| `56.4% → 65.1%` undergraduate retention gain from structured 90-second micro-breaks (`p < .001, d = 1.784`) | *Frontiers in Psychology* (Aug 2025), `PMC12369656` |
| `149/149` Vitest unit & 1,000-expression fuzz tests, `30/30` Chromium + Mozilla Firefox Playwright E2E tests, `0` WCAG 2.1 AA violations (`@axe-core/playwright`), `0 eval()`, `< 35ms` deterministic fallback | Verified directly in `G:\LucidField` (`pnpm test && pnpm test:e2e`) |

## Product UI, Partner Marks & Visual Disclosure
- **Product Screen Captures & 3D Clips (`public/live/`):** 100% real captures and live WebGL2 recordings of **LucidField** (`apps/web`) captured directly in Chromium and Mozilla Firefox — zero faked 3D mockups.
- **Official Partner Logos (`public/brand/sponsors/`):** Authentic marks fetched from Ryze (`ryzeapp.org`), Adaption Labs (`adaptionlabs.ai`), Anakin (`anakin.io`), Momen (`momen.app`), CodeCrafters (`codecrafters.io`), Mobbin (`mobbin.com`), Rise Research (`riseglobaleducation.com`), and Mozilla / Firefox (`mozilla.org`).
- **Narration & Motion Graphics:** Voiceover generated via Gemini TTS; motion graphics, kinetic typography, and architecture diagrams rendered natively in Remotion 4.
