"""Two-pass EBU R128 mastering (-14 LUFS, TP -1.5 dBFS, LRA 11 + alimiter) and final delivery check."""
import json
import re
import subprocess
import sys
from pathlib import Path


def master(src: Path, dst: Path) -> None:
    print(f"Mastering {src.name} -> {dst.name} (-14 LUFS two-pass)...")
    # Pass 1: measure loudnorm stats
    p1 = subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(src),
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    if not m:
        raise RuntimeError("Could not parse loudnorm pass-1 JSON")
    stats = json.loads(m.group(0))
    print(f"  Pass 1 measured: I={stats['input_i']} LUFS, TP={stats['input_tp']} dBFS, LRA={stats['input_lra']}")

    af = (
        f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true"
        f":measured_I={stats['input_i']}"
        f":measured_LRA={stats['input_lra']}"
        f":measured_TP={stats['input_tp']}"
        f":measured_thresh={stats['input_thresh']}"
        f":offset={stats['target_offset']},"
        f"alimiter=limit=0.86:level=disabled:attack=5:release=50"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(src),
            "-c:v", "copy",
            "-af", af,
            "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
            "-movflags", "+faststart",
            str(dst),
        ],
        check=True,
    )


def check(path: Path) -> dict:
    probe = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate",
            "-of", "json", str(path),
        ],
        capture_output=True, text=True, check=True,
    )
    info = json.loads(probe.stdout)
    eb = subprocess.run(
        ["ffmpeg", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    lufs = float(re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", eb.stderr)[-1])
    peak = float(re.findall(r"Peak:\s*(-?[0-9.]+)\s*dBFS", eb.stderr)[-1])

    # Black-frame check (ignore first/last 1s fade)
    bd = subprocess.run(
        ["ffmpeg", "-i", str(path), "-vf", "blackdetect=d=0.4:pix_th=0.05", "-an", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    blacks = re.findall(r"black_start:([0-9.]+)\s+black_end:([0-9.]+)\s+black_duration:([0-9.]+)", bd.stderr)

    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next(s for s in info["streams"] if s["codec_type"] == "audio")
    dur = float(info["format"]["duration"])
    size_mb = int(info["format"]["size"]) / (1024 * 1024)
    res = {
        "file": str(path),
        "size_mb": round(size_mb, 2),
        "duration_s": round(dur, 2),
        "under_3min": dur <= 180.0,
        "resolution": f"{v['width']}x{v['height']}",
        "fps": v["r_frame_rate"],
        "vcodec": v["codec_name"],
        "acodec": a["codec_name"],
        "sample_rate": a["sample_rate"],
        "lufs": lufs,
        "peak_dbfs": peak,
        "loudness_ok": -14.8 <= lufs <= -13.2 and peak <= -0.8,
        "black_segments": blacks,
    }
    print(json.dumps(res, indent=2))
    return res


if __name__ == "__main__":
    src = Path(sys.argv[1])
    dst = Path(sys.argv[2])
    master(src, dst)
    check(dst)
