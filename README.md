# U3 Smart — Architectural Smart Living Website

A full-stack luxury architectural smart-living & IoT automation platform with an interactive showroom experience, customer control portal, admin panel, and role-based access control.

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** installed on Windows
- Devices on the same Wi-Fi network (for local network access)

### Run the Server
1. Open the project folder:
   ```
   C:\Users\R_D_designer\Desktop\OpenCode_Projects\project_test
   ```
2. Double-click **`Start Server.bat`**
   - Or run manually: `python run.py`
3. Wait for the message:
   ```
   Running on http://127.0.0.1:5000
   Running on http://192.168.25.97:5000
   mDNS registered: u3-smart.local -> 192.168.25.97:5000
   ```

### Access the Site
| Access Method | URL |
|-------------|-----|
| On this computer | http://127.0.0.1:5000 |
| Other devices on Wi-Fi | http://192.168.25.97:5000 |
| mDNS (local domain) | http://u3-smart.local:5000 |
| GitHub Pages (Static Demo Mode) | https://mohamed-u3.github.io/CompanySite/ |

### 🌐 Cloud Deployment (Option 2: GitHub Pages Frontend + Render Python Backend)

#### 1. GitHub Pages Frontend (`gh-pages` branch)
- A dedicated **`gh-pages`** branch holds **only** the compiled `frontend/` files (`index.html` at `/`, no `README.md`), kept in sync automatically via `.github/workflows/deploy-pages.yml`.
- On GitHub, open **Settings → Pages → Build and deployment**:
  - **Source:** `Deploy from a branch`
  - **Branch:** `gh-pages` / `/ (root)` → **Save**
- Live Frontend URL: **`https://mohamed-u3.github.io/CompanySite/`**

#### 2. Render.com Python + SQLite + WebSocket Backend (`render.yaml`)
1. Go to **[dashboard.render.com](https://dashboard.render.com) → New + → Blueprint** (or **Web Service**).
2. Connect your GitHub repository **`Mohamed-U3/CompanySite`** (select branch `Gemini-edit` or `master`).
3. Render automatically reads `render.yaml` (`u3-smart-api` free Python web service with WebSocket support) — click **Apply / Create Web Service**.
4. Once Render finishes deploying, copy your Render URL (e.g. `https://u3-smart-api.onrender.com`):
   - If your URL is `https://u3-smart-api.onrender.com`, it's **already pre-configured** in `frontend/assets/js/config.js`!
   - If Render assigns a suffix (e.g. `https://u3-smart-api-xxxx.onrender.com`), update `CLOUD_API_ORIGIN` in `frontend/assets/js/config.js`.

### Default Admin Login
- **Username:** `admin`
- **Password:** `admin123` locally, or the value of `ADMIN_PASSWORD` if set (see Security & Configuration below)

---

## 🔒 Security & Configuration

| Environment variable | Purpose |
|----------------------|---------|
| `ADMIN_PASSWORD` | Password for the `admin` account when the database is first created. Falls back to `admin123` for local development only; `render.yaml` generates one automatically (see Render dashboard → Environment). |
| `JWT_SECRET_KEY` | Secret used to sign login tokens. **Always set this** outside local development. |
| `FLASK_DEBUG` | Set to `1` to enable debug mode and auto-reload. Off by default because the Werkzeug debugger can run code and the server listens on your whole network. |

Built-in protections:
- All API data is HTML-escaped (`esc()` in `app.js`) before it is rendered, so public form submissions cannot inject scripts into the admin panel.
- Logins are throttled to 10 failed attempts per IP + username every 15 minutes.
- Passwords must be at least 8 characters; changing a user's role requires the `users:manage_roles` permission; users cannot delete, disable or re-role themselves.
- The cloud API address is read only from `frontend/assets/js/config.js`.

---

## 📋 Features

### Public Website
- **Homepage** — Company hero, features, featured products
- **Products** — Browse IoT devices (lighting, climate, security, power, entertainment)
- **About** — Company mission and services
- **Contact** — Contact form

### Customer Dashboard (`/dashboard.html`)
- View device statistics (total, online, offline)
- Quick controls to turn devices on/off
- Recent activity logs
- User profile info

### Device Management (`/devices.html`)
- View all devices (or your own if not admin)
- Add new devices
- Edit device details (name, category, brand, model, price, location, status)
- Delete devices
- Control individual devices (on/off/toggle)

### Admin Panel (`/admin.html`)
- **User Management** — Create, edit, disable, delete users
- **Roles & Permissions** — View roles, assign permissions to roles
- **Activity Logs** — View device control audit trail

---

## 🔐 User Roles & Permissions

Four built-in roles with granular permissions:

| Role | Description | Key Permissions |
|------|-------------|-----------------|
| **Admin** | Full system access | All permissions (users, devices, settings, logs) |
| **Manager** | Operational management | Users (create/read/update), devices (all), dashboard, logs |
| **User** | Customer access | View/control own devices, dashboard |
| **Viewer** | Read-only access | View devices, dashboard |

### Permission List
| Permission | Module | Action |
|------------|--------|--------|
| `users:create` | users | create |
| `users:read` | users | read |
| `users:update` | users | update |
| `users:delete` | users | delete |
| `users:manage_roles` | users | manage_roles |
| `devices:read` | devices | read |
| `devices:control` | devices | control |
| `devices:create` | devices | create |
| `devices:update` | devices | update |
| `devices:delete` | devices | delete |
| `dashboard:read` | dashboard | read |
| `settings:read` | settings | read |
| `settings:update` | settings | update |
| `logs:read` | logs | read |

---

## 📁 Project Structure

```
project_test/
├── Start Server.bat          # Double-click to start the server
├── run.py                    # Python entry point (starts Flask + mDNS)
├── backend/
│   ├── app.py                # Flask application + API routes
│   ├── auth.py               # JWT authentication + RBAC decorators
│   ├── database.py           # SQLite schema + seed data
│   ├── mdns.py               # mDNS local network discovery
│   └── requirements.txt      # Python dependencies
├── database/
│   └── iot_company.db        # SQLite database (auto-created)
├── frontend/
│   ├── index.html            # Homepage
│   ├── login.html            # Customer login
│   ├── register.html         # Customer registration
│   ├── dashboard.html        # Customer dashboard
│   ├── devices.html          # Device management
│   ├── admin.html            # Admin panel
│   ├── products.html         # Product catalog
│   ├── about.html            # About page
│   ├── contact.html          # Contact page
│   └── assets/
│       ├── css/style.css     # Custom styles
│       └── js/api.js         # API client (fetch + JWT)
└── docs/                     # Documentation (this folder)
    ├── API.md
    ├── USER_GUIDE.md
    ├── ADMIN_GUIDE.md
    └── DEVELOPER.md
```

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| Backend | Python 3.14 + Flask 3.0 |
| Database | SQLite (file-based, no server needed) |
| Auth | PyJWT (JSON Web Tokens) + bcrypt password hashing |
| CORS | Flask-CORS |
| mDNS | zeroconf (local `.local` domain) |
| Frontend | HTML5 + Tailwind CSS (CDN) + vanilla JavaScript |
| Styling | Custom CSS (`style.css`) |

---

## 📡 API Reference

Base URL: `http://localhost:5000/api`

All protected endpoints require a Bearer token in the `Authorization` header.

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/login` | Login, returns access token | No |
| POST | `/auth/register` | Register new customer | No |
| GET | `/auth/me` | Get current user info | Yes |

### Users (Admin/Manager)
| Method | Endpoint | Description | Permission |
|--------|----------|-------------|------------|
| GET | `/users` | List all users | `users:read` |
| POST | `/users` | Create new user | `users:create` |
| PUT | `/users/<id>` | Update user | `users:update` |
| DELETE | `/users/<id>` | Delete user | `users:delete` |

### Roles & Permissions
| Method | Endpoint | Description | Permission |
|--------|----------|-------------|------------|
| GET | `/roles` | List all roles | `users:read` |
| GET | `/permissions` | List all permissions | `users:read` |
| PUT | `/roles/<id>/permissions` | Update role permissions | `users:manage_roles` |

### Devices
| Method | Endpoint | Description | Permission |
|--------|----------|-------------|------------|
| GET | `/devices` | List devices | `devices:read` |
| POST | `/devices` | Create device | `devices:create` |
| GET | `/devices/<id>` | Get device | `devices:read` |
| PUT | `/devices/<id>` | Update device | `devices:update` |
| DELETE | `/devices/<id>` | Delete device | `devices:delete` |
| POST | `/devices/<id>/control` | Control device (on/off/toggle) | `devices:control` |

### Dashboard & Logs
| Method | Endpoint | Description | Permission |
|--------|----------|-------------|------------|
| GET | `/dashboard/stats` | Device statistics | `dashboard:read` |
| GET | `/logs` | Activity audit log | `logs:read` |
| GET | `/settings` | System settings | `settings:read` |
| PUT | `/settings` | Update settings | `settings:update` |

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| `python` not recognized | Install Python from https://python.org and add it to PATH |
| Port 5000 already in use | Close other apps using port 5000, or change the port in `run.py` |
| Other devices can't connect | Check Windows Firewall — allow inbound TCP port 5000 |
| `.local` domain not resolving | Install Bonjour Print Services (Windows) or ensure mDNS is enabled |
| Login fails | Use `admin` / `admin123` for default admin account |
| Database locked | Close any other running server instances |

---

## 📞 Support

For issues or custom development requests, contact:
- **Email:** support@iotsmarthome.example
- **Phone:** +1 (555) 010-2030

---
