"""
Offline documentation server.
Uses ONLY Python standard library — no pip, no internet required.

Usage:
    python serve_docs.py

Then visit: http://127.0.0.1:8000
"""

import http.server
import socketserver
import os
from pathlib import Path

DOCS_HTML_DIR = Path(__file__).parent / "html"
PORT = 8000


class DocHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DOCS_HTML_DIR), **kwargs)

    def log_message(self, format, *args):
        # Suppress default logging to keep console clean
        pass


def main():
    if not DOCS_HTML_DIR.exists():
        print("HTML docs not found yet. Run build_docs.py first.")
        print("  python build_docs.py")
        return

    os.chdir(DOCS_HTML_DIR)

    with socketserver.TCPServer(("", PORT), DocHandler) as httpd:
        print(f"Documentation server running at: http://127.0.0.1:{PORT}")
        print("Press Ctrl+C to stop")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")


if __name__ == "__main__":
    main()
