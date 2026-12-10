"""
Database module for U3 Smart website.
Handles SQLite connection, schema initialization, and seed data.
"""
import sqlite3
import os
from datetime import datetime

DATABASE_PATH = os.path.join(os.path.dirname(__file__), "..", "database", "iot_company.db")


def get_connection():
    """Return a SQLite connection with row factory enabled."""
    os.makedirs(os.path.dirname(DATABASE_PATH), exist_ok=True)
    conn = sqlite3.connect(DATABASE_PATH, timeout=15.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA busy_timeout = 15000")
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
            FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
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
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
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
        # Services
        ("services:read", "View service list", "services", "read"),
        ("services:create", "Create new services", "services", "create"),
        ("services:update", "Edit service details", "services", "update"),
        ("services:delete", "Delete services", "services", "delete"),
        # Inquiries
        ("inquiries:read", "View inquiry list", "inquiries", "read"),
        ("inquiries:update", "Update inquiry status", "inquiries", "update"),
        # Testimonials
        ("testimonials:read", "View testimonials", "testimonials", "read"),
        ("testimonials:create", "Create testimonials", "testimonials", "create"),
        ("testimonials:update", "Edit testimonials", "testimonials", "update"),
        ("testimonials:delete", "Delete testimonials", "testimonials", "delete"),
        # Team
        ("team:read", "View team members", "team", "read"),
        ("team:create", "Create team members", "team", "create"),
        ("team:update", "Edit team members", "team", "update"),
        ("team:delete", "Delete team members", "team", "delete"),
        # Case Studies
        ("case_studies:read", "View case studies", "case_studies", "read"),
        ("case_studies:create", "Create case studies", "case_studies", "create"),
        ("case_studies:update", "Edit case studies", "case_studies", "update"),
        ("case_studies:delete", "Delete case studies", "case_studies", "delete"),
        # Blog
        ("blog:read", "View blog posts", "blog", "read"),
        ("blog:create", "Create blog posts", "blog", "create"),
        ("blog:update", "Edit blog posts", "blog", "update"),
        ("blog:delete", "Delete blog posts", "blog", "delete"),
        # Appointments
        ("appointments:create", "Book appointments", "appointments", "create"),
        ("appointments:read", "View appointment list", "appointments", "read"),
        ("appointments:update", "Update appointment status", "appointments", "update"),
        ("appointments:delete", "Delete appointments", "appointments", "delete"),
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
            "services:read", "services:create", "services:update", "services:delete",
            "inquiries:read", "inquiries:update",
            "testimonials:read", "testimonials:create", "testimonials:update", "testimonials:delete",
            "team:read", "team:create", "team:update", "team:delete",
            "case_studies:read", "case_studies:create", "case_studies:update", "case_studies:delete",
            "blog:read", "blog:create", "blog:update", "blog:delete",
            "appointments:read", "appointments:create", "appointments:update", "appointments:delete",
            "dashboard:read",
            "settings:read", "settings:update", "logs:read",
        ],
        "manager": [
            "users:create", "users:read", "users:update",
            "devices:read", "devices:control", "devices:create", "devices:update",
            "services:read", "services:create", "services:update",
            "inquiries:read", "inquiries:update",
            "testimonials:read", "testimonials:create", "testimonials:update",
            "team:read", "team:create", "team:update",
            "case_studies:read", "case_studies:create", "case_studies:update",
            "blog:read", "blog:create", "blog:update",
            "dashboard:read",
            "settings:read", "logs:read",
            "appointments:read", "appointments:update",
        ],
        "user": [
            "devices:read", "devices:control",
            "dashboard:read",
            "appointments:create",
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
    # Set ADMIN_PASSWORD in the environment for any internet-facing deploy (render.yaml generates one).
    # The admin123 fallback is only meant for local development.
    initial_admin_password = os.environ.get("ADMIN_PASSWORD") or "admin123"
    admin_pw = bcrypt.hashpw(initial_admin_password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cur.execute(
        "INSERT OR IGNORE INTO users (username, email, password_hash, full_name, role_id) VALUES (?, ?, ?, ?, ?)",
        ("admin", "admin@u3smart.com", admin_pw, "U3 Smart Administrator",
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

    # -------------------------------------------------
    # Services table (IoT implementation services)
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS services (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            subtitle TEXT,
            description TEXT,
            icon TEXT,
            features TEXT,                          -- JSON array of feature strings
            category TEXT,                          -- implementation / consulting / development / maintenance
            is_featured INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # -------------------------------------------------
    # Inquiries / Quote requests table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS inquiries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT,
            company TEXT,
            service_interest TEXT,
            message TEXT,
            status TEXT DEFAULT 'new',              -- new / contacted / quoted / closed
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # -------------------------------------------------
    # Blog posts table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS blog_posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            excerpt TEXT,
            content TEXT,
            featured_image TEXT,
            author_id INTEGER,
            status TEXT DEFAULT 'draft',            -- draft / published
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
        )
    """)

    # -------------------------------------------------
    # Testimonials table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS testimonials (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            client_name TEXT NOT NULL,
            client_company TEXT,
            client_role TEXT,
            content TEXT NOT NULL,
            rating INTEGER DEFAULT 5,
            image_url TEXT,
            is_featured INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # -------------------------------------------------
    # Team members table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS team_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            bio TEXT,
            image_url TEXT,
            email TEXT,
            phone TEXT,
            phone_secondary TEXT,
            whatsapp TEXT,
            linkedin_url TEXT,
            is_featured INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    for col_stmt in [
        "ALTER TABLE team_members ADD COLUMN phone_secondary TEXT",
        "ALTER TABLE team_members ADD COLUMN whatsapp TEXT",
    ]:
        try:
            cur.execute(col_stmt)
        except sqlite3.OperationalError:
            pass

    # -------------------------------------------------
    # Case studies table
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS case_studies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            client_name TEXT,
            client_industry TEXT,
            challenge TEXT,
            solution TEXT,
            results TEXT,                           -- JSON array of result strings
            image_url TEXT,
            demo_url TEXT,
            is_featured INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    try:
        cur.execute("ALTER TABLE case_studies ADD COLUMN demo_url TEXT")
    except sqlite3.OperationalError:
        pass

    # -------------------------------------------------
    # Appointments table (Booking system)
    # -------------------------------------------------
    cur.execute("""
        CREATE TABLE IF NOT EXISTS appointments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT,
            service_type TEXT NOT NULL,
            appointment_date TEXT NOT NULL,
            appointment_time TEXT NOT NULL,
            status TEXT DEFAULT 'pending',            -- pending / confirmed / completed / cancelled
            notes TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # -------------------------------------------------
    # Seed sample services
    # -------------------------------------------------
    # Kept in sync with the static demo data in frontend/assets/js/demo-backend.js
    sample_services = [
        ("Smart Home Implementation", "Full-residence architectural integration",
         "Complete smart residence design and installation — circadian lighting, whisper-quiet climate, biometric security, and spatial audio unified under one U3 Smart console.",
         "🏠", '["Architectural blueprint design", "Flush keypad & sensor installation", "Local Matter/Thread integration", "White-glove training & handover"]',
         "implementation", 1),
        ("IoT Consulting", "Executive & architectural IoT strategy",
         "We partner with architects, developers, and enterprises to plan, specify, and deploy connected building systems that cut energy draw and elevate occupant comfort.",
         "📊", '["Master IoT specification", "Protocol & hardware selection", "Vendor & MEP coordination", "Energy ROI modeling"]',
         "consulting", 1),
        ("Custom IoT Development", "Bespoke firmware, apps & cloud",
         "Tailored embedded firmware, branded client apps, and resilient telemetry platforms engineered specifically for your hardware or commercial estate.",
         "💻", '["Embedded firmware engineering", "iOS, Android & web consoles", "Encrypted local/cloud APIs", "Automated fleet OTA updates"]',
         "development", 1),
        ("Maintenance & Support", "Proactive system stewardship",
         "Continuous health diagnostics, zero-downtime firmware care, and priority on-site engineering support to keep every room effortless.",
         "🔧", '["24/7 remote health telemetry", "Zero-downtime security updates", "Priority on-site dispatch", "Seasonal scene tuning"]',
         "maintenance", 0),
    ]
    cur.execute("SELECT COUNT(*) FROM services")
    count = cur.fetchone()[0]
    if count == 0:
        for s in sample_services:
            cur.execute("""
                INSERT INTO services (title, subtitle, description, icon, features, category, is_featured)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, s)

    # -------------------------------------------------
    # Seed sample testimonials
    # -------------------------------------------------
    sample_testimonials = [
        ("Sarah Chen", "GreenLeaf Executive Suites", "Workplace Director",
         "U3 Smart transformed our headquarters into a warm, effortlessly intelligent environment. Architectural lighting and climate automation alone cut our energy draw by 30%.",
         5, "/static/images/logo.svg", 1),
        ("Marcus Rodriguez", "Riverbend Atelier", "Operations Director",
         "The U3 Smart engineering team built a bespoke sensor and environmental network that monitors every zone in real time with zero visual clutter.",
         5, "/static/images/logo.svg", 1),
        ("Emily Watson", "Harborview Boutique Hotel", "General Manager",
         "From keyless suite entry to warm evening arrival scenes, U3 Smart delivered a five-star guest experience from day one.",
         5, "/static/images/logo.svg", 1),
    ]
    cur.execute("SELECT COUNT(*) FROM testimonials")
    count = cur.fetchone()[0]
    if count == 0:
        for t in sample_testimonials:
            cur.execute("""
                INSERT INTO testimonials (client_name, client_company, client_role, content, rating, image_url, is_featured)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, t)

    # -------------------------------------------------
    # Seed Co-Founders / Team Members
    # -------------------------------------------------
    sample_team = [
        (
            "Mohamed Yousry Ragab",
            "System Engineer, Co-Founder",
            "Co-Founder & System Engineer leading U3 Smart's embedded hardware, ESP32-C3 + SSR control modules, local Home Assistant architecture, and complete smart-home engineering.",
            "/static/images/logo.svg",
            "mmyrali1@gmail.com",
            "+201010148714",
            "",
            "+201010148714",
            1,
        ),
        (
            "Mohamed Mostafa",
            "Co-Founder, Fund Raising",
            "Co-Founder driving U3 Smart's fundraising, strategic partnerships, client growth, and international expansion across Egypt and Europe.",
            "/static/images/logo.svg",
            "",
            "+201092768930",
            "+33631444048",
            "+201092768930",
            1,
        ),
    ]
    cur.execute("SELECT COUNT(*) FROM team_members")
    count = cur.fetchone()[0]
    if count == 0:
        for tm in sample_team:
            cur.execute("""
                INSERT INTO team_members (name, role, bio, image_url, email, phone, phone_secondary, whatsapp, is_featured)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, tm)
    else:
        # Replace old placeholder team rows if still present in an existing local DB
        existing_names = {r["name"] for r in cur.execute("SELECT name FROM team_members").fetchall()}
        if existing_names.issubset({"David Park", "Lisa Nakamura", "Robert Kim"}):
            cur.execute("DELETE FROM team_members")
            for tm in sample_team:
                cur.execute("""
                    INSERT INTO team_members (name, role, bio, image_url, email, phone, phone_secondary, whatsapp, is_featured)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, tm)

    # -------------------------------------------------
    # Seed sample case studies
    # -------------------------------------------------
    # Kept in sync with the static demo data in frontend/assets/js/demo-backend.js
    sample_case_studies = [
        ("Penthouse Autonomous Living Suite", "Private Residence", "Luxury Residential",
         "Homeowner wanted effortless lighting, motorized drapery, audio, and security with zero visible wall clutter.",
         "Integrated brushed-brass keypads, concealed ceiling audio, and local Matter/Thread automation with 4 signature scenes.",
         '["100% local cloud-free privacy", "12ms instant scene transitions", "Seamless single-app family control"]',
         "/static/images/case-3.jpg", 1),
        ("Executive Headquarters Retrofit", "TechStart Studio", "Commercial Architecture",
         "Harsh fluorescent lighting and manual HVAC zones causing discomfort and high utility overhead.",
         "Deployed U3 Smart circadian luminaires, occupancy sensors, and zone climate automation unified under one glass console.",
         '["Energy consumption reduced 35%", "Adaptive circadian daylighting", "Single-pane remote facility control"]',
         "/static/images/case-1.jpg", 1),
        ("Climate-Critical Vault Telemetry", "ColdChain Logistics", "Precision Storage",
         "Zero real-time visibility into temperature and humidity drift across multi-zone vaults.",
         "Engineered a wireless industrial sensor mesh with instant anomaly alerts and automated compliance logs.",
         '["Zero thermal excursions", "Sub-second mobile & SMS alerts", "Automated audit compliance"]',
         "/static/images/case-2.jpg", 1),
    ]
    cur.execute("SELECT COUNT(*) FROM case_studies")
    count = cur.fetchone()[0]
    if count == 0:
        for cs in sample_case_studies:
            cur.execute("""
                INSERT INTO case_studies (title, client_name, client_industry, challenge, solution, results, image_url, is_featured)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, cs)

    # -------------------------------------------------
    # Seed sample appointments
    # -------------------------------------------------
    sample_appointments = [
        ("John Smith", "john.smith@email.com", "+1 (555) 123-4567", "Smart Home Implementation", "2026-12-15", "10:00", "pending", "Interested in full home automation for new house"),
        ("Sarah Johnson", "sarah.j@email.com", "+1 (555) 234-5678", "IoT Consulting", "2026-12-16", "14:30", "confirmed", "Office automation consultation"),
        ("Mike Chen", "mike.c@email.com", "+1 (555) 345-6789", "Custom IoT Development", "2026-12-17", "09:00", "pending", "Custom sensor system for warehouse"),
    ]
    cur.execute("SELECT COUNT(*) FROM appointments")
    count = cur.fetchone()[0]
    if count == 0:
        for a in sample_appointments:
            cur.execute("""
                INSERT INTO appointments (customer_name, customer_email, customer_phone, service_type, appointment_date, appointment_time, status, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, a)

    # -------------------------------------------------
    # Seed sample blog posts
    # -------------------------------------------------
    sample_blog_posts = [
        ("5 Smart Home Upgrades That Pay for Themselves", "5-smart-home-upgrades-roi",
         "Discover how smart thermostats, automated lighting, and power monitoring cut utility bills by up to 35%.",
         "Modern smart home devices do far more than add convenience—they actively reduce energy waste. Smart thermostats learn occupancy schedules, LED dimming scenes lower lighting draw, and smart plugs eliminate phantom loads across entertainment centers and kitchens.",
         "/static/images/favicon.svg", 1, "published"),
        ("Choosing Between Matter, Thread, Zigbee, and Wi-Fi", "matter-thread-zigbee-wifi-guide",
         "A practical breakdown of modern IoT protocols so your connected home or office stays fast, local, and future-proof.",
         "Protocol fragmentation used to be the biggest headache in IoT deployments. With Matter and Thread maturing alongside Zigbee and Wi-Fi, choosing the right mesh backbone ensures reliable device response times and seamless multi-vendor interoperability.",
         "/static/images/favicon.svg", 1, "published"),
        ("Securing Commercial IoT Networks in 2026", "securing-commercial-iot-networks",
         "Best practices for VLAN segmentation, firmware lifecycle management, and zero-trust device authentication.",
         "Every connected sensor is an endpoint on your network. Isolating IoT traffic on dedicated VLANs, enforcing encrypted MQTT/HTTPS transport, and scheduling automated firmware rollouts keep building automation resilient against cyber threats.",
         "/static/images/favicon.svg", 1, "published"),
    ]
    cur.execute("SELECT COUNT(*) FROM blog_posts")
    if cur.fetchone()[0] == 0:
        for bp in sample_blog_posts:
            cur.execute("""
                INSERT INTO blog_posts (title, slug, excerpt, content, featured_image, author_id, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, bp)

    # Refresh existing local seed text so rebrand shows immediately even on an existing DB
    old_service_defaults = {
        "Smart Home Implementation": "Complete smart home design and installation — lighting, climate, security, and entertainment systems unified under one dashboard.",
        "IoT Consulting": "We help businesses plan, architect, and deploy IoT solutions that reduce costs and improve operational efficiency.",
        "Custom IoT Development": "Tailored IoT firmware, mobile apps, and cloud platforms built for your specific business requirements.",
        "Maintenance & Support": "Proactive monitoring, firmware updates, and technical support to keep your smart systems running reliably.",
    }
    for title, subtitle, description, icon, features, category, _featured in sample_services:
        old_desc = old_service_defaults.get(title)
        if old_desc:
            cur.execute(
                "UPDATE services SET subtitle = ?, description = ?, features = ? WHERE title = ? AND description = ?",
                (subtitle, description, features, title, old_desc),
            )
    old_case_titles = {"Smart Office Retrofit": 1, "Warehouse Monitoring System": 2}
    for old_title, idx in old_case_titles.items():
        new = sample_case_studies[idx]
        cur.execute(
            """UPDATE case_studies SET title = ?, client_name = ?, client_industry = ?, challenge = ?,
               solution = ?, results = ? WHERE title = ?""",
            (new[0], new[1], new[2], new[3], new[4], new[5], old_title),
        )
    if not cur.execute("SELECT 1 FROM case_studies WHERE title = ?", (sample_case_studies[0][0],)).fetchone():
        cur.execute("""
            INSERT INTO case_studies (title, client_name, client_industry, challenge, solution, results, image_url, is_featured)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_case_studies[0])
    flagship_3d_url = "https://mohamedmostafa789.github.io/Smart-Home-3d-demo/"
    if not cur.execute("SELECT 1 FROM case_studies WHERE demo_url = ?", (flagship_3d_url,)).fetchone():
        cur.execute("""
            INSERT INTO case_studies (title, client_name, client_industry, challenge, solution, results, image_url, demo_url, is_featured)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            "8-Zone Smart Residence — Local Home Assistant & Fail-Safe Defiter System",
            "U3 Smart Flagship Residence",
            "Interactive 3D WebGL Twin",
            "Controlling 41 independent lighting circuits and dual CCTV feeds across 8 rooms with ~12ms local latency and 100% physical wall-switch reliability even when Wi-Fi or the server is powered off.",
            "Engineered per-room ESP32-C3 Mini + Solid-State Relay (SSR) modules wired in 2-Way Defiter (SPDT) circuits to manual wall switches, unified on a 100% local Home Assistant server across Phone, Wall Tablet, Smart TV, and Alexa — complete with a bilingual (EN/AR) 3D WebGL simulation.",
            '["8 smart rooms & 41 independent lighting relays", "100% Fail-Safe 2-Way Defiter manual wall switches", "~12ms local LAN control with zero cloud dependency", "5 control channels + live 3D WebGL digital twin"]',
            "/static/images/logo.svg",
            flagship_3d_url,
            1,
        ))
    cur.execute("UPDATE testimonials SET content = REPLACE(content, 'IoT Smart Home Co.', 'U3 Smart')")
    cur.execute("UPDATE team_members SET email = REPLACE(email, '@iotsmarthome.example', '@u3smart.com'), is_featured = 1")

    conn.commit()
    conn.close()
    print("Database initialized successfully at", DATABASE_PATH)
