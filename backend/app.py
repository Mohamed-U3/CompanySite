"""
Main Flask application for the IoT Smart Home Company website.
Provides:
- Public pages (served by frontend)
- REST API for auth, users, devices, dashboard, admin
- JWT authentication + role-based access control
"""
import os
import bcrypt
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

from database import get_connection, init_database
from auth import (
    create_access_token, get_current_user, user_has_permission,
    require_auth, require_permission, SECRET_KEY,
)

app = Flask(__name__, static_folder=None)
app.config["JSON_SORT_KEYS"] = False
app.config["DB_CONN"] = get_connection
app.config["SECRET_KEY"] = SECRET_KEY

# Allow frontend (served separately) to call the API
CORS(app, supports_credentials=True)

# ---------------------------------------------------------------------------
# Initialize database on startup
# ---------------------------------------------------------------------------
with app.app_context():
    init_database()


# ---------------------------------------------------------------------------
# Helper: row -> dict
# ---------------------------------------------------------------------------
def row_to_dict(row):
    return dict(row) if row else None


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

    cur.execute("""
        SELECT u.id, u.username, u.email, u.password_hash, u.full_name, u.role_id,
               u.is_active, r.name AS role_name
        FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.username = ? OR u.email = ?
    """, (username, username))
    row = cur.fetchone()
    conn.close()

    if not row:
        return jsonify({"error": "Invalid credentials"}), 401
    user = dict(row)
    if not user["is_active"]:
        return jsonify({"error": "Account is disabled"}), 401

    if not bcrypt.checkpw(password.encode("utf-8"), user["password_hash"].encode("utf-8")):
        return jsonify({"error": "Invalid credentials"}), 401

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
               u.created_at, u.updated_at, r.name AS role_name
        FROM users u
        JOIN roles r ON u.role_id = r.id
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
    conn = get_connection()
    cur = conn.cursor()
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
    roles = [dict(r) for r in cur.fetchall()]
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
@app.route("/api/devices", methods=["GET"])
@require_permission("devices:read")
def list_devices():
    conn = get_connection()
    cur = conn.cursor()
    user = request.current_user
    # Non-admin users see only their own devices (or all if admin)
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
            WHERE d.owner_id = ?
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
    cur.execute("""
        INSERT INTO devices (name, category, brand, model, description, price,
                             status, location, owner_id, is_smart_home, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.get("name"),
        data.get("category"),
        data.get("brand"),
        data.get("model"),
        data.get("description"),
        data.get("price", 0),
        data.get("status", "offline"),
        data.get("location"),
        data.get("owner_id"),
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
    if not row:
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

    cur.execute("SELECT owner_id, status FROM devices WHERE id = ?", (device_id,))
    dev = cur.fetchone()
    if not dev:
        conn.close()
        return jsonify({"error": "Device not found"}), 404

    user = request.current_user
    if user["role_name"] not in ("admin", "manager") and dev["owner_id"] != user["id"]:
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

    # If not admin/manager, scope to user's own devices
    if user["role_name"] not in ("admin", "manager"):
        total_devices = cur.execute("SELECT COUNT(*) FROM devices WHERE owner_id = ?", (user["id"],)).fetchone()[0]
        online_devices = cur.execute("SELECT COUNT(*) FROM devices WHERE owner_id = ? AND status = 'online'", (user["id"],)).fetchone()[0]
        offline_devices = cur.execute("SELECT COUNT(*) FROM devices WHERE owner_id = ? AND status = 'offline'", (user["id"],)).fetchone()[0]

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
        "site_name": "IoT Smart Home Co.",
        "company_tagline": "Smart Living, Simplified.",
        "maintenance_mode": False,
    })


@app.route("/api/settings", methods=["PUT"])
@require_permission("settings:update")
def update_settings():
    # In a real app this would write to a config table / env file
    return jsonify({"message": "Settings updated"})


# ===========================================================================
# SERVE FRONTEND (static files)
# ===========================================================================
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend")

@app.route("/")
def serve_index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/<path:page>.html")
def serve_page(page):
    allowed = ["login", "register", "dashboard", "admin", "devices", "products", "about", "contact"]
    if page not in allowed:
        return jsonify({"error": "Page not found"}), 404
    return send_from_directory(FRONTEND_DIR, f"{page}.html")


@app.route("/static/<path:filename>")
def serve_static(filename):
    return send_from_directory(os.path.join(FRONTEND_DIR, "assets"), filename)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
