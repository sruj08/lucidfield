"""Cross-modal Gemini Vision QA auditor for Remotion contact sheets and final 1fps film strips."""
import base64
import json
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from _env import key  # noqa: E402


def audit_images(paths: list[Path], context: str) -> str:
    parts = [
        {
            "text": (
                "You are a ruthless Apple / Linear / YC launch film creative director and QA lead. "
                "Inspect these rendered contact sheets / frames from LucidField's Ryze Hacks 2026 launch film.\n"
                f"Context: {context}\n"
                "Check EVERY frame strictly for:\n"
                "1. Text clipping, overlapping elements, or captions colliding with UI controls or going outside safe bounds\n"
                "2. Contrast / legibility issues (at 480px mobile width as well as 1080p)\n"
                "3. Blank, broken, frozen, or placeholder frames / missing images / broken SVGs\n"
                "4. Visual craft & anti-AI-slop discipline (zero cheesy neon/purple slop, clean Obsidian/Alabaster/Cobalt balance, crisp hierarchy)\n"
                "5. Alignment of brand marks and sponsor logos\n\n"
                "Return:\n"
                "- VERDICT: PASS or NEEDS_FIX\n"
                "- GRADE: A+ / A / A- / B+ / B / C\n"
                "- MUST_FIX: numbered list of concrete defects (frame/tile name + exact fix), or 'None' if clean.\n"
                "- STRENGTHS: 3 bullet points."
            )
        }
    ]
    for p in paths:
        if not p.exists():
            continue
        mime = "image/png" if p.suffix.lower() == ".png" else "image/jpeg"
        parts.append({"text": f"\n--- IMAGE: {p.name} ---"})
        parts.append({"inline_data": {"mime_type": mime, "data": base64.b64encode(p.read_bytes()).decode()}})

    body = {"contents": [{"parts": parts}]}
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-pro-preview:generateContent"
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"x-goog-api-key": key(), "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=180) as r:
        data = json.load(r)
    return data["candidates"][0]["content"]["parts"][0]["text"]


if __name__ == "__main__":
    files = [Path(a) for a in sys.argv[1:]]
    report = audit_images(files, "Remotion 1080p 16:9 launch film QA pass")
    print(report)
    out_report = Path(r"G:\LucidField\video\out\qa-audit-report.md")
    out_report.parent.mkdir(parents=True, exist_ok=True)
    out_report.write_text(report, encoding="utf-8")
