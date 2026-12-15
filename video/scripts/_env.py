"""Shared: API key lookup. Reads GEMINI_API_KEY from repo root .env, video/.env, then OS env.
The key is only ever sent in the x-goog-api-key header — never in a URL, never printed."""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO_ROOT = ROOT.parent


def key(name: str = "GEMINI_API_KEY") -> str:
    for env in (REPO_ROOT / ".env", ROOT / ".env"):
        if env.exists():
            for line in env.read_text(encoding="utf-8", errors="ignore").splitlines():
                if line.startswith(name + "="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        return val
    if os.environ.get(name):
        return os.environ[name]
    sys.exit(f"{name} not set (add it to {REPO_ROOT / '.env'} or {ROOT / '.env'})")
