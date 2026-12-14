"""Vercel serverless entrypoint for the RECLAIM FastAPI backend.

Vercel's Python runtime serves the ASGI app exported as ``app``. The project
root must be importable so ``backend`` and ``sqlite_compat`` resolve.
"""

import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from backend import app  # noqa: E402  (import after sys.path setup)

__all__ = ["app"]
