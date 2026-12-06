"""
Database module for IoT Smart Home Company website.
Handles SQLite connection, schema initialization, and seed data.
"""
import sqlite3
import os
from datetime import datetime

DATABASE_PATH = os.path.join(os.path.dirname(__file__), "..", "database", "iot_company.db")


def get_connection():
    """Return a SQLite connection with row factory enabled."""
    os.makedirs(os.path.dirname(DATABASE_PATH), exist_ok=True)
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_database():
    """Create tables and seed default data."""
    conn = get_connection()
    cur = conn.cursor()

    # -------------------------------------------------
    # Roles table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS roles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            description TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # -------------------------------------------------
    # Permissions table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS permissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            description TEXT,
            module TEXT NOT NULL,
            action TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # -------------------------------------------------
    # Role -> Permission mapping
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS role_permissions (
            role_id INTEGER NOT NULL,
            permission_id INTEGER NOT NULL,
            PRIMARY KEY (role_id, permission_id),
            FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
            FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
        )
    """)

    # -------------------------------------------------
    # Users table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            full_name TEXT,
            role_id INTEGER,
            is_active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (role_id) REFERENCES roles(id)
        )
    """)

    # -------------------------------------------------
    # IoT Devices / Products table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS devices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            brand TEXT,
            model TEXT,
            description TEXT,
            price REAL DEFAULT 0,
            status TEXT DEFAULT 'offline',        -- online / offline / maintenance
            location TEXT,
            owner_id INTEGER,
            is_smart_home INTEGER DEFAULT 1,
            image_url TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (owner_id) REFERENCES users(id)
        )
    """)

    # -------------------------------------------------
    # Device control logs (audit trail)
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS device_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            device_id INTEGER NOT NULL,
            user_id INTEGER,
            action TEXT NOT NULL,
            details TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    conn.commit()

    # -------------------------------------------------
    # Seed default roles
    # -------------------------------------------------
    default_roles = [
        ("admin", "Full system access - can manage users, roles, devices, and settings"),
        ("manager", "Can manage users and devices, but cannot change system settings"),
        ("user", "Can view and control their own devices and profile"),
        ("viewer", "Read-only access to dashboard and devices"),
    ]
    for name, desc in default_roles:
        cur.execute("INSERT OR IGNORE INTO roles (name, description) VALUES (?, ?)", (name, desc))

    # -------------------------------------------------
    # Seed default permissions
    # -------------------------------------------------
    default_permissions = [
        # Users
        ("users:create", "Create new users", "users", "create"),
        ("users:read", "View user list", "users", "read"),
        ("users:update", "Edit user details", "users", "update"),
        ("users:delete", "Delete users", "users", "delete"),
        ("users:manage_roles", "Assign/change user roles", "users", "manage_roles"),
        # Devices
        ("devices:read", "View device list", "devices", "read"),
        ("devices:control", "Control devices (on/off, settings)", "devices", "control"),
        ("devices:create", "Add new devices", "devices", "create"),
        ("devices:update", "Edit device details", "devices", "update"),
        ("devices:delete", "Delete devices", "devices", "delete"),
        # Dashboard
        ("dashboard:read", "View dashboard statistics", "dashboard", "read"),
        # System
        ("settings:read", "View system settings", "settings", "read"),
        ("settings:update", "Update system settings", "settings", "update"),
        ("logs:read", "View activity logs", "logs", "read"),
    ]
    for name, desc, module, action in default_permissions:
        cur.execute(
            "INSERT OR IGNORE INTO permissions (name, description, module, action) VALUES (?, ?, ?, ?)",
            (name, desc, module, action),
        )

    # -------------------------------------------------
    # Map permissions to roles
    # -------------------------------------------------
    role_perm_map = {
        "admin": [
            "users:create", "users:read", "users:update", "users:delete", "users:manage_roles",
            "devices:read", "devices:control", "devices:create", "devices:update", "devices:delete",
            "dashboard:read",
            "settings:read", "settings:update", "logs:read",
        ],
        "manager": [
            "users:create", "users:read", "users:update",
            "devices:read", "devices:control", "devices:create", "devices:update",
            "dashboard:read",
            "settings:read", "logs:read",
        ],
        "user": [
            "devices:read", "devices:control",
            "dashboard:read",
        ],
        "viewer": [
            "devices:read",
            "dashboard:read",
        ],
    }

    for role_name, perms in role_perm_map.items():
        cur.execute("SELECT id FROM roles WHERE name = ?", (role_name,))
        role_row = cur.fetchone()
        if not role_row:
            continue
        role_id = role_row["id"]
        for perm_name in perms:
            cur.execute("SELECT id FROM permissions WHERE name = ?", (perm_name,))
            perm_row = cur.fetchone()
            if perm_row:
                cur.execute(
                    "INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)",
                    (role_id, perm_row["id"]),
                )

    # -------------------------------------------------
    # Seed default admin user
    # -------------------------------------------------
    import bcrypt
    admin_pw = bcrypt.hashpw("admin123".encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cur.execute(
        "INSERT OR IGNORE INTO users (username, email, password_hash, full_name, role_id) VALUES (?, ?, ?, ?, ?)",
        ("admin", "admin@iotsmarthome.com", admin_pw, "System Administrator",
         (cur.execute("SELECT id FROM roles WHERE name = 'admin'").fetchone()["id"])),
    )

    # -------------------------------------------------
    # Seed sample IoT devices
    # -------------------------------------------------
    sample_devices = [
        ("Smart Bulb Living Room", "lighting", "Philips", "Hue White", "Energy-efficient smart LED bulb with dimming and color temperature control.", 29.99, "online", "Living Room", None, 1, "/static/images/smart-bulb.jpg"),
        ("Smart Thermostat", "climate", "Nest", "Learning Thermostat 3rd Gen", "Auto-schedules temperature based on your habits and saves energy.", 149.99, "online", "Hallway", None, 1, "/static/images/thermostat.jpg"),
        ("Smart Door Lock", "security", "August", "Wi-Fi Smart Lock", "Lock and unlock your door from anywhere, grant access to guests.", 199.99, "online", "Front Door", None, 1, "/static/images/smart-lock.jpg"),
        ("Smart Security Camera", "security", "Arlo", "Pro 4 Spotlight", "2K HDR video with color night vision and integrated spotlight.", 179.99, "online", "Backyard", None, 1, "/static/images/camera.jpg"),
        ("Smart Plug", "power", "TP-Link", "Kasa Smart Plug", "Control any appliance remotely, set schedules and monitor energy use.", 19.99, "online", "Kitchen", None, 1, "/static/images/smart-plug.jpg"),
        ("Smart Speaker Hub", "entertainment", "Amazon", "Echo Dot 5th Gen", "Voice-controlled smart hub for all your IoT devices.", 49.99, "online", "Living Room", None, 1, "/static/images/speaker.jpg"),
    ]
    cur.execute("SELECT COUNT(*) FROM devices")
    count = cur.fetchone()[0]
    if count == 0:
        for d in sample_devices:
            cur.execute("""
                INSERT INTO devices (name, category, brand, model, description, price, status, location, owner_id, is_smart_home, image_url)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, d)

    conn.commit()
    conn.close()
    print("Database initialized successfully at", DATABASE_PATH)
