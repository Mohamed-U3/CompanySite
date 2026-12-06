# IoT Smart Home Company

Welcome to the documentation for the **IoT Smart Home Company Website** — a full-stack company website for selling IoT devices and smart home implementation services.

## 🚀 What This Is

A complete Python Flask web application with:

- **Public website** — Homepage, products, about, contact
- **Customer dashboard** — View and control your smart home devices
- **Device management** — Add, edit, delete, and control IoT devices
- **Admin panel** — Manage users, roles, permissions, and view activity logs
- **Role-Based Access Control (RBAC)** — Granular permissions per role
- **mDNS support** — Access via `http://iot-smart-home.local:5000` on your local network

## 📖 Documentation

| Guide | Who It's For | What's Inside |
|-------|--------------|---------------|
| [**User Guide**](USER_GUIDE.md) | Customers & end users | Login, dashboard, device control, account management |
| [**Admin Guide**](ADMIN_GUIDE.md) | Administrators & managers | User management, roles & permissions, activity logs |
| [**Developer Guide**](DEVELOPER.md) | Developers | Architecture, code structure, database schema, security |
| [**API Reference**](API.md) | Developers & integrators | All REST endpoints, request/response examples, error codes |

## 🚀 Quick Start

### 1. Start the Server

Double-click **`Start Server.bat`** in the project folder, or run:

```powershell
cd C:\Users\R_D_designer\Desktop\OpenCode_Projects\project_test
python run.py
```

### 2. Open the Website

| Access Method | URL |
|---------------|-----|
| On this computer | http://127.0.0.1:5000 |
| Other devices on Wi-Fi | http://192.168.25.97:5000 |
| mDNS local domain | http://iot-smart-home.local:5000 |

### 3. Default Admin Login

- **Username:** `admin`
- **Password:** `admin123`

---

## 🛠️ Building This Documentation Site

This documentation is built with **[MkDocs](https://www.mkdocs.org/)** using the [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/) theme.

### Install MkDocs

```powershell
pip install mkdocs mkdocs-material
```

### Serve the Documentation Locally

```powershell
cd C:\Users\R_D_designer\Desktop\OpenCode_Projects\project_test
mkdocs serve
```

Then open: **http://127.0.0.1:8000**

### Build Static HTML

```powershell
mkdocs build
```

Output goes to the `site/` folder.

---

## 📁 Project Structure

```
project_test/
├── mkdocs.yml              # MkDocs configuration
├── Start Server.bat        # Double-click to start the web server
├── run.py                  # Flask + mDNS entry point
├── README.md               # Project overview
├── backend/
│   ├── app.py              # Flask routes & API
│   ├── auth.py             # JWT auth + RBAC decorators
│   ├── database.py         # SQLite schema & seed data
│   ├── mdns.py             # mDNS (.local domain) advertisement
│   └── requirements.txt    # Python dependencies
├── database/
│   └── iot_company.db      # SQLite database
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── devices.html
│   ├── admin.html
│   ├── products.html
│   ├── about.html
│   ├── contact.html
│   └── assets/
│       ├── css/style.css
│       └── js/api.js
└── docs/
    ├── index.md            # This file (MkDocs home)
    ├── API.md              # API reference
    ├── USER_GUIDE.md       # Customer guide
    ├── ADMIN_GUIDE.md      # Admin guide
    └── DEVELOPER.md        # Developer guide
```

---

## 📞 Support

- **Email:** support@iotsmarthome.example
- **Phone:** +1 (555) 010-2030
