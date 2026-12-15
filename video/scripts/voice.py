"""Voiceover with Gemini 2.5 TTS, best-of-N takes chosen by faster-whisper.

Writes public/vo/<id>.wav (48 kHz mono, cleaned & normalized to -16 LUFS) and src/voiceover.json.
Uses generateContent with responseModalities: ["AUDIO"] (wrapping raw PCM audio/L16 into WAV).
"""

import argparse
import base64
import difflib
import json
import re
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.request
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from _env import ROOT, key  # noqa: E402

MODEL = "gemini-2.5-flash-preview-tts"
OUT = ROOT / "public" / "vo"
TAKES = ROOT / ".cache" / "vo-takes"
ASR = ["uv", "run", "--no-project", "--quiet", "--python", "3.12", "--with", "faster-whisper", "python"]

STYLE = {
    "en": (
        "Read as a crisp, charismatic Apple-keynote and Y Combinator founder narrator. "
        "Clear neutral American accent, calm authority, articulate precision, warm natural cadence, "
        "never robotic or salesy, landing each key number with quiet confidence. "
        "Speak ONLY the exact text inside the quotes with zero added words."
    ),
}

CLEAN = (
    "highpass=f=80,"
    "equalizer=f=240:t=q:w=1.2:g=-2,"
    "equalizer=f=3400:t=q:w=1.4:g=2.5,"
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,"
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.07,areverse,"
    "loudnorm=I=-16:TP=-1.5:LRA=11"
)


def tts(text: str, voice: str, style: str, out: Path, model: str = MODEL) -> None:
    prompt = f"{style}\n\n\"{text}\""
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice}
                }
            },
        },
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"x-goog-api-key": key(), "Content-Type": "application/json"},
    )
    data = None
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                data = json.load(r)
            break
        except urllib.error.HTTPError as e:
            err_txt = e.read().decode("utf-8", errors="ignore")[:300]
            if attempt == 4:
                raise RuntimeError(f"HTTP {e.code}: {err_txt}") from e
            wait = 10 * (attempt + 1)
            print(f"    retry {attempt + 1} after HTTP {e.code} (wait {wait}s)", flush=True)
            time.sleep(wait)
        except Exception as e:
            if attempt == 4:
                raise
            wait = 8 * (attempt + 1)
            print(f"    retry {attempt + 1} after {e} (wait {wait}s)", flush=True)
            time.sleep(wait)

    parts = data["candidates"][0]["content"]["parts"]
    inline = next((p["inlineData"] for p in parts if "inlineData" in p), None)
    if not inline:
        sys.exit(f"no audio in response: {json.dumps(data)[:400]}")
    raw = base64.b64decode(inline["data"])
    mime = inline.get("mimeType", "")
    if "wav" in mime and raw[:4] == b"RIFF":
        out.write_bytes(raw)
    else:
        # Gemini 2.5 TTS returns raw 24kHz 16-bit signed little-endian mono PCM (audio/L16;codec=pcm;rate=24000)
        rate_m = re.search(r"rate=(\d+)", mime)
        rate = int(rate_m.group(1)) if rate_m else 24000
        with wave.open(str(out), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(rate)
            wf.writeframes(raw)


def units(text: str) -> list[str]:
    if re.search(r"[^\x00-\x7F]", text):
        return [c for c in text if c.isalnum() or unicodedata.category(c).startswith("M")]
    text = text.lower().replace("-", " ")
    text = re.sub(r"\b(\w)\.(?=\w\.)", r"\1", text).replace(".", " ")
    return re.findall(r"[a-z0-9']+", text)


def duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


def transcribe(paths: list[Path], lang: str) -> dict[str, str]:
    model = "base.en" if lang == "en" else "medium"
    code = (
        "import json,sys,subprocess,numpy as np\nfrom faster_whisper import WhisperModel\n"
        f"m=WhisperModel('{model}',device='cpu',compute_type='int8')\n"
        "pcm=lambda p: np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout,np.float32)\n"
        "print(json.dumps({p:' '.join(s.text for s in m.transcribe(pcm(p),language='" + lang + "',beam_size=5)[0]) for p in sys.argv[1:]}))"
    )
    out = subprocess.run([*ASR, "-c", code, *map(str, paths)], capture_output=True, text=True, check=True)
    return json.loads(out.stdout.strip().splitlines()[-1])


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", default="en")
    ap.add_argument("--only", default="")
    ap.add_argument("--takes", type=int, default=2)
    ap.add_argument("--voice", default="Charon")
    ap.add_argument("--model", default=MODEL)
    ap.add_argument("--tempo", type=float, default=1.06)
    ap.add_argument("--wpm", type=float, default=155)
    ap.add_argument("--fresh", action="store_true")
    args = ap.parse_args()

    lines = json.loads((ROOT / "src" / "vo-lines.json").read_text(encoding="utf-8"))
    only = set(filter(None, args.only.split(",")))
    lines = [ln for ln in lines if not only or ln["id"] in only]
    if args.fresh:
        for ln in lines:
            for p in TAKES.glob(f"{ln['id']}-*.wav"):
                p.unlink()
    TAKES.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)

    for ln in lines:
        for t in range(args.takes):
            clean = TAKES / f"{ln['id']}-{t}.wav"
            if clean.exists() and clean.stat().st_size > 10_000:
                continue
            raw = TAKES / f"{ln['id']}-{t}-raw.wav"
            tts(ln["spoken"], ln.get("voice", args.voice), ln.get("style", STYLE.get(args.lang, STYLE["en"])), raw, model=args.model)
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", CLEAN, "-ar", "48000", "-ac", "1", str(clean)],
                check=True,
            )
            raw.unlink(missing_ok=True)
            print(f"  generated {ln['id']} take {t} ({duration(clean):.2f}s)", flush=True)
            time.sleep(1.5)

    checked = [ln for ln in lines if not ln.get("skip_asr")]
    heard = transcribe([TAKES / f"{ln['id']}-{t}.wav" for ln in checked for t in range(args.takes)], args.lang) if checked else {}

    manifest = ROOT / "src" / "voiceover.json"
    durations = json.loads(manifest.read_text(encoding="utf-8")) if manifest.exists() else {}
    threshold = 0.85 if args.lang == "en" else 0.75
    for ln in lines:
        best = None
        for t in range(args.takes):
            p = TAKES / f"{ln['id']}-{t}.wav"
            secs = duration(p)
            target = units(ln.get("expect", ln["spoken"]))
            match = 1.0 if ln.get("skip_asr") else difflib.SequenceMatcher(None, target, units(heard[str(p)])).ratio()
            pace = abs(len(target) / secs * 60 - args.wpm)
            print(f"  {ln['id']} take {t}: match={match:.2f} {secs:.2f}s  heard='{heard.get(str(p), '').strip()}'", flush=True)
            score = (round(match, 2), -pace)
            if best is None or score > best[0]:
                best = (score, p)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(best[1]), "-af", f"atempo={args.tempo}", str(OUT / f"{ln['id']}.wav")],
            check=True,
        )
        durations[ln["id"]] = round(duration(OUT / f"{ln['id']}.wav"), 3)
        if not ln.get("skip_asr") and best[0][0] < threshold:
            print(f"  !! {ln['id']} best match only {best[0][0]:.2f} — check by ear or regenerate", flush=True)
    manifest.write_text(json.dumps(durations, indent=2) + "\n", encoding="utf-8")
    print(f"Total VO speech duration: {sum(durations.values()):.2f}s across {len(durations)} clips")


if __name__ == "__main__":
    main()
