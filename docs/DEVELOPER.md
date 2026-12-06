# Developer Guide

IoT Smart Home Company Website — Architecture & Code Documentation

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (HTML/JS)                   │
│  /index.html  /login.html  /dashboard.html              │
│  /devices.html /admin.html /products.html               │
│  /about.html  /contact.html                             │
│  assets/css/style.css                                     │
│  assets/js/api.js                                         │
└─────────────────────────────────────────────────────────┘
                            │ HTTP/JSON + CORS
                            ▼
┌─────────────────────────────────────────────────────────┐
│                 Flask Backend (Python)                  │
│  run.py        → Entry point (starts Flask + mDNS)      │
│  app.py        → Flask app + all API routes             │
│  auth.py       → JWT auth + RBAC decorators             │
│  database.py   → SQLite schema + seed data              │
│  mdns.py       → zeroconf mDNS advertisement            │
└─────────────────────────────────────────────────────────┘
                            │ SQLite
                            ▼
┌─────────────────────────────────────────────────────────┐
│              database/iot_company.db                    │
│  Tables: roles, permissions, role_permissions,          │
│          users, devices, device_logs                    │
└─────────────────────────────────────────────────────────┘
```

---

## Backend Modules

### `run.py`
Entry point for the application.
- Installs Python dependencies from `requirements.txt`
- Adds `backend/` to `sys.path`
- Starts mDNS service advertisement
- Runs Flask development server on `0.0.0.0:5000`

### `app.py`
Flask application with all API routes:
- **Auth routes:** `/auth/login`, `/auth/register`, `/auth/me`
- **User routes:** `/users`, `/users/<id>`, `/roles`, `/permissions`, `/roles/<id>/permissions`
- **Device routes:** `/devices`, `/devices/<id>`, `/devices/<id>/control`
- **Dashboard/Logs/Settings:** `/dashboard/stats`, `/logs`, `/settings`
- **Frontend serving:** `/`, `/<page>.html`, `/static/<path>`

### `auth.py`
Authentication and authorization:
- `create_access_token()` — Generates JWT with user ID, username, role, expiry
- `decode_token()` — Validates and decodes JWT
- `get_current_user()` — Extracts user from request token
- `user_has_permission()` — Checks role-based permission
- `require_auth` — Decorator: requires valid login
- `require_permission(perm)` — Decorator: requires specific permission

### `database.py`
SQLite database management:
- `get_connection()` — Returns SQLite connection with row factory
- `init_database()` — Creates all tables and seeds default data
- **Tables:**
  - `roles` — Role definitions (admin, manager, user, viewer)
  - `permissions` — Permission definitions (name, module, action)
  - `role_permissions` — Many-to-many mapping
  - `users` — User accounts with password hashes
  - `devices` — IoT device inventory
  - `device_logs` — Audit trail of device actions

### `mdns.py`
mDNS service discovery:
- `start_mdns()` — Registers `_http._tcp.local.` service as `iot-smart-home.local`
- `stop_mdns()` — Unregisters on shutdown
- `get_local_ip()` — Detects the machine's LAN IP address

---

## Frontend Modules

### `assets/js/api.js`
API client wrapper:
- `api.get()`, `api.post()`, `api.put()`, `api.delete()`
- Automatically injects JWT Bearer token from `localStorage`
- Handles 401 responses by redirecting to `/login.html`

### Page Files
| File | Purpose |
|------|---------|
| `index.html` | Homepage with hero, features, product preview |
| `login.html` | Customer login form |
| `register.html` | Customer registration form |
| `dashboard.html` | Customer dashboard with stats and quick controls |
| `devices.html` | Device management (add/edit/delete/control) |
| `admin.html` | Admin panel (users, roles, logs) |
| `products.html` | Product catalog |
| `about.html` | Company information |
| `contact.html` | Contact form |

---

## Database Schema

```sql
-- Roles
CREATE TABLE roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Permissions
CREATE TABLE permissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    module TEXT NOT NULL,
    action TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Role → Permission mapping
CREATE TABLE role_permissions (
    role_id INTEGER NOT NULL,
    permission_id INTEGER NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id),
    FOREIGN KEY (permission_id) REFERENCES permissions(id)
);

-- Users
CREATE TABLE users (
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
);

-- Devices
CREATE TABLE devices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    description TEXT,
    price REAL DEFAULT 0,
    status TEXT DEFAULT 'offline',
    location TEXT,
    owner_id INTEGER,
    is_smart_home INTEGER DEFAULT 1,
    image_url TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- Device Logs (audit trail)
CREATE TABLE device_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id INTEGER NOT NULL,
    user_id INTEGER,
    action TEXT NOT NULL,
    details TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## Security Design

### Authentication
- Passwords hashed with **bcrypt** (salted)
- JWT access tokens with 7-day expiration
- Tokens stored in browser `localStorage`
- Token sent as `Authorization: Bearer <token>` header

### Authorization (RBAC)
- Every user has exactly one role
- Roles have many permissions
- Permission checked via `role_permissions` join table
- Route decorators enforce permissions before executing logic
- Users can only control their own devices (unless admin/manager)

### CORS
- Flask-CORS enabled with credentials support
- Allows frontend and backend on same origin

---

## Development

### Adding a New API Endpoint
1. Add a route function in `backend/app.py`
2. Apply `@require_permission("permission:name")` or `@require_auth`
3. Use `get_connection()` to access the database
4. Return JSON with `jsonify()`

### Adding a New Permission
1. Insert into `permissions` table (or add to seed data in `database.py`)
2. Assign to roles in `database.py` `role_perm_map`
3. Use in `@require_permission()` decorators

### Recreating the Database
Delete `database/iot_company.db` and restart the server. It will be reinitialized with seed data.

### Running in Debug Mode
`run.py` starts Flask with `debug=True`, which provides:
- Auto-reload on code changes
- Interactive debugger on errors

---

## Deployment Notes

### Local Network
- Server binds to `0.0.0.0` — accessible from all network interfaces
- mDNS advertises as `iot-smart-home.local`
- Allow TCP port 5000 in Windows Firewall for other devices

### Production Considerations
- Replace Flask dev server with Gunicorn/Waitress
- Change `JWT_SECRET_KEY` in `auth.py`
- Use HTTPS with a proper certificate
- Add rate limiting and input validation
- Use PostgreSQL/MySQL instead of SQLite for multiple concurrent users

---

## File List (Backend)

```
backend/
├── app.py         # Flask routes & frontend serving
├── auth.py        # JWT auth + RBAC
├── database.py    # SQLite schema & seeding
├── mdns.py        # mDNS advertisement
└── requirements.txt
```

---
