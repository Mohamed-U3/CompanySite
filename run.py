"""
Entry point for the U3 Smart website.
Installs dependencies if needed, then starts the Flask backend.
"""
import os
import subprocess
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
REQUIREMENTS = os.path.join(BACKEND_DIR, "requirements.txt")
DEBUG = os.environ.get("FLASK_DEBUG", "").lower() in ("1", "true", "yes")


def install_dependencies():
    print("Installing Python dependencies...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", REQUIREMENTS])


def main():
    # Do NOT change directory — keeps the Flask reloader able to find run.py.
    # Instead, add backend to Python's module search path.
    if BACKEND_DIR not in sys.path:
        sys.path.insert(0, BACKEND_DIR)
    # Only run pip install and mDNS advertisement in the parent process (not the reloader child)
    is_reloader_child = os.environ.get("WERKZEUG_RUN_MAIN") == "true"
    if not is_reloader_child:
        try:
            install_dependencies()
        except Exception as exc:
            print(f"Could not auto-install dependencies: {exc}")
            print("Please run: pip install -r backend/requirements.txt")
    from app import socketio, app
    from mdns import start_mdns, stop_mdns
    zc = None
    if not is_reloader_child:
        print("=" * 60)
        print(" U3 Smart — Architectural Smart Living")
        print(" Backend running at: http://localhost:5000")
        print(" mDNS address:       http://u3-smart.local:5000")
        print(" WebSocket enabled:  ws://localhost:5000")
        print(" Default admin:      admin / admin123 (unless ADMIN_PASSWORD was set)")
        if not DEBUG:
            print(" Debug/auto-reload:  off (set FLASK_DEBUG=1 to enable)")
        print("=" * 60)
        zc = start_mdns()
    try:
        # The Werkzeug debugger allows running code from the browser, and this server listens on
        # the whole LAN (0.0.0.0), so debug mode is opt-in rather than always on.
        socketio.run(app, host="0.0.0.0", port=5000, debug=DEBUG, allow_unsafe_werkzeug=True)
    finally:
        stop_mdns(zc)


if __name__ == "__main__":
    main()
