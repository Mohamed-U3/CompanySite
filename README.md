<div align="center">

<!-- Hero Architectural Banner -->
<a href="https://mohamed-u3.github.io/CompanySite/" target="_blank">
  <img src="./docs/assets/readme-banner.svg" alt="U3 Smart — Architectural Smart Living & Multi-Floor 3D IoT Platform" width="100%" />
</a>

<br />
<br />

<!-- Official Emblem + Headline -->
<img src="./frontend/assets/images/logo.svg" alt="U3 Smart Logo" width="76" height="76" />

# U3 Smart — Architectural Smart Living

**Bespoke Multi-Floor Smart Residence Platform, Interactive WebGL 3D Configurator, Bilingual (EN / العربية RTL) Showcase & Full-Stack IoT Client Portal.**

<br />

<!-- Primary Action Buttons -->
<p>
  <a href="https://mohamed-u3.github.io/CompanySite/" target="_blank">
    <img src="https://img.shields.io/badge/🌐_LAUNCH_LIVE_WEBSITE-f59e0b?style=for-the-badge&logoColor=0b1120" alt="Launch Live Website" />
  </a>
  <a href="https://mohamed-u3.github.io/CompanySite/services.html#planner-3d" target="_blank">
    <img src="https://img.shields.io/badge/🏠_OPEN_3D_CONFIGURATOR-0ea5e9?style=for-the-badge&logoColor=ffffff" alt="Open 3D Configurator" />
  </a>
  <a href="https://mohamedmostafa789.github.io/Smart-Home-3d-demo/" target="_blank">
    <img src="https://img.shields.io/badge/🎮_3D_RESIDENCE_DEMO-10b981?style=for-the-badge&logoColor=ffffff" alt="Launch 3D Residence Demo" />
  </a>
  <a href="https://mohamed-u3.github.io/CompanySite/company.html" target="_blank">
    <img src="https://img.shields.io/badge/📖_ABOUT_U3_SMART-1e293b?style=for-the-badge&logoColor=fde68a" alt="About U3 Smart" />
  </a>
</p>

<!-- Tech Stack & Capabilities Badges -->
<p>
  <img src="https://img.shields.io/badge/WebGL1_3D-Zero_CDN_Engine-38bdf8?style=flat-square&logo=webgl&logoColor=white" alt="Pure WebGL1 3D Engine" />
  <img src="https://img.shields.io/badge/Languages-English_%7C_%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9_RTL-f59e0b?style=flat-square" alt="Bilingual English and Arabic RTL" />
  <img src="https://img.shields.io/badge/Backend-Python_3_%2B_Flask_3-0f172a?style=flat-square&logo=flask&logoColor=white" alt="Python Flask" />
  <img src="https://img.shields.io/badge/Database-SQLite_%2B_RBAC_%2B_JWT-0ea5e9?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite JWT RBAC" />
  <img src="https://img.shields.io/badge/Hosting-GitHub_Pages_%2B_Render-10b981?style=flat-square&logo=githubpages&logoColor=white" alt="GitHub Pages and Render" />
</p>

<!-- Quick Jump Bar -->
<p>
  <a href="#-live-visual-showcase">Showcase</a> •
  <a href="#-interactive-multi-floor-3d-configurator">3D Configurator</a> •
  <a href="#-key-platform-highlights">Features</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-cloud-deployment">Deploy</a> •
  <a href="#-meet-the-co-founders">Co-Founders</a>
</p>

</div>

---

## 🖼️ Live Visual Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://mohamed-u3.github.io/CompanySite/" target="_blank">
        <img src="./docs/screenshots/homepage-hero.png" alt="U3 Smart Homepage Hero — Architectural Warmth & Precision Cyan Theme" width="100%" />
      </a>
      <br />
      <strong>Architectural Hero &amp; Live Particle Mesh</strong><br />
      <sub>Theme Option 1 (Midnight Slate, Brushed Gold &amp; Precision Cyan) with 15 Residences Crafted, 35% Energy Saved &amp; Light/Dark toggle.</sub>
    </td>
    <td width="50%" align="center">
      <a href="https://mohamed-u3.github.io/CompanySite/services.html#planner-3d" target="_blank">
        <img src="./docs/screenshots/multifloor-3d-planner.png" alt="Interactive Multi-Floor 3D Smart Home Configurator" width="100%" />
      </a>
      <br />
      <strong>Multi-Floor 3D Smart Home Configurator</strong><br />
      <sub>Pure WebGL1 4-floor builder (B1 Underground, GF, 1F, 2F), up to 28 rooms, 120 lighting relays, 12 CCTV cameras &amp; live scenes.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://mohamed-u3.github.io/CompanySite/company.html" target="_blank">
        <img src="./docs/screenshots/about-client-guide.png" alt="Expanded Client-Focused About Us Page" width="100%" />
      </a>
      <br />
      <strong>Client-Focused Engineering Guide (About Us)</strong><br />
      <sub>Explains ~12ms local Home Assistant, 2-Way Defiter fail-safe switches, Wireless vs. Hybrid vs. KNX/DALI &amp; 6-step handover.</sub>
    </td>
    <td width="50%" align="center">
      <a href="https://mohamed-u3.github.io/CompanySite/company.html" target="_blank">
        <img src="./docs/screenshots/arabic-rtl-showcase.png" alt="Instant Bilingual Arabic RTL Experience" width="100%" />
      </a>
      <br />
      <strong>Instant Site-Wide Arabic / English RTL Switch</strong><br />
      <sub>One-click bilingual engine (<code>i18n.js</code>) translating UI, API data, 3D HUD labels, BOM summaries &amp; Quote cards with full RTL layout.</sub>
    </td>
  </tr>
</table>

---

## 🏠 Interactive Multi-Floor 3D Configurator

Built from scratch in **pure WebGL1 + 2D Canvas HUD** (`frontend/assets/js/services-3d-planner.js`) with **zero external 3D CDN dependencies**, allowing clients to design and live-test their exact residence right inside [`services.html`](./frontend/services.html):

| Capability | What Clients Can Configure & Test Live in 3D |
| :--- | :--- |
| **🏢 4 Stacked Floors (Incl. Underground)** | Toggle **`B1 Underground / Basement`**, **`GF Ground`**, **`1F First`**, and **`2F Second / Roof`**, and isolate any level via the live **Floor View Bar** (`All Floors`, `B1`, `GF`, `1F`, `2F`). |
| **🚪 Up to 28 Custom Rooms** | Pick from **22 built-in rooms** across 4 levels (Underground Garage, Basement Cinema, Tech Vault, Gym, Living, Kitchen, Master Suites, Rooftop Lounge, etc.) + add **up to 6 custom annex rooms** on any floor. |
| **💡 Lighting & Shading (4–120 Relays)** | Scale up to **120 independent 220V lighting circuits**, RGB/Circadian cove strips, motion/night-path sensors, and animated **motorized smart curtains**. |
| **🛡️ Security & Underground Safety** | Configure **0–12 HD CCTV cameras**, biometric smart lock, contact sensors, **indoor/outdoor sirens & perimeter beams**, fire/gas/water auto-shutoff valves, and **B1 sump pump, flood & CO monitoring**. |
| **🌱 Outdoor & Energy Zones** | Individually enable/remove **Garden & Irrigation**, **Swimming Pool**, **Automatic Gate & Garage**, **Solar & Battery**, **EV Charger**, and whole-home energy metering. |
| **✨ Add Any Custom Smart Feature** | Clients can type **any custom smart feature** (or pick quick pills like *Smart Elevator*, *Motorized Pergola*, *Sauna & Spa*, *Water Tank & Pump*) to spawn live glowing 3D nodes & include them in the BOM. |
| **🎮 Default 3D Demo vs. Custom 3D Test** | Opens in **Default 3D Demo Showcase** mode until customized; click **`▶ Test Setup in 3D`** to run an automated live scene walkthrough of your custom residence, or **`↺ Default 3D Demo`** to reset anytime. |
| **🔌 Offline 2-Way Defiter Fail-Safe Proof** | Click **`Home Server: OFF`** and tap any glowing physical **`SW`** wall switch in 3D to prove 100% fail-safe manual control even with the server & Wi-Fi offline. |
| **📋 Structured Quote & Booking Handoff** | **`Request Quote`** and **`Book Consultation`** pass the exact floors, rooms, outdoor zones, and custom features into a visual **Attached 3D Setup Card** (`plan-attachment.js`) while keeping the message box free for personal notes. |

---

## ✨ Key Platform Highlights

<table>
  <tr>
    <td width="50%" valign="top">

### 🎨 Showroom & Public Website
- **Theme Option 1 — Architectural Warmth + Precision Cyan:** Deep Midnight Slate (`#0b1120`), Warm Alabaster, Brushed Gold (`#d97706`), Electric Precision Cyan (`#0ea5e9`), full-hero interactive `#hero-particles` mesh, and Light/Dark showroom modes.
- **Flagship 3D Residence Integration:** Direct & inline access to our real [8-Room ESP32-C3 + 2-Way Defiter 3D Digital Twin](https://mohamedmostafa789.github.io/Smart-Home-3d-demo/).
- **Expanded About Us (`company.html`):** Transparent client handbook covering ~12ms local Home Assistant, fail-safe wall switches, Wireless vs. Hybrid vs. KNX/DALI comparison, 6-stage lifecycle, and dynamic Co-Founder cards.
- **Bilingual EN / العربية RTL (`i18n.js`):** Persisted language toggle translating static pages, dynamically fetched API cards, 3D HUD overlays, and structured quote cards.
- **Streamlined Client Navigation:** Clean, focused navigation (`Home`, `Services`, `Portfolio`, `3D Demo ↗`, `Studio`, `About`, `Contact`, `Book Consultation`) with Pricing & Journal clutter removed.

</td>
    <td width="50%" valign="top">

### ⚙️ Client Portal & Admin Command Center
- **Client Dashboard (`dashboard.html`):** Live device counts (total/online/offline), instant ON/OFF controls, WebSocket real-time state updates, and recent activity logs.
- **Device Management (`devices.html`):** Create, edit, delete, and control smart devices across rooms and categories.
- **Admin Dashboard (`admin.html`):**
  - **Team & Contacts CRUD:** Live-edit Co-Founders' names, roles, bios, primary/secondary phones, WhatsApp links, and emails — updates instantly across `team.html`, `company.html`, `contact.html`, `appointments.html`, and `support.html`.
  - **User & RBAC Management:** Create/edit/disable users and configure granular module permissions across 4 roles (`Admin`, `Manager`, `User`, `Viewer`).
  - **Inquiries, Appointments & Audit Logs:** Track structured 3D quote requests, consultations, and device control history.
- **Zero-Server Demo Fallback (`demo-backend.js`):** Automatically activates on static hosts like GitHub Pages so the entire site, portal, and admin panel work seamlessly even without a Python backend.

</td>
  </tr>
</table>

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    subgraph Client["🌐 Browser Client (Desktop / Mobile / Tablet)"]
        UI["HTML5 + Tailwind + Theme Option 1\n(Light / Dark + EN / العربية RTL)"]
        W3D["Pure WebGL1 Multi-Floor 3D Engine\n(B1 / GF / 1F / 2F + 2D HUD)"]
        PLAN["Structured Plan Attachment\n(sessionStorage / localStorage)"]
        DEMO["Static Demo Fallback Engine\n(demo-backend.js for GitHub Pages)"]
    end

    subgraph Cloud["☁️ Full-Stack Backend (Local LAN or Render Cloud)"]
        API["Python 3 + Flask 3 REST API\n+ WebSocket + mDNS (.local)"]
        AUTH["JWT Auth + bcrypt + Rate Limiting\n+ 4-Role RBAC Guard"]
        DB[("SQLite Database\nUsers, Devices, Team, Inquiries,\nServices, Appointments, Logs")]
    end

    UI <--> W3D
    W3D --> PLAN
    UI -->|"REST / JWT"| API
    UI -.->|"Automatic fallback on static host"| DEMO
    API <--> AUTH
    API <--> DB
```

---

## 🚀 Quick Start

### 1. Local Windows / LAN Mode (Full Python + SQLite + mDNS)

**Prerequisites:** Python **3.8+** installed and added to `PATH`.

```powershell
# 1. Clone the repository
git clone https://github.com/Mohamed-U3/CompanySite.git
cd CompanySite

# 2. Install backend dependencies
pip install -r backend/requirements.txt

# 3. Start the server (or double-click Start Server.bat)
python run.py
```

When running, access U3 Smart across your network:

| Access Method | URL |
| :--- | :--- |
| **Local Computer** | `http://127.0.0.1:5000` |
| **Local Wi-Fi LAN** | `http://<your-lan-ip>:5000` |
| **mDNS Local Domain** | `http://u3-smart.local:5000` |
| **Live GitHub Pages Showcase** | **[https://mohamed-u3.github.io/CompanySite/](https://mohamed-u3.github.io/CompanySite/)** |

> **Default Local Admin Login:** Username `admin` • Password `admin123` *(or the `ADMIN_PASSWORD` environment variable if configured).*

---

## ☁️ Cloud Deployment

### 1. GitHub Pages Frontend (Automated via GitHub Actions)
- Pushing to `Gemini-edit`, `main`, or `master` automatically triggers [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml), assembling a clean `frontend/` build and publishing it to the `gh-pages` branch & GitHub Pages.
- In GitHub **Settings → Pages → Build and deployment**, set **Source** to `Deploy from a branch` → **`gh-pages`** / **`/ (root)`** (or GitHub Actions).
- Live URL: **[https://mohamed-u3.github.io/CompanySite/](https://mohamed-u3.github.io/CompanySite/)**

### 2. Render.com Python + SQLite + WebSocket Backend (`render.yaml`)
1. Open **[dashboard.render.com](https://dashboard.render.com) → New + → Blueprint** and connect **`Mohamed-U3/CompanySite`**.
2. Render automatically reads [`render.yaml`](./render.yaml) (`u3-smart-api` service) and generates secure `ADMIN_PASSWORD` and `JWT_SECRET_KEY` values.
3. If Render assigns a custom subdomain, set `CLOUD_API_ORIGIN` in [`frontend/assets/js/config.js`](./frontend/assets/js/config.js).

---

## 🔒 Security & Environment Configuration

| Environment Variable | Purpose |
| :--- | :--- |
| `ADMIN_PASSWORD` | Initial password for `admin` on database creation (falls back to `admin123` locally; auto-generated by `render.yaml` in production). |
| `JWT_SECRET_KEY` | Signing secret for JWT bearer tokens (**always set** in production). |
| `FLASK_DEBUG` | Set to `1` only for local development debugging (off by default). |

**Built-in Hardening:**
- All API strings are HTML-escaped via `esc()` before DOM rendering to prevent XSS injection.
- Login endpoints are rate-limited to **10 failed attempts per IP + username every 15 minutes**.
- Minimum 8-character passwords, bcrypt hashing, strict `users:manage_roles` guard, and self-lockout prevention on admin accounts.

---

<details>
<summary><strong>📁 Project Structure (Click to expand)</strong></summary>

```text
CompanySite/
├── Start Server.bat                         # One-click Windows launcher
├── run.py                                   # Starts Flask + mDNS discovery
├── render.yaml                              # Render.com Blueprint deployment
├── .github/workflows/deploy-pages.yml       # Auto-deploys frontend/ to GitHub Pages
├── backend/
│   ├── app.py                               # Flask REST API, routes & static serving
│   ├── auth.py                              # JWT auth, bcrypt & RBAC decorators
│   ├── database.py                          # SQLite schema & initial seed data
│   ├── mdns.py                              # Zeroconf (.local) LAN registration
│   └── requirements.txt                     # Python dependencies
├── database/
│   └── iot_company.db                       # Auto-created SQLite database
├── frontend/
│   ├── index.html                           # Homepage (Hero, 3D Flagship, Services, Portfolio)
│   ├── services.html                        # Multi-Floor 3D Smart Home Configurator & Services
│   ├── company.html                         # Expanded About Us & Client Engineering Guide
│   ├── case-studies.html                    # Portfolio & 3D Flagship Commission
│   ├── team.html                            # Studio Leadership & Direct Contacts
│   ├── products.html                        # Smart Hardware & Device Collection
│   ├── contact.html                         # Inquiry Form + Structured 3D Plan Card
│   ├── appointments.html                    # Consultation Booking + Structured 3D Plan Card
│   ├── support.html                         # Support Center & Founders Directory
│   ├── login.html / register.html           # Client Portal Authentication
│   ├── dashboard.html / devices.html        # Client Control Dashboard & Device Manager
│   ├── admin.html                           # Admin Panel (Users, RBAC, Team CRUD, Logs)
│   ├── 404.html / privacy.html / terms.html # Legal & Error Pages
│   └── assets/
│       ├── css/style.css                    # Theme Option 1 (Midnight Slate, Gold & Cyan)
│       ├── images/                          # logo.svg, logo-wordmark.svg, favicon.svg
│       └── js/
│           ├── services-3d-planner.js       # Pure WebGL1 Multi-Floor 3D Configurator
│           ├── i18n.js                      # Site-Wide EN / العربية RTL Bilingual Engine
│           ├── plan-attachment.js           # Visual 3D Setup Card on Contact & Booking
│           ├── demo-backend.js              # Static Browser Demo Engine (GitHub Pages)
│           ├── wow.js                       # Full-Hero Particle Mesh & Micro-Interactions
│           ├── api.js / app.js / config.js  # API Client, Global UI & Cloud Origin Config
└── docs/
    ├── assets/readme-banner.svg             # Custom Architectural GitHub Hero Banner
    ├── screenshots/                         # Verified 1440×900 Live Site Screenshots
    ├── API.md / USER_GUIDE.md / ADMIN_GUIDE.md / DEVELOPER.md
```

</details>

<details>
<summary><strong>🔐 User Roles, RBAC Permissions & REST API Reference (Click to expand)</strong></summary>

### Built-In Roles

| Role | Access Level | Key Permissions |
| :--- | :--- | :--- |
| **Admin** | Full system administration | All permissions (`users:*`, `devices:*`, `team:*`, `services:*`, `inquiries:*`, `appointments:*`, `settings:*`, `logs:read`) |
| **Manager** | Operational management | Users (create/read/update), devices (all), team, services, inquiries, appointments, dashboard, logs |
| **User** | Client portal access | View/control own devices, client dashboard |
| **Viewer** | Read-only access | View devices & dashboard metrics |

### Core REST API Endpoints (`Base URL: /api`)

| Group | Endpoints |
| :--- | :--- |
| **Auth** | `POST /auth/login` • `POST /auth/register` • `GET /auth/me` |
| **Devices** | `GET /devices` • `POST /devices` • `GET/PUT/DELETE /devices/<id>` • `POST /devices/<id>/control` |
| **Public CMS & Team** | `GET/POST/PUT/DELETE /team` • `GET /services` • `GET /case-studies` • `GET /testimonials` |
| **Client Lead Capture** | `POST/GET/PUT /inquiries` • `POST/GET/PUT/DELETE /appointments` |
| **Admin & RBAC** | `GET/POST/PUT/DELETE /users` • `GET /roles` • `GET /permissions` • `PUT /roles/<id>/permissions` • `GET /dashboard/stats` • `GET /logs` |

</details>

<details>
<summary><strong>🔧 Troubleshooting (Click to expand)</strong></summary>

| Problem | Solution |
| :--- | :--- |
| `python` not recognized | Install Python 3.8+ from [python.org](https://python.org) and check **"Add Python to PATH"**. |
| Port `5000` already in use | Stop any existing `python` process using port `5000`, or adjust the port in `run.py`. |
| LAN devices can't reach server | Allow inbound TCP port `5000` in Windows Defender Firewall on private networks. |
| `.local` mDNS not resolving | Ensure Bonjour / mDNS service is active on Windows, or connect via LAN IP. |
| Admin login fails locally | Use `admin` / `admin123` (or check `ADMIN_PASSWORD` if customized). |

</details>

---

## 🤝 Meet the Co-Founders

Have a project, architectural blueprint, or partnership inquiry? Reach our leadership directly *(contact details are also live-editable from the Admin Dashboard)*:

<table>
  <tr>
    <td width="50%" align="center">
      <h3>Mohamed Yousry Ragab</h3>
      <strong>System Engineer, Co-Founder</strong><br />
      <sub>Embedded hardware, ESP32-C3 + SSR control modules, local Home Assistant architecture &amp; complete smart-home engineering.</sub>
      <br /><br />
      <a href="https://wa.me/201010148714" target="_blank">
        <img src="https://img.shields.io/badge/WhatsApp-+201010148714-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp Mohamed Yousry Ragab" />
      </a><br />
      <a href="mailto:mmyrali1@gmail.com">
        <img src="https://img.shields.io/badge/Email-mmyrali1@gmail.com-d97706?style=for-the-badge&logo=gmail&logoColor=white" alt="Email Mohamed Yousry Ragab" />
      </a>
    </td>
    <td width="50%" align="center">
      <h3>Mohamed Mostafa</h3>
      <strong>Co-Founder, Fund Raising</strong><br />
      <sub>Fundraising, strategic partnerships, client growth &amp; international expansion across Egypt and Europe.</sub>
      <br /><br />
      <a href="https://wa.me/201092768930" target="_blank">
        <img src="https://img.shields.io/badge/WhatsApp_(EG)-+201092768930-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp Egypt Mohamed Mostafa" />
      </a><br />
      <a href="https://wa.me/33631444048" target="_blank">
        <img src="https://img.shields.io/badge/WhatsApp_(FR)-+33631444048-0ea5e9?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp France Mohamed Mostafa" />
      </a>
    </td>
  </tr>
</table>

---

<div align="center">
  <img src="./frontend/assets/images/logo.svg" alt="U3 Smart" width="32" height="32" /><br />
  <strong>U3 Smart — Architectural Smart Living, Perfected.</strong><br />
  <sub>Built for warmth, speed (~12ms local), privacy, and 100% fail-safe reliability.</sub>
</div>
