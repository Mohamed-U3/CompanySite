/**
 * U3 Smart — Static Demo Backend Engine (for GitHub Pages & Offline Previews)
 * Provides full stateful API parity in the browser using localStorage + BroadcastChannel
 * whenever the site is hosted on static hosting (e.g. GitHub Pages) without Flask.
 */
if (!window.__u3DemoBackendLoaded) {
  window.__u3DemoBackendLoaded = true;

  const STORAGE_KEY = "u3_smart_demo_db_v3";
  const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("u3_smart_live") : null;

  const ALL_PERMISSIONS = [
    { id: 1, name: "users:create", description: "Create new users", module: "users", action: "create" },
    { id: 2, name: "users:read", description: "View user list", module: "users", action: "read" },
    { id: 3, name: "users:update", description: "Edit user details", module: "users", action: "update" },
    { id: 4, name: "users:delete", description: "Delete users", module: "users", action: "delete" },
    { id: 5, name: "users:manage_roles", description: "Assign/change user roles", module: "users", action: "manage_roles" },
    { id: 6, name: "devices:read", description: "View device list", module: "devices", action: "read" },
    { id: 7, name: "devices:control", description: "Control devices (on/off, settings)", module: "devices", action: "control" },
    { id: 8, name: "devices:create", description: "Add new devices", module: "devices", action: "create" },
    { id: 9, name: "devices:update", description: "Edit device details", module: "devices", action: "update" },
    { id: 10, name: "devices:delete", description: "Delete devices", module: "devices", action: "delete" },
    { id: 11, name: "appointments:create", description: "Book appointments", module: "appointments", action: "create" },
    { id: 12, name: "appointments:read", description: "View appointment list", module: "appointments", action: "read" },
    { id: 13, name: "appointments:update", description: "Update appointment status", module: "appointments", action: "update" },
    { id: 14, name: "appointments:delete", description: "Delete appointments", module: "appointments", action: "delete" },
    { id: 15, name: "dashboard:read", description: "View dashboard statistics", module: "dashboard", action: "read" },
    { id: 16, name: "settings:read", description: "View system settings", module: "settings", action: "read" },
    { id: 17, name: "logs:read", description: "View activity logs", module: "logs", action: "read" },
  ];

  function createSeedDB() {
    const now = new Date().toISOString();
    return {
      roles: [
        {
          id: 1,
          name: "admin",
          description: "Full system access - can manage users, roles, devices, and settings",
          permissions: ALL_PERMISSIONS.map((p) => p.name),
        },
        {
          id: 2,
          name: "manager",
          description: "Can manage users, devices, and appointments",
          permissions: [
            "users:create", "users:read", "users:update",
            "devices:read", "devices:control", "devices:create", "devices:update",
            "appointments:read", "appointments:update", "dashboard:read", "logs:read",
          ],
        },
        {
          id: 3,
          name: "user",
          description: "Can view and control smart residence devices",
          permissions: ["devices:read", "devices:control", "dashboard:read", "appointments:create"],
        },
        {
          id: 4,
          name: "viewer",
          description: "Read-only access to dashboard and devices",
          permissions: ["devices:read", "dashboard:read"],
        },
      ],
      users: [
        {
          id: 1,
          username: "admin",
          email: "admin@u3smart.com",
          password: "admin123",
          full_name: "U3 Smart Administrator",
          role_id: 1,
          is_active: 1,
          created_at: now,
        },
      ],
      devices: [
        { id: 1, name: "Smart Bulb Living Room", category: "lighting", brand: "Philips", model: "Hue Warm Dim", description: "Circadian tunable smart LED luminaire.", price: 59.99, status: "online", location: "Grand Salon", owner_id: null, is_smart_home: 1 },
        { id: 2, name: "Radiant Smart Thermostat", category: "climate", brand: "Nest", model: "Architectural Pro", description: "Auto-schedules room climate based on occupancy.", price: 249.99, status: "online", location: "Master Wing", owner_id: null, is_smart_home: 1 },
        { id: 3, name: "Biometric Smart Mortise", category: "security", brand: "August", model: "Wi-Fi Pro Lock", description: "Keyless encrypted access and guest passcodes.", price: 299.99, status: "online", location: "Front Foyer", owner_id: null, is_smart_home: 1 },
        { id: 4, name: "Courtyard 4K Sentry Camera", category: "security", brand: "Arlo", model: "Ultra 4K HDR", description: "4K HDR perimeter vision with warm spotlight.", price: 229.99, status: "online", location: "Courtyard", owner_id: null, is_smart_home: 1 },
        { id: 5, name: "Espresso Bar Smart Relay", category: "power", brand: "TP-Link", model: "Kasa Matter Relay", description: "Schedule appliances and track live wattage.", price: 34.99, status: "offline", location: "Chef's Kitchen", owner_id: null, is_smart_home: 1 },
        { id: 6, name: "In-Ceiling Spatial Audio Hub", category: "entertainment", brand: "Sonos / Echo", model: "Architectural Amp", description: "Multi-room lossless audio and voice control.", price: 199.99, status: "online", location: "Grand Salon", owner_id: null, is_smart_home: 1 },
      ],
      logs: [
        { id: 1, device_id: 1, device_name: "Smart Bulb Living Room", user_name: "admin", action: "on", details: "Evening Lounge scene activated", created_at: now },
        { id: 2, device_id: 2, device_name: "Radiant Smart Thermostat", user_name: "admin", action: "status", details: "Set to 21.5°C Eco-Comfort", created_at: now },
      ],
      services: [
        {
          id: 1,
          title: "Smart Home Implementation",
          subtitle: "Full-residence architectural integration",
          description: "Complete smart residence design and installation — circadian lighting, whisper-quiet climate, biometric security, and spatial audio unified under one U3 Smart console.",
          icon: "🏠",
          features: JSON.stringify(["Architectural blueprint design", "Flush keypad & sensor installation", "Local Matter/Thread integration", "White-glove training & handover"]),
          category: "implementation",
          is_featured: 1,
        },
        {
          id: 2,
          title: "IoT Consulting",
          subtitle: "Executive & architectural IoT strategy",
          description: "We partner with architects, developers, and enterprises to plan, specify, and deploy connected building systems that cut energy draw and elevate occupant comfort.",
          icon: "📊",
          features: JSON.stringify(["Master IoT specification", "Protocol & hardware selection", "Vendor & MEP coordination", "Energy ROI modeling"]),
          category: "consulting",
          is_featured: 1,
        },
        {
          id: 3,
          title: "Custom IoT Development",
          subtitle: "Bespoke firmware, apps & cloud",
          description: "Tailored embedded firmware, branded client apps, and resilient telemetry platforms engineered specifically for your hardware or commercial estate.",
          icon: "💻",
          features: JSON.stringify(["Embedded firmware engineering", "iOS, Android & web consoles", "Encrypted local/cloud APIs", "Automated fleet OTA updates"]),
          category: "development",
          is_featured: 1,
        },
        {
          id: 4,
          title: "24/7 Concierge & Maintenance",
          subtitle: "Proactive system stewardship",
          description: "Continuous health diagnostics, zero-downtime firmware care, and priority on-site engineering support to keep every room effortless.",
          icon: "🔧",
          features: JSON.stringify(["24/7 remote health telemetry", "Zero-downtime security updates", "Priority on-site dispatch", "Seasonal scene tuning"]),
          category: "maintenance",
          is_featured: 1,
        },
      ],
      testimonials: [
        {
          id: 1,
          client_name: "Sarah Chen",
          client_company: "GreenLeaf Executive Suites",
          client_role: "Workplace Director",
          content: "U3 Smart transformed our headquarters into a warm, effortlessly intelligent environment. Architectural lighting and climate automation alone cut our energy draw by 30%.",
          rating: 5,
          is_featured: 1,
        },
        {
          id: 2,
          client_name: "Marcus Rodriguez",
          client_company: "Riverbend Atelier",
          client_role: "Operations Director",
          content: "The U3 Smart engineering team built a bespoke sensor and environmental network that monitors every zone in real time with zero visual clutter.",
          rating: 5,
          is_featured: 1,
        },
        {
          id: 3,
          client_name: "Emily Watson",
          client_company: "Harborview Boutique Hotel",
          client_role: "General Manager",
          content: "From keyless suite entry to warm evening arrival scenes, U3 Smart delivered a five-star guest experience from day one.",
          rating: 5,
          is_featured: 1,
        },
      ],
      team: [
        {
          id: 1,
          name: "Mohamed Yousry Ragab",
          role: "System Engineer, Co-Founder",
          bio: "Co-Founder & System Engineer leading U3 Smart's embedded hardware, ESP32-C3 + SSR control modules, local Home Assistant architecture, and complete smart-home engineering.",
          email: "mmyrali1@gmail.com",
          phone: "+201010148714",
          phone_secondary: "",
          whatsapp: "+201010148714",
          is_featured: 1,
        },
        {
          id: 2,
          name: "Mohamed Mostafa",
          role: "Co-Founder, Fund Raising",
          bio: "Co-Founder driving U3 Smart's fundraising, strategic partnerships, client growth, and international expansion across Egypt and Europe.",
          email: "",
          phone: "+201092768930",
          phone_secondary: "+33631444048",
          whatsapp: "+201092768930",
          is_featured: 1,
        },
      ],
      case_studies: [
        {
          id: 1,
          title: "8-Zone Smart Residence — Local Home Assistant & Fail-Safe Defiter System",
          client_name: "U3 Smart Flagship Residence",
          client_industry: "Interactive 3D WebGL Twin",
          challenge: "Controlling 41 independent lighting circuits and dual CCTV feeds across 8 rooms with ~12ms local latency and 100% physical wall-switch reliability even when Wi-Fi or the server is powered off.",
          solution: "Engineered per-room ESP32-C3 Mini + Solid-State Relay (SSR) modules wired in 2-Way Defiter (SPDT) circuits to manual wall switches, unified on a 100% local Home Assistant server across Phone, Wall Tablet, Smart TV, and Alexa — complete with a bilingual (EN/AR) 3D WebGL simulation.",
          results: JSON.stringify([
            "8 smart rooms & 41 independent lighting relays",
            "100% Fail-Safe 2-Way Defiter manual wall switches",
            "~12ms local LAN control with zero cloud dependency",
            "5 control channels + live 3D WebGL digital twin",
          ]),
          demo_url: "https://mohamedmostafa789.github.io/Smart-Home-3d-demo/",
          is_featured: 1,
        },
        {
          id: 2,
          title: "Executive Headquarters Retrofit",
          client_name: "TechStart Studio",
          client_industry: "Commercial Architecture",
          challenge: "Harsh fluorescent lighting and manual HVAC zones causing discomfort and high utility overhead.",
          solution: "Deployed U3 Smart circadian luminaires, occupancy sensors, and zone climate automation unified under one glass console.",
          results: JSON.stringify(["Energy consumption reduced 35%", "Adaptive circadian daylighting", "Single-pane remote facility control"]),
          demo_url: null,
          is_featured: 1,
        },
        {
          id: 3,
          title: "Climate-Critical Vault Telemetry",
          client_name: "ColdChain Logistics",
          client_industry: "Precision Storage",
          challenge: "Zero real-time visibility into temperature and humidity drift across multi-zone vaults.",
          solution: "Engineered a wireless industrial sensor mesh with instant anomaly alerts and automated compliance logs.",
          results: JSON.stringify(["Zero thermal excursions", "Sub-second mobile & SMS alerts", "Automated audit compliance"]),
          demo_url: null,
          is_featured: 1,
        },
        {
          id: 4,
          title: "Penthouse Autonomous Living Suite",
          client_name: "Private Residence",
          client_industry: "Luxury Residential",
          challenge: "Homeowner wanted effortless lighting, motorized drapery, audio, and security with zero visible wall clutter.",
          solution: "Integrated brushed-brass keypads, concealed ceiling audio, and local Matter/Thread automation with 4 signature scenes.",
          results: JSON.stringify(["100% local cloud-free privacy", "12ms instant scene transitions", "Seamless single-app family control"]),
          demo_url: null,
          is_featured: 1,
        },
      ],
      blog_posts: [
        {
          id: 1,
          title: "5 Architectural Smart Upgrades That Pay for Themselves",
          slug: "5-smart-home-upgrades-roi",
          excerpt: "Discover how circadian lighting scenes, adaptive radiant climate, and smart load management cut energy waste by up to 35%.",
          content: "Luxury automation isn't just about atmosphere—it actively eliminates wasted energy.\n\n1. Circadian Dimming Profiles: Running architectural LEDs at 80% warm output extends fixture lifespan while trimming lighting electricity by nearly a third.\n2. Room-by-Room Climate Intelligence: Presence-aware thermostats condition active suites rather than empty wings.\n3. Motorized Solar Shades: Automatically lowering sheer shades during peak afternoon sun dramatically reduces cooling loads.",
          author_name: "David Park",
          created_at: "2026-11-28T10:00:00Z",
          status: "published",
        },
        {
          id: 2,
          title: "Matter, Thread, KNX & Wi-Fi: Designing a Future-Proof Home",
          slug: "matter-thread-zigbee-wifi-guide",
          excerpt: "A practical breakdown of modern smart-building protocols so your residence stays fast, local, and multi-vendor compatible.",
          content: "Protocol fragmentation used to be the Achilles' heel of smart homes. At U3 Smart, we combine wired backbone reliability with low-latency Thread mesh and Matter interoperability.\n\nBecause every scene executes locally inside your residence, wall switches respond in under 15 milliseconds—even if your fiber internet connection goes offline.",
          author_name: "Lisa Nakamura",
          created_at: "2026-12-01T14:30:00Z",
          status: "published",
        },
        {
          id: 3,
          title: "Zero-Trust Security for Connected Residences in 2026",
          slug: "securing-commercial-iot-networks",
          excerpt: "How VLAN isolation, encrypted local bridges, and managed firmware lifecycles protect your family's privacy.",
          content: "Every connected camera, lock, and sensor is a node on your home network. U3 Smart segments automation hardware onto dedicated encrypted VLANs, disables unnecessary third-party cloud telemetry, and schedules verified firmware rollouts.",
          author_name: "Robert Kim",
          created_at: "2026-12-04T09:15:00Z",
          status: "published",
        },
      ],
      appointments: [
        { id: 1, customer_name: "John Smith", customer_email: "john.smith@email.com", customer_phone: "+1 (555) 123-4567", service_type: "Smart Home Implementation", appointment_date: "2026-12-15", appointment_time: "10:00", status: "pending", notes: "Full residence walkthrough" },
        { id: 2, customer_name: "Sarah Johnson", customer_email: "sarah.j@email.com", customer_phone: "+1 (555) 234-5678", service_type: "IoT Consulting", appointment_date: "2026-12-16", appointment_time: "14:30", status: "confirmed", notes: "Boutique office lighting & HVAC" },
      ],
      inquiries: [],
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const seeded = createSeedDB();
    saveDB(seeded);
    return seeded;
  }

  function saveDB(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (_) {}
  }

  function enrichUser(db, u) {
    if (!u) return null;
    const roleObj = db.roles.find((r) => r.id === Number(u.role_id)) || { name: "user" };
    return {
      id: u.id,
      username: u.username,
      email: u.email,
      full_name: u.full_name,
      role_id: u.role_id,
      is_active: u.is_active,
      created_at: u.created_at,
      role: roleObj.name,
      role_name: roleObj.name,
    };
  }

  function getAuthUser(db) {
    const tok = localStorage.getItem(window.tokenKey || "iot_auth_token") || "";
    if (!tok.startsWith("u3demo:")) return null;
    const userId = Number(tok.split(":")[1]);
    const found = db.users.find((u) => u.id === userId && u.is_active);
    return enrichUser(db, found);
  }

  function httpError(message, status) {
    const err = new Error(message);
    err.status = status;
    err.data = { error: message };
    return err;
  }

  function requireDemoAuth(db) {
    const user = getAuthUser(db);
    if (!user) {
      localStorage.removeItem(window.tokenKey || "iot_auth_token");
      if (typeof window.navigateTo === "function") {
        window.navigateTo("login.html");
      }
      throw httpError("Authentication required", 401);
    }
    return user;
  }

  window.handleDemoApiRequest = async function handleDemoApiRequest(normalizedPath, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const path = normalizedPath.split("?")[0];
    const db = loadDB();

    // --- Public Endpoints ---
    if (method === "GET" && path === "/services") {
      return { services: db.services };
    }
    if (method === "GET" && path === "/testimonials") {
      return { testimonials: db.testimonials.filter((t) => t.is_featured) };
    }
    if (method === "GET" && path === "/team") {
      return { team: db.team.filter((t) => t.is_featured) };
    }
    if (method === "GET" && path === "/case-studies") {
      return { case_studies: db.case_studies.filter((c) => c.is_featured) };
    }
    if (method === "GET" && path === "/blog") {
      return { blog_posts: db.blog_posts.filter((b) => b.status === "published") };
    }
    if (method === "GET" && path.startsWith("/blog/")) {
      const slug = decodeURIComponent(path.slice("/blog/".length));
      const post = db.blog_posts.find((b) => b.slug === slug);
      if (!post) throw httpError("Post not found", 404);
      return post;
    }
    if (method === "GET" && path === "/public/devices") {
      return { devices: db.devices };
    }
    if (method === "POST" && path === "/inquiries") {
      if (!body.name || !body.email) throw httpError("Name and email are required", 400);
      const id = db.inquiries.length + 1;
      db.inquiries.unshift({ id, ...body, status: "new", created_at: new Date().toISOString() });
      saveDB(db);
      return { message: "Thank you! Your inquiry has been received by U3 Smart.", inquiry_id: id };
    }
    if (method === "POST" && path === "/appointments") {
      if (!body.customer_name || !body.customer_email || !body.appointment_date || !body.appointment_time) {
        throw httpError("Name, email, date, and time are required", 400);
      }
      const id = (db.appointments.reduce((m, a) => Math.max(m, a.id), 0) || 0) + 1;
      db.appointments.unshift({
        id,
        customer_name: body.customer_name,
        customer_email: body.customer_email,
        customer_phone: body.customer_phone || "",
        service_type: body.service_type || "Smart Home Implementation",
        appointment_date: body.appointment_date,
        appointment_time: body.appointment_time,
        status: "pending",
        notes: body.notes || "",
      });
      saveDB(db);
      return { message: "Showroom consultation booked! We look forward to hosting you.", appointment_id: id };
    }

    // --- Auth Endpoints ---
    if (method === "POST" && path === "/auth/login") {
      const identifier = (body.username || "").trim().toLowerCase();
      const pw = body.password || "";
      const found = db.users.find(
        (u) => u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier
      );
      if (!found || found.password !== pw) {
        throw httpError("Invalid credentials (Demo login: admin / admin123)", 401);
      }
      if (!found.is_active) throw httpError("Account is disabled", 401);
      const user = enrichUser(db, found);
      return {
        message: "Login successful",
        access_token: `u3demo:${user.id}:${Date.now()}`,
        user,
      };
    }

    if (method === "POST" && path === "/auth/register") {
      const username = (body.username || "").trim();
      const email = (body.email || "").trim();
      const password = body.password || "";
      if (!username || !email || !password) throw httpError("Username, email and password are required", 400);
      if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        throw httpError("Username already taken", 409);
      }
      if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        throw httpError("Email already registered", 409);
      }
      const newId = (db.users.reduce((m, u) => Math.max(m, u.id), 0) || 0) + 1;
      db.users.push({
        id: newId,
        username,
        email,
        password,
        full_name: body.full_name || username,
        role_id: 3,
        is_active: 1,
        created_at: new Date().toISOString(),
      });
      saveDB(db);
      return { message: "User registered successfully", user_id: newId };
    }

    if (method === "GET" && path === "/auth/me") {
      const user = requireDemoAuth(db);
      return { user };
    }

    // --- Protected Portal & Admin Endpoints ---
    const currentUser = requireDemoAuth(db);

    if (method === "GET" && path === "/settings") {
      return { site_name: "U3 Smart", company_tagline: "Architectural Smart Living, Perfected.", maintenance_mode: false };
    }

    if (method === "GET" && path === "/dashboard/stats") {
      const visible = currentUser.role_name === "admin" || currentUser.role_name === "manager"
        ? db.devices
        : db.devices.filter((d) => !d.owner_id || d.owner_id === currentUser.id);
      return {
        total_devices: visible.length,
        online_devices: visible.filter((d) => d.status === "online").length,
        offline_devices: visible.filter((d) => d.status !== "online").length,
        total_users: db.users.length,
        recent_logs: db.logs.slice(0, 10),
      };
    }

    if (method === "GET" && path === "/devices") {
      const devices = db.devices
        .filter((d) => currentUser.role_name === "admin" || currentUser.role_name === "manager" || !d.owner_id || d.owner_id === currentUser.id)
        .map((d) => {
          const owner = db.users.find((u) => u.id === d.owner_id);
          return { ...d, owner_name: owner ? owner.username : null };
        });
      return { devices };
    }

    const devControlMatch = path.match(/^\/devices\/(\d+)\/control$/);
    if (method === "POST" && devControlMatch) {
      const devId = Number(devControlMatch[1]);
      const dev = db.devices.find((d) => d.id === devId);
      if (!dev) throw httpError("Device not found", 404);
      const action = body.action;
      if (action === "on") dev.status = "online";
      else if (action === "off") dev.status = "offline";
      else if (action === "toggle") dev.status = dev.status === "online" ? "offline" : "online";
      db.logs.unshift({
        id: (db.logs[0]?.id || 0) + 1,
        device_id: dev.id,
        device_name: dev.name,
        user_name: currentUser.username,
        action,
        details: body.details || "Toggled in Demo Portal",
        created_at: new Date().toISOString(),
      });
      saveDB(db);
      const evt = { device_id: dev.id, device_name: dev.name, action, new_status: dev.status };
      if (channel) channel.postMessage(evt);
      window.dispatchEvent(new CustomEvent("u3-demo-device-event", { detail: evt }));
      return { message: `Device ${action}`, device_id: dev.id, status: dev.status };
    }

    const devItemMatch = path.match(/^\/devices\/(\d+)$/);
    if (devItemMatch) {
      const devId = Number(devItemMatch[1]);
      const idx = db.devices.findIndex((d) => d.id === devId);
      if (idx === -1) throw httpError("Device not found", 404);
      if (method === "GET") return db.devices[idx];
      if (method === "PUT") {
        db.devices[idx] = { ...db.devices[idx], ...body, id: devId };
        saveDB(db);
        return { message: "Device updated" };
      }
      if (method === "DELETE") {
        db.devices.splice(idx, 1);
        saveDB(db);
        return { message: "Device deleted" };
      }
    }

    if (method === "POST" && path === "/devices") {
      if (!body.name || !body.category) throw httpError("Device name and category are required", 400);
      const newId = (db.devices.reduce((m, d) => Math.max(m, d.id), 0) || 0) + 1;
      db.devices.push({ id: newId, status: "offline", price: 0, ...body });
      saveDB(db);
      return { message: "Device created", device_id: newId };
    }

    if (method === "GET" && path === "/users") {
      return { users: db.users.map((u) => enrichUser(db, u)) };
    }

    if (method === "POST" && path === "/users") {
      if (!body.username || !body.email || !body.password) throw httpError("Username, email and password are required", 400);
      const newId = (db.users.reduce((m, u) => Math.max(m, u.id), 0) || 0) + 1;
      db.users.push({
        id: newId,
        username: body.username,
        email: body.email,
        password: body.password,
        full_name: body.full_name || "",
        role_id: body.role_id || 3,
        is_active: body.is_active ?? 1,
        created_at: new Date().toISOString(),
      });
      saveDB(db);
      return { message: "User created", user_id: newId };
    }

    const userItemMatch = path.match(/^\/users\/(\d+)$/);
    if (userItemMatch) {
      const uid = Number(userItemMatch[1]);
      const idx = db.users.findIndex((u) => u.id === uid);
      if (idx === -1) throw httpError("User not found", 404);
      if (method === "PUT") {
        const updated = { ...db.users[idx], ...body, id: uid };
        if (!body.password) updated.password = db.users[idx].password;
        db.users[idx] = updated;
        saveDB(db);
        return { message: "User updated" };
      }
      if (method === "DELETE") {
        db.users.splice(idx, 1);
        saveDB(db);
        return { message: "User deleted" };
      }
    }

    if (method === "GET" && path === "/roles") {
      return { roles: db.roles };
    }
    if (method === "GET" && path === "/permissions") {
      return { permissions: ALL_PERMISSIONS };
    }
    const rolePermMatch = path.match(/^\/roles\/(\d+)\/permissions$/);
    if (method === "PUT" && rolePermMatch) {
      const rid = Number(rolePermMatch[1]);
      const role = db.roles.find((r) => r.id === rid);
      if (role) role.permissions = body.permissions || [];
      saveDB(db);
      return { message: "Role permissions updated" };
    }

    if (method === "GET" && path === "/logs") {
      return { logs: db.logs };
    }

    if (method === "GET" && path === "/appointments") {
      return { appointments: db.appointments };
    }
    const apptMatch = path.match(/^\/appointments\/(\d+)$/);
    if (apptMatch) {
      const aid = Number(apptMatch[1]);
      const idx = db.appointments.findIndex((a) => a.id === aid);
      if (idx === -1) throw httpError("Appointment not found", 404);
      if (method === "PUT") {
        db.appointments[idx] = { ...db.appointments[idx], ...body, id: aid };
        saveDB(db);
        return { message: "Appointment updated" };
      }
      if (method === "DELETE") {
        db.appointments.splice(idx, 1);
        saveDB(db);
        return { message: "Appointment deleted" };
      }
    }

    // --- Team / Founders CRUD (Admin Editable) ---
    if (method === "GET" && path === "/team/all") {
      return { team: db.team };
    }
    if (method === "POST" && path === "/team") {
      if (!body.name || !body.role) throw httpError("Name and role are required", 400);
      const newId = (db.team.reduce((m, t) => Math.max(m, t.id), 0) || 0) + 1;
      db.team.push({
        id: newId,
        name: String(body.name).trim(),
        role: String(body.role).trim(),
        bio: String(body.bio || "").trim(),
        email: String(body.email || "").trim(),
        phone: String(body.phone || "").trim(),
        phone_secondary: String(body.phone_secondary || "").trim(),
        whatsapp: String(body.whatsapp || body.phone || "").trim(),
        is_featured: body.is_featured === 0 ? 0 : 1,
      });
      saveDB(db);
      return { message: "Team member added", member_id: newId };
    }
    const teamMatch = path.match(/^\/team\/(\d+)$/);
    if (teamMatch) {
      const tid = Number(teamMatch[1]);
      const idx = db.team.findIndex((t) => t.id === tid);
      if (idx === -1) throw httpError("Team member not found", 404);
      if (method === "PUT") {
        db.team[idx] = { ...db.team[idx], ...body, id: tid };
        saveDB(db);
        return { message: "Team member updated" };
      }
      if (method === "DELETE") {
        db.team.splice(idx, 1);
        saveDB(db);
        return { message: "Team member deleted" };
      }
    }

    if (method === "GET" && path === "/inquiries") {
      return { inquiries: db.inquiries || [] };
    }

    throw httpError("Endpoint not found", 404);
  };

  if (channel) {
    channel.onmessage = (e) => {
      if (e.data) {
        window.dispatchEvent(new CustomEvent("u3-demo-device-event", { detail: e.data }));
      }
    };
  }
}
