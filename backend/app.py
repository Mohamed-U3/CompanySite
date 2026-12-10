"""
Main Flask application for the U3 Smart website.
Provides:
- Public pages (served by frontend)
- REST API for auth, users, devices, dashboard, admin
- JWT authentication + role-based access control
- Real-time WebSocket for live device status updates
"""
import os
import re
import time
import threading
import bcrypt
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_socketio import SocketIO, emit

from database import get_connection, init_database
from auth import (
    create_access_token, get_current_user, user_has_permission,
    require_auth, require_permission, SECRET_KEY,
)

app = Flask(__name__, static_folder=None)
app.config["JSON_SORT_KEYS"] = False
app.config["DB_CONN"] = get_connection
app.config["SECRET_KEY"] = SECRET_KEY

# Allow GitHub Pages (https://mohamed-u3.github.io) and local frontends to call the API cross-origin
CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
)

# SocketIO for real-time updates (threading mode avoids Python 3.14 eventlet deprecation/locking issues)
socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")

# Store connected socket clients
connected_clients = set()

# ---------------------------------------------------------------------------
# Initialize database on startup
# ---------------------------------------------------------------------------
with app.app_context():
    init_database()


# ---------------------------------------------------------------------------
# SocketIO Event Handlers
# ---------------------------------------------------------------------------
@socketio.on("connect")
def handle_connect():
    connected_clients.add(request.sid)
    print(f"Client connected: {request.sid}. Total clients: {len(connected_clients)}")


@socketio.on("disconnect")
def handle_disconnect():
    connected_clients.discard(request.sid)
    print(f"Client disconnected: {request.sid}. Total clients: {len(connected_clients)}")


@socketio.on("join_dashboard")
def handle_join_dashboard():
    """Client joins the dashboard room to receive real-time updates."""
    from flask_socketio import join_room
    join_room("dashboard")
    print(f"Client {request.sid} joined dashboard room")


@socketio.on("leave_dashboard")
def handle_leave_dashboard():
    from flask_socketio import leave_room
    leave_room("dashboard")


def broadcast_device_update(device_id, device_name, action, new_status):
    """Broadcast device status change to all dashboard clients."""
    socketio.emit("device_status_changed", {
        "device_id": device_id,
        "device_name": device_name,
        "action": action,
        "new_status": new_status,
        "timestamp": __import__("datetime").datetime.now().isoformat(),
    }, room="dashboard")


# ---------------------------------------------------------------------------
# Helper: row -> dict
# ---------------------------------------------------------------------------
def row_to_dict(row):
    return dict(row) if row else None


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MIN_PASSWORD_LENGTH = 8


def is_valid_email(email):
    return bool(email) and len(email) <= 254 and EMAIL_RE.match(email) is not None


# ---------------------------------------------------------------------------
# Login throttling: 10 failed attempts per IP+username per 15 minutes.
# In-memory, so it resets on restart; good enough for a single-process deploy.
# ---------------------------------------------------------------------------
LOGIN_WINDOW_SECONDS = 15 * 60
LOGIN_MAX_FAILURES = 10
_failed_logins = {}
_failed_logins_lock = threading.Lock()


def _login_key(username):
    return f"{request.remote_addr}|{username.lower()}"


def _recent_failures(key):
    cutoff = time.time() - LOGIN_WINDOW_SECONDS
    with _failed_logins_lock:
        attempts = [t for t in _failed_logins.get(key, []) if t > cutoff]
        if attempts:
            _failed_logins[key] = attempts
        else:
            _failed_logins.pop(key, None)
        return len(attempts)


def _record_failure(key):
    with _failed_logins_lock:
        _failed_logins.setdefault(key, []).append(time.time())


def _clear_failures(key):
    with _failed_logins_lock:
        _failed_logins.pop(key, None)


def is_staff(user):
    return user and user.get("role_name") in ("admin", "manager")


# ===========================================================================
# HEALTH CHECK ROUTE (Render / Cloud Monitoring)
# ===========================================================================
@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "ok",
        "service": "U3 Smart API",
        "websocket": True,
    })


# ===========================================================================
# AUTH ROUTES
# ===========================================================================
@app.route("/api/auth/register", methods=["POST"])
def register():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    username = data.get("username", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "")
    full_name = data.get("full_name", "").strip()

    if not username or not email or not password:
        conn.close()
        return jsonify({"error": "Username, email and password are required"}), 400
    if not is_valid_email(email):
        conn.close()
        return jsonify({"error": "Please enter a valid email address"}), 400
    if len(password) < MIN_PASSWORD_LENGTH:
        conn.close()
        return jsonify({"error": f"Password must be at least {MIN_PASSWORD_LENGTH} characters"}), 400

    # Check existing
    if cur.execute("SELECT id FROM users WHERE username = ?", (username,)).fetchone():
        conn.close()
        return jsonify({"error": "Username already taken"}), 409
    if cur.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone():
        conn.close()
        return jsonify({"error": "Email already registered"}), 409

    # Default role = user
    role_row = cur.execute("SELECT id FROM roles WHERE name = 'user'").fetchone()
    role_id = role_row["id"] if role_row else None

    pw_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cur.execute("""
        INSERT INTO users (username, email, password_hash, full_name, role_id)
        VALUES (?, ?, ?, ?, ?)
    """, (username, email, pw_hash, full_name, role_id))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()

    return jsonify({
        "message": "User registered successfully",
        "user_id": new_id,
    }), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        conn.close()
        return jsonify({"error": "Username and password are required"}), 400

    throttle_key = _login_key(username)
    if _recent_failures(throttle_key) >= LOGIN_MAX_FAILURES:
        conn.close()
        return jsonify({"error": "Too many failed attempts. Please wait 15 minutes and try again."}), 429

    cur.execute("""
        SELECT u.id, u.username, u.email, u.password_hash, u.full_name, u.role_id,
               u.is_active, COALESCE(r.name, 'user') AS role_name
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.id
        WHERE u.username = ? OR u.email = ?
    """, (username, username))
    row = cur.fetchone()
    conn.close()

    if not row:
        _record_failure(throttle_key)
        return jsonify({"error": "Invalid credentials"}), 401
    user = dict(row)

    if not bcrypt.checkpw(password.encode("utf-8"), user["password_hash"].encode("utf-8")):
        _record_failure(throttle_key)
        return jsonify({"error": "Invalid credentials"}), 401
    # Checked after the password so a disabled account can't be discovered without its password
    if not user["is_active"]:
        return jsonify({"error": "Account is disabled"}), 401
    _clear_failures(throttle_key)

    token = create_access_token(user["id"], user["username"], user["role_name"])
    return jsonify({
        "message": "Login successful",
        "access_token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
            "full_name": user["full_name"],
            "role": user["role_name"],
        },
    })


@app.route("/api/auth/me", methods=["GET"])
@require_auth
def me():
    return jsonify({"user": request.current_user})


# ===========================================================================
# USERS ROUTES (admin / manager)
# ===========================================================================
@app.route("/api/users", methods=["GET"])
@require_permission("users:read")
def list_users():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT u.id, u.username, u.email, u.full_name, u.role_id, u.is_active,
               u.created_at, u.updated_at, COALESCE(r.name, 'user') AS role_name,
               COALESCE(r.name, 'user') AS role
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.id
        ORDER BY u.id
    """)
    users = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"users": users})


@app.route("/api/users", methods=["POST"])
@require_permission("users:create")
def create_user():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    username = data.get("username", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "")
    full_name = data.get("full_name", "").strip()
    role_id = data.get("role_id")

    if not username or not email or not password:
        conn.close()
        return jsonify({"error": "Username, email and password are required"}), 400

    if cur.execute("SELECT id FROM users WHERE username = ?", (username,)).fetchone():
        conn.close()
        return jsonify({"error": "Username already taken"}), 409
    if cur.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone():
        conn.close()
        return jsonify({"error": "Email already registered"}), 409

    if not is_valid_email(email):
        conn.close()
        return jsonify({"error": "Please enter a valid email address"}), 400
    if len(password) < MIN_PASSWORD_LENGTH:
        conn.close()
        return jsonify({"error": f"Password must be at least {MIN_PASSWORD_LENGTH} characters"}), 400

    default_role = cur.execute("SELECT id FROM roles WHERE name = 'user'").fetchone()
    default_role_id = default_role["id"] if default_role else None
    if not role_id:
        role_id = default_role_id
    elif str(role_id) != str(default_role_id) and not user_has_permission(conn, request.current_user, "users:manage_roles"):
        conn.close()
        return jsonify({"error": "Assigning roles requires the users:manage_roles permission"}), 403

    pw_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cur.execute("""
        INSERT INTO users (username, email, password_hash, full_name, role_id)
        VALUES (?, ?, ?, ?, ?)
    """, (username, email, pw_hash, full_name, role_id))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"message": "User created", "user_id": new_id}), 201


@app.route("/api/users/<int:user_id>", methods=["PUT"])
@require_permission("users:update")
def update_user(user_id):
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}

    actor = request.current_user
    target = cur.execute("SELECT id, role_id FROM users WHERE id = ?", (user_id,)).fetchone()
    if not target:
        conn.close()
        return jsonify({"error": "User not found"}), 404
    role_changing = "role_id" in data and str(data["role_id"]) != str(target["role_id"])
    # Changing roles is a privilege-escalation path (a manager could otherwise make anyone,
    # including themselves, an admin), so it needs users:manage_roles, not just users:update.
    if role_changing and not user_has_permission(conn, actor, "users:manage_roles"):
        conn.close()
        return jsonify({"error": "Changing roles requires the users:manage_roles permission"}), 403
    if user_id == actor["id"] and role_changing:
        conn.close()
        return jsonify({"error": "You cannot change your own role"}), 400
    if user_id == actor["id"] and "is_active" in data and not data["is_active"]:
        conn.close()
        return jsonify({"error": "You cannot disable your own account"}), 400
    if "email" in data and not is_valid_email((data.get("email") or "").strip()):
        conn.close()
        return jsonify({"error": "Please enter a valid email address"}), 400
    if data.get("password") and len(data["password"]) < MIN_PASSWORD_LENGTH:
        conn.close()
        return jsonify({"error": f"Password must be at least {MIN_PASSWORD_LENGTH} characters"}), 400

    fields = []
    values = []
    for col in ("username", "email", "full_name", "role_id", "is_active"):
        if col in data:
            fields.append(f"{col} = ?")
            values.append(data[col])
    if "password" in data and data["password"]:
        fields.append("password_hash = ?")
        values.append(bcrypt.hashpw(data["password"].encode("utf-8"), bcrypt.gensalt()).decode("utf-8"))

    if not fields:
        conn.close()
        return jsonify({"error": "No fields to update"}), 400

    fields.append("updated_at = CURRENT_TIMESTAMP")
    values.append(user_id)
    sql = f"UPDATE users SET {', '.join(fields)} WHERE id = ?"
    cur.execute(sql, values)
    conn.commit()
    conn.close()
    return jsonify({"message": "User updated"})


@app.route("/api/users/<int:user_id>", methods=["DELETE"])
@require_permission("users:delete")
def delete_user(user_id):
    if user_id == request.current_user["id"]:
        return jsonify({"error": "You cannot delete your own account"}), 400
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("UPDATE devices SET owner_id = NULL WHERE owner_id = ?", (user_id,))
    cur.execute("UPDATE device_logs SET user_id = NULL WHERE user_id = ?", (user_id,))
    cur.execute("UPDATE blog_posts SET author_id = NULL WHERE author_id = ?", (user_id,))
    cur.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "User deleted"})


@app.route("/api/roles", methods=["GET"])
@require_permission("users:read")
def list_roles():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM roles ORDER BY id")
    roles = []
    for r in cur.fetchall():
        role_dict = dict(r)
        perm_rows = cur.execute("""
            SELECT p.name FROM permissions p
            JOIN role_permissions rp ON p.id = rp.permission_id
            WHERE rp.role_id = ?
            ORDER BY p.module, p.action
        """, (r["id"],)).fetchall()
        role_dict["permissions"] = [p["name"] for p in perm_rows]
        roles.append(role_dict)
    conn.close()
    return jsonify({"roles": roles})


@app.route("/api/permissions", methods=["GET"])
@require_permission("users:read")
def list_permissions():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM permissions ORDER BY module, action")
    perms = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"permissions": perms})


@app.route("/api/roles/<int:role_id>/permissions", methods=["PUT"])
@require_permission("users:manage_roles")
def update_role_permissions(role_id):
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    perm_names = data.get("permissions", [])

    cur.execute("DELETE FROM role_permissions WHERE role_id = ?", (role_id,))
    for name in perm_names:
        row = cur.execute("SELECT id FROM permissions WHERE name = ?", (name,)).fetchone()
        if row:
            cur.execute(
                "INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)",
                (role_id, row["id"]),
            )
    conn.commit()
    conn.close()
    return jsonify({"message": "Role permissions updated"})


# ===========================================================================
# DEVICES ROUTES
# ===========================================================================
@app.route("/api/public/devices", methods=["GET"])
def list_public_devices():
    """Public product/category catalog (excludes private owner info)."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT id, name, category, brand, model, description, price, status, is_smart_home, image_url
        FROM devices
        WHERE is_smart_home = 1
        ORDER BY id
    """)
    devices = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"devices": devices})


@app.route("/api/devices", methods=["GET"])
@require_permission("devices:read")
def list_devices():
    conn = get_connection()
    cur = conn.cursor()
    user = request.current_user
    # Non-admin users see their own devices plus shared/unassigned demo devices
    if user["role_name"] in ("admin", "manager"):
        cur.execute("""
            SELECT d.*, u.username AS owner_name
            FROM devices d
            LEFT JOIN users u ON d.owner_id = u.id
            ORDER BY d.id
        """)
    else:
        cur.execute("""
            SELECT d.*, u.username AS owner_name
            FROM devices d
            LEFT JOIN users u ON d.owner_id = u.id
            WHERE d.owner_id = ? OR d.owner_id IS NULL
            ORDER BY d.id
        """, (user["id"],))
    devices = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"devices": devices})


@app.route("/api/devices", methods=["POST"])
@require_permission("devices:create")
def create_device():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    category = (data.get("category") or "").strip()
    if not name or not category:
        conn.close()
        return jsonify({"error": "Device name and category are required"}), 400
    owner_id = data.get("owner_id")
    if owner_id is None and request.current_user["role_name"] not in ("admin", "manager"):
        owner_id = request.current_user["id"]
    cur.execute("""
        INSERT INTO devices (name, category, brand, model, description, price,
                             status, location, owner_id, is_smart_home, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        name,
        category,
        data.get("brand"),
        data.get("model"),
        data.get("description"),
        data.get("price", 0),
        data.get("status", "offline"),
        data.get("location"),
        owner_id,
        data.get("is_smart_home", 1),
        data.get("image_url"),
    ))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"message": "Device created", "device_id": new_id}), 201


@app.route("/api/devices/<int:device_id>", methods=["GET"])
@require_permission("devices:read")
def get_device(device_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM devices WHERE id = ?", (device_id,))
    row = cur.fetchone()
    conn.close()
    user = request.current_user
    # Customers may only see their own (or shared) devices; 404 rather than 403 to avoid leaking IDs
    if not row or (not is_staff(user) and row["owner_id"] not in (None, user["id"])):
        return jsonify({"error": "Device not found"}), 404
    return jsonify(dict(row))


@app.route("/api/devices/<int:device_id>", methods=["PUT"])
@require_permission("devices:update")
def update_device(device_id):
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    fields = []
    values = []
    for col in ("name", "category", "brand", "model", "description", "price",
                "status", "location", "owner_id", "is_smart_home", "image_url"):
        if col in data:
            fields.append(f"{col} = ?")
            values.append(data[col])
    if not fields:
        conn.close()
        return jsonify({"error": "No fields to update"}), 400
    fields.append("updated_at = CURRENT_TIMESTAMP")
    values.append(device_id)
    cur.execute(f"UPDATE devices SET {', '.join(fields)} WHERE id = ?", values)
    conn.commit()
    conn.close()
    return jsonify({"message": "Device updated"})


@app.route("/api/devices/<int:device_id>", methods=["DELETE"])
@require_permission("devices:delete")
def delete_device(device_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM devices WHERE id = ?", (device_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Device deleted"})


@app.route("/api/devices/<int:device_id>/control", methods=["POST"])
@require_permission("devices:control")
def control_device(device_id):
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    action = data.get("action")  # on / off / status / toggle
    details = data.get("details", "")

    if not action:
        conn.close()
        return jsonify({"error": "Action is required"}), 400

    cur.execute("SELECT name, owner_id, status FROM devices WHERE id = ?", (device_id,))
    dev = cur.fetchone()
    if not dev:
        conn.close()
        return jsonify({"error": "Device not found"}), 404

    user = request.current_user
    if (
        user["role_name"] not in ("admin", "manager")
        and dev["owner_id"] is not None
        and dev["owner_id"] != user["id"]
    ):
        conn.close()
        return jsonify({"error": "You do not own this device"}), 403

    current_status = dev["status"]
    new_status = current_status
    if action == "on":
        new_status = "online"
    elif action == "off":
        new_status = "offline"
    elif action == "toggle":
        new_status = "online" if current_status == "offline" else "offline"
    elif action == "status":
        new_status = current_status
    else:
        conn.close()
        return jsonify({"error": "Invalid action"}), 400

    cur.execute("UPDATE devices SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (new_status, device_id))
    cur.execute("""
        INSERT INTO device_logs (device_id, user_id, action, details)
        VALUES (?, ?, ?, ?)
    """, (device_id, user["id"], action, details))
    conn.commit()

    # Broadcast real-time device status change to dashboard clients
    if new_status != current_status:
        broadcast_device_update(device_id, dev["name"], action, new_status)

    conn.close()
    return jsonify({"message": f"Device {action}", "device_id": device_id, "status": new_status})


# ===========================================================================
# DASHBOARD ROUTES
# ===========================================================================
@app.route("/api/dashboard/stats", methods=["GET"])
@require_permission("dashboard:read")
def dashboard_stats():
    conn = get_connection()
    cur = conn.cursor()
    user = request.current_user

    total_devices = cur.execute("SELECT COUNT(*) FROM devices").fetchone()[0]
    online_devices = cur.execute("SELECT COUNT(*) FROM devices WHERE status = 'online'").fetchone()[0]
    offline_devices = cur.execute("SELECT COUNT(*) FROM devices WHERE status = 'offline'").fetchone()[0]
    total_users = cur.execute("SELECT COUNT(*) FROM users").fetchone()[0]

    # If not admin/manager, scope to user's own devices (plus shared demo devices)
    if user["role_name"] not in ("admin", "manager"):
        total_devices = cur.execute("SELECT COUNT(*) FROM devices WHERE owner_id = ? OR owner_id IS NULL", (user["id"],)).fetchone()[0]
        online_devices = cur.execute("SELECT COUNT(*) FROM devices WHERE (owner_id = ? OR owner_id IS NULL) AND status = 'online'", (user["id"],)).fetchone()[0]
        offline_devices = cur.execute("SELECT COUNT(*) FROM devices WHERE (owner_id = ? OR owner_id IS NULL) AND status = 'offline'", (user["id"],)).fetchone()[0]
        recent_logs = cur.execute("""
            SELECT dl.id, dl.action, dl.created_at, d.name AS device_name, u.username AS user_name
            FROM device_logs dl
            JOIN devices d ON dl.device_id = d.id
            LEFT JOIN users u ON dl.user_id = u.id
            WHERE d.owner_id = ? OR d.owner_id IS NULL
            ORDER BY dl.created_at DESC
            LIMIT 10
        """, (user["id"],)).fetchall()
    else:
        recent_logs = cur.execute("""
            SELECT dl.id, dl.action, dl.created_at, d.name AS device_name, u.username AS user_name
            FROM device_logs dl
            JOIN devices d ON dl.device_id = d.id
            LEFT JOIN users u ON dl.user_id = u.id
            ORDER BY dl.created_at DESC
            LIMIT 10
        """).fetchall()

    conn.close()
    return jsonify({
        "total_devices": total_devices,
        "online_devices": online_devices,
        "offline_devices": offline_devices,
        "total_users": total_users,
        "recent_logs": [dict(r) for r in recent_logs],
    })


# ===========================================================================
# LOGS ROUTES
# ===========================================================================
@app.route("/api/logs", methods=["GET"])
@require_permission("logs:read")
def list_logs():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT dl.id, dl.action, dl.details, dl.created_at,
               d.name AS device_name, u.username AS user_name
        FROM device_logs dl
        JOIN devices d ON dl.device_id = d.id
        LEFT JOIN users u ON dl.user_id = u.id
        ORDER BY dl.created_at DESC
        LIMIT 100
    """)
    logs = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"logs": logs})


# ===========================================================================
# SETTINGS ROUTES
# ===========================================================================
@app.route("/api/settings", methods=["GET"])
@require_permission("settings:read")
def get_settings():
    return jsonify({
        "site_name": "U3 Smart",
        "company_tagline": "Architectural Smart Living, Perfected.",
        "maintenance_mode": False,
    })


@app.route("/api/settings", methods=["PUT"])
@require_permission("settings:update")
def update_settings():
    # In a real app this would write to a config table / env file
    return jsonify({"message": "Settings updated"})


# ===========================================================================
# SERVICES ROUTES (Public + Admin)
# ===========================================================================
@app.route("/api/services", methods=["GET"])
def list_services():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM services ORDER BY is_featured DESC, id")
    services = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"services": services})


@app.route("/api/services", methods=["POST"])
@require_permission("services:create")
def create_service():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        conn.close()
        return jsonify({"error": "Service title is required"}), 400
    cur.execute("""
        INSERT INTO services (title, subtitle, description, icon, features, category, is_featured)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        title,
        data.get("subtitle"),
        data.get("description"),
        data.get("icon"),
        data.get("features"),
        data.get("category"),
        data.get("is_featured", 0),
    ))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"message": "Service created", "service_id": new_id}), 201


@app.route("/api/services/<int:service_id>", methods=["PUT"])
@require_permission("services:update")
def update_service(service_id):
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    fields = []
    values = []
    for col in ("title", "subtitle", "description", "icon", "features", "category", "is_featured"):
        if col in data:
            fields.append(f"{col} = ?")
            values.append(data[col])
    if not fields:
        conn.close()
        return jsonify({"error": "No fields to update"}), 400
    fields.append("updated_at = CURRENT_TIMESTAMP")
    values.append(service_id)
    cur.execute(f"UPDATE services SET {', '.join(fields)} WHERE id = ?", values)
    conn.commit()
    conn.close()
    return jsonify({"message": "Service updated"})


@app.route("/api/services/<int:service_id>", methods=["DELETE"])
@require_permission("services:delete")
def delete_service(service_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM services WHERE id = ?", (service_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Service deleted"})


# ===========================================================================
# INQUIRIES / QUOTE REQUESTS (Public create, Admin read)
# ===========================================================================
@app.route("/api/inquiries", methods=["POST"])
def create_inquiry():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    if not name or not email:
        conn.close()
        return jsonify({"error": "Name and email are required"}), 400
    cur.execute("""
        INSERT INTO inquiries (name, email, phone, company, service_interest, message)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        name,
        email,
        data.get("phone"),
        data.get("company"),
        data.get("service_interest"),
        data.get("message"),
    ))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"message": "Inquiry submitted", "inquiry_id": new_id}), 201


@app.route("/api/inquiries", methods=["GET"])
@require_permission("inquiries:read")
def list_inquiries():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM inquiries ORDER BY created_at DESC")
    inquiries = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"inquiries": inquiries})


@app.route("/api/inquiries/<int:inquiry_id>", methods=["PUT"])
@require_permission("inquiries:update")
def update_inquiry(inquiry_id):
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    fields = []
    values = []
    for col in ("status",):
        if col in data:
            fields.append(f"{col} = ?")
            values.append(data[col])
    if not fields:
        conn.close()
        return jsonify({"error": "No fields to update"}), 400
    fields.append("updated_at = CURRENT_TIMESTAMP")
    values.append(inquiry_id)
    cur.execute(f"UPDATE inquiries SET {', '.join(fields)} WHERE id = ?", values)
    conn.commit()
    conn.close()
    return jsonify({"message": "Inquiry updated"})


# ===========================================================================
# TESTIMONIALS (Public read, Admin write)
# ===========================================================================
@app.route("/api/testimonials", methods=["GET"])
def list_testimonials():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM testimonials WHERE is_featured = 1 ORDER BY id LIMIT 6")
    testimonials = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"testimonials": testimonials})


@app.route("/api/testimonials/all", methods=["GET"])
@require_permission("testimonials:read")
def list_all_testimonials():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM testimonials ORDER BY id")
    testimonials = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"testimonials": testimonials})


@app.route("/api/testimonials", methods=["POST"])
@require_permission("testimonials:create")
def create_testimonial():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    client_name = (data.get("client_name") or "").strip()
    content = (data.get("content") or "").strip()
    if not client_name or not content:
        conn.close()
        return jsonify({"error": "Client name and content are required"}), 400
    cur.execute("""
        INSERT INTO testimonials (client_name, client_company, client_role, content, rating, image_url, is_featured)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        client_name,
        data.get("client_company"),
        data.get("client_role"),
        content,
        data.get("rating", 5),
        data.get("image_url"),
        data.get("is_featured", 0),
    ))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"message": "Testimonial created", "testimonial_id": new_id}), 201


# ===========================================================================
# TEAM MEMBERS (Public read, Admin write)
# ===========================================================================
@app.route("/api/team", methods=["GET"])
def list_team():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM team_members WHERE is_featured = 1 ORDER BY id")
    team = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"team": team})


@app.route("/api/team/all", methods=["GET"])
@require_permission("team:read")
def list_all_team():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM team_members ORDER BY id")
    team = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"team": team})


@app.route("/api/team", methods=["POST"])
@require_permission("team:create")
def create_team_member():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    role = (data.get("role") or "").strip()
    if not name or not role:
        return jsonify({"error": "Name and role are required"}), 400
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO team_members (name, role, bio, image_url, email, phone, phone_secondary, whatsapp, linkedin_url, is_featured)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        name,
        role,
        (data.get("bio") or "").strip(),
        (data.get("image_url") or "/static/images/logo.svg").strip(),
        (data.get("email") or "").strip(),
        (data.get("phone") or "").strip(),
        (data.get("phone_secondary") or "").strip(),
        (data.get("whatsapp") or data.get("phone") or "").strip(),
        (data.get("linkedin_url") or "").strip(),
        1 if data.get("is_featured", 1) else 0,
    ))
    new_id = cur.lastrowid
    conn.commit()
    conn.close()
    return jsonify({"message": "Team member added", "member_id": new_id}), 201


@app.route("/api/team/<int:member_id>", methods=["PUT"])
@require_permission("team:update")
def update_team_member(member_id):
    data = request.get_json() or {}
    conn = get_connection()
    cur = conn.cursor()
    existing = cur.execute("SELECT * FROM team_members WHERE id = ?", (member_id,)).fetchone()
    if not existing:
        conn.close()
        return jsonify({"error": "Team member not found"}), 404

    name = (data.get("name", existing["name"]) or "").strip()
    role = (data.get("role", existing["role"]) or "").strip()
    if not name or not role:
        conn.close()
        return jsonify({"error": "Name and role are required"}), 400

    cur.execute("""
        UPDATE team_members
        SET name = ?, role = ?, bio = ?, email = ?, phone = ?, phone_secondary = ?, whatsapp = ?, linkedin_url = ?, is_featured = ?
        WHERE id = ?
    """, (
        name,
        role,
        (data.get("bio", existing["bio"]) or "").strip(),
        (data.get("email", existing["email"]) or "").strip(),
        (data.get("phone", existing["phone"]) or "").strip(),
        (data.get("phone_secondary", existing["phone_secondary"]) or "").strip(),
        (data.get("whatsapp", existing["whatsapp"]) or "").strip(),
        (data.get("linkedin_url", existing["linkedin_url"]) or "").strip(),
        1 if data.get("is_featured", existing["is_featured"]) else 0,
        member_id,
    ))
    conn.commit()
    conn.close()
    return jsonify({"message": "Team member updated"})


@app.route("/api/team/<int:member_id>", methods=["DELETE"])
@require_permission("team:delete")
def delete_team_member(member_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM team_members WHERE id = ?", (member_id,))
    deleted = cur.rowcount
    conn.commit()
    conn.close()
    if not deleted:
        return jsonify({"error": "Team member not found"}), 404
    return jsonify({"message": "Team member deleted"})


# ===========================================================================
# CASE STUDIES (Public read, Admin write)
# ===========================================================================
@app.route("/api/case-studies", methods=["GET"])
def list_case_studies():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT * FROM case_studies
        WHERE is_featured = 1
        ORDER BY CASE WHEN demo_url IS NOT NULL AND demo_url != '' THEN 0 ELSE 1 END, id
        LIMIT 6
    """)
    cases = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"case_studies": cases})


@app.route("/api/case-studies/all", methods=["GET"])
@require_permission("case_studies:read")
def list_all_case_studies():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM case_studies ORDER BY id")
    cases = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"case_studies": cases})


@app.route("/api/case-studies", methods=["POST"])
@require_permission("case_studies:create")
def create_case_study():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        conn.close()
        return jsonify({"error": "Title is required"}), 400
    cur.execute("""
        INSERT INTO case_studies (title, client_name, client_industry, challenge, solution, results, image_url, demo_url, is_featured)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        title,
        data.get("client_name"),
        data.get("client_industry"),
        data.get("challenge"),
        data.get("solution"),
        data.get("results"),
        data.get("image_url"),
        data.get("demo_url"),
        data.get("is_featured", 0),
    ))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"message": "Case study created", "case_study_id": new_id}), 201


# ===========================================================================
# BLOG POSTS (Public read published, Admin full)
# ===========================================================================
@app.route("/api/blog", methods=["GET"])
def list_blog():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT bp.id, bp.title, bp.slug, bp.excerpt, bp.featured_image,
               bp.created_at, bp.updated_at, u.username AS author_name
        FROM blog_posts bp
        LEFT JOIN users u ON bp.author_id = u.id
        WHERE bp.status = 'published'
        ORDER BY bp.created_at DESC
    """)
    posts = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"blog_posts": posts})


@app.route("/api/blog/<slug>", methods=["GET"])
def get_blog_post(slug):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT bp.id, bp.title, bp.slug, bp.excerpt, bp.content, bp.featured_image,
               bp.created_at, bp.updated_at, u.username AS author_name
        FROM blog_posts bp
        LEFT JOIN users u ON bp.author_id = u.id
        WHERE bp.slug = ? AND bp.status = 'published'
    """, (slug,))
    row = cur.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Post not found"}), 404
    return jsonify(dict(row))


@app.route("/api/blog/all", methods=["GET"])
@require_permission("blog:read")
def list_all_blog():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT bp.id, bp.title, bp.slug, bp.excerpt, bp.featured_image,
               bp.status, bp.created_at, bp.updated_at, u.username AS author_name
        FROM blog_posts bp
        LEFT JOIN users u ON bp.author_id = u.id
        ORDER BY bp.created_at DESC
    """)
    posts = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"blog_posts": posts})


@app.route("/api/blog", methods=["POST"])
@require_permission("blog:create")
def create_blog_post():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    slug = (data.get("slug") or "").strip()
    if not title or not slug:
        conn.close()
        return jsonify({"error": "Title and slug are required"}), 400
    if cur.execute("SELECT id FROM blog_posts WHERE slug = ?", (slug,)).fetchone():
        conn.close()
        return jsonify({"error": "Slug already exists"}), 409
    cur.execute("""
        INSERT INTO blog_posts (title, slug, excerpt, content, featured_image, author_id, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        title,
        slug,
        data.get("excerpt"),
        data.get("content"),
        data.get("featured_image"),
        data.get("author_id") or request.current_user["id"],
        data.get("status", "draft"),
    ))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"message": "Blog post created", "post_id": new_id}), 201


# ===========================================================================
# APPOINTMENTS ROUTES
# ===========================================================================
@app.route("/api/appointments", methods=["GET"])
@require_permission("appointments:read")
def list_appointments():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT * FROM appointments
        ORDER BY appointment_date DESC, appointment_time DESC
    """)
    appointments = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify({"appointments": appointments})


@app.route("/api/appointments", methods=["POST"])
def create_appointment():
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    customer_name = (data.get("customer_name") or "").strip()
    customer_email = (data.get("customer_email") or "").strip()
    service_type = (data.get("service_type") or "").strip()
    appointment_date = (data.get("appointment_date") or "").strip()
    appointment_time = (data.get("appointment_time") or "").strip()
    if not all([customer_name, customer_email, service_type, appointment_date, appointment_time]):
        conn.close()
        return jsonify({"error": "Name, email, service type, date, and time are required"}), 400
    cur.execute("""
        INSERT INTO appointments (customer_name, customer_email, customer_phone,
                                  service_type, appointment_date, appointment_time,
                                  status, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        customer_name,
        customer_email,
        data.get("customer_phone"),
        service_type,
        appointment_date,
        appointment_time,
        "pending",
        data.get("notes"),
    ))
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"message": "Appointment booked", "appointment_id": new_id}), 201


@app.route("/api/appointments/<int:appointment_id>", methods=["PUT"])
@require_permission("appointments:update")
def update_appointment(appointment_id):
    conn = get_connection()
    cur = conn.cursor()
    data = request.get_json(silent=True) or {}
    fields = []
    values = []
    for col in ("status", "notes"):
        if col in data:
            fields.append(f"{col} = ?")
            values.append(data[col])
    if not fields:
        conn.close()
        return jsonify({"error": "No fields to update"}), 400
    fields.append("updated_at = CURRENT_TIMESTAMP")
    values.append(appointment_id)
    cur.execute(f"UPDATE appointments SET {', '.join(fields)} WHERE id = ?", values)
    conn.commit()
    conn.close()
    return jsonify({"message": "Appointment updated"})


@app.route("/api/appointments/<int:appointment_id>", methods=["DELETE"])
@require_permission("appointments:delete")
def delete_appointment(appointment_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM appointments WHERE id = ?", (appointment_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Appointment deleted"})


# ===========================================================================
# SERVE FRONTEND (static files)
# ===========================================================================
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend")

@app.route("/")
def serve_index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/<path:page>.html")
def serve_page(page):
    allowed = ["index", "login", "register", "dashboard", "admin", "devices", "products",
               "about", "contact", "services", "case-studies", "team", "company",
               "support", "blog", "pricing", "privacy", "terms", "404", "appointments"]
    if page not in allowed:
        return serve_404()
    return send_from_directory(FRONTEND_DIR, f"{page}.html")


@app.route("/sitemap.xml")
def serve_sitemap():
    return send_from_directory(FRONTEND_DIR, "sitemap.xml", mimetype="application/xml")


@app.route("/robots.txt")
def serve_robots():
    return send_from_directory(FRONTEND_DIR, "robots.txt", mimetype="text/plain")


@app.errorhandler(404)
def serve_404(e=None):
    if request.path.startswith("/api/"):
        return jsonify({"error": "Endpoint not found"}), 404
    return send_from_directory(FRONTEND_DIR, "404.html"), 404


@app.route("/static/<path:filename>")
@app.route("/assets/<path:filename>")
def serve_static(filename):
    return send_from_directory(os.path.join(FRONTEND_DIR, "assets"), filename)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "").lower() in ("1", "true", "yes")
    socketio.run(app, host="0.0.0.0", port=port, debug=debug, allow_unsafe_werkzeug=True)
