# LucidField Launch Film (`@lucidfield/video`)

Remotion 4 composition and reproducible production pipeline for LucidField's **Ryze Hacks 2026** 1080p launch & live product demo film (`2:47`, mastered to `-14.0 LUFS` / `-1.5 dBFS` peak).

## Architecture

- **`src/`** — Remotion composition (`Film.tsx`, `Root.tsx`), word-timed scene table (`timeline.ts`, `vo-lines.json`, `voiceover.json`, `words.json`), 3-movement ducked soundtrack + SFX hooks (`audio.tsx`), dual-world Obsidian/Alabaster components (`components/`), and 11 scenes (`scenes/ActOne.tsx`, `ActTwo.tsx`, `ActThree.tsx`).
- **`captions/`** — Frame-accurate sidecar subtitle tracks (`lucidfield-launch.srt` & `lucidfield-launch.vtt`).
- **`public/brand/sponsors/` & `public/ATTRIBUTION.md`** — Official partner marks (`Ryze`, `Adaption Labs`, `Anakin`, `Momen`, `CodeCrafters`, `Mobbin`, `Rise Research`, `Mozilla Firefox`), Mixkit license ledger, and peer-reviewed statistical citations.
- **`scripts/`** — Reproducible media generators:
  - `capture-lucidfield.mjs` — Captures real `2x` Chromium + Mozilla Firefox UI screenshots and interactive WebGL2 3D MP4 clips across all 5 STEM kernels + 90s breathing reset.
  - `voice.py` & `words.py` — Generates best-of-2 Gemini 2.5 Flash TTS narration (`Charon`) and extracts `faster-whisper` word-level timestamps.
  - `fetch-audio.py` — Fetches licensed Mixkit music beds & SFX and synthesizes the `1 : 5/4 : 3/2` harmonic triad.
  - `export-captions.mjs` — Generates `.srt` and `.vtt` tracks from `voiceover.json`.
  - `master-and-check.py` — Two-pass EBU R128 `-14 LUFS` loudness mastering + black-frame/codec verification.
  - `qa-frames.ts`, `stills.mjs`, `qa-audit.py` — Contact-sheet rendering and cross-modal verification.

## Reproduce Locally

Prerequisites: Node.js `>= 22`, Python `3.11+`, `ffmpeg`/`ffprobe`, `uv`, and `GEMINI_API_KEY` in `../.env` or `./.env` (for TTS regeneration).

```bash
cd video
npm install
npm run capture          # requires LucidField running on http://127.0.0.1:3000
npm run audio            # fetches Mixkit beds & SFX
npm run voice            # optional: regenerate TTS narration
npm run words            # optional: regenerate Whisper word timestamps
npm run typecheck
npm run render
python scripts/master-and-check.py out/lucidfield-launch-raw.mp4 out/lucidfield-launch-master.mp4
```
