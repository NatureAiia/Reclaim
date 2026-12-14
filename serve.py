"""Container entrypoint for RECLAIM.

Reads the PORT environment variable in Python so the service works even when
the platform starts the process without a shell (no ${PORT} expansion).
"""

import os

import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "backend:app",
        host="0.0.0.0",
        port=int(os.environ.get("PORT", "8000")),
    )
