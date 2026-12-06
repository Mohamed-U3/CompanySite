/**
 * U3 Smart - Global UI JavaScript
 * Handles toast notifications, mobile menu, navbar state, auth, dark mode, WebSocket UI,
 * and seamless GitHub Pages / Static Demo compatibility.
 */
if (!window.__iotAppInitialized) {
  window.__iotAppInitialized = true;

  function detectSiteRoot() {
    const scriptEl =
      document.currentScript ||
      document.querySelector('script[src*="js/app.js"]') ||
      document.querySelector('script[src*="js/api.js"]');
    if (scriptEl && scriptEl.src) {
      return scriptEl.src.replace(/\/(assets|static)\/js\/(app|api)\.js(\?.*)?$/, "");
    }
    return window.location.origin;
  }

  window.SITE_ROOT = window.SITE_ROOT || detectSiteRoot();
  window.API_BASE = window.API_BASE || window.SITE_ROOT + "/api";
  window.tokenKey = window.tokenKey || "iot_auth_token";

  window.navigateTo = window.navigateTo || function navigateTo(page) {
    const clean = page.replace(/^\.?\//, "");
    window.location.href = clean ? `${window.SITE_ROOT}/${clean}` : `${window.SITE_ROOT}/`;
  };

  if (typeof window.IS_STATIC_DEMO === "undefined") {
    window.IS_STATIC_DEMO =
      window.location.hostname.endsWith(".github.io") ||
      window.location.protocol === "file:";
  }

  // ---------- Token Helpers ----------
  window.getToken = window.getToken || function getToken() {
    return localStorage.getItem(window.tokenKey);
  };
  window.setToken = window.setToken || function setToken(token) {
    localStorage.setItem(window.tokenKey, token);
  };
  window.removeToken = window.removeToken || function removeToken() {
    localStorage.removeItem(window.tokenKey);
  };

  // ---------- Toast System ----------
  function getToastContainer() {
    let container = document.getElementById("toast-container");
    if (!container && document.body) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    return container;
  }

  window.showToast = function showToast(message, type = "success", title = null) {
    const container = getToastContainer();
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type} ${type}`;

    const iconMap = {
      success: "&#10003;",
      error: "&#10007;",
      warning: "&#9888;",
      info: "&#8505;",
    };

    toast.innerHTML = `
      <div class="toast-content">
        <div class="toast-icon toast-${type}">${iconMap[type] || iconMap.success}</div>
        <div class="toast-message">${title ? `<strong>${title}</strong><br>${message}` : message}</div>
        <button class="toast-close" onclick="this.closest('.toast').remove()">&#10006;</button>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  };

  // ---------- Ensure API Client ----------
  let demoScriptPromise = null;
  function ensureDemoBackend() {
    if (typeof window.handleDemoApiRequest === "function") return Promise.resolve();
    if (!demoScriptPromise) {
      demoScriptPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = `${window.SITE_ROOT}/assets/js/demo-backend.js`;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("Failed to load demo backend"));
        document.head.appendChild(s);
      });
    }
    return demoScriptPromise;
  }

  if (!window.api) {
    window.apiRequest = async function apiRequest(endpoint, options = {}) {
      let normalized = endpoint;
      if (!endpoint.startsWith("http")) {
        if (endpoint.startsWith("/api/")) {
          normalized = endpoint.slice(4);
        } else if (!endpoint.startsWith("/")) {
          normalized = "/" + endpoint;
        }
      }

      if (window.IS_STATIC_DEMO) {
        await ensureDemoBackend();
        return window.handleDemoApiRequest(normalized, options);
      }

      const url = endpoint.startsWith("http") ? endpoint : window.API_BASE + normalized;
      const headers = {
        "Content-Type": "application/json",
        ...options.headers,
      };

      const token = window.getToken();
      if (token) {
        headers["Authorization"] = "Bearer " + token;
      }

      let response;
      try {
        response = await fetch(url, { ...options, headers });
      } catch (_) {
        window.IS_STATIC_DEMO = true;
        updateWSStatusUI(true, true);
        await ensureDemoBackend();
        return window.handleDemoApiRequest(normalized, options);
      }

      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json");

      if (!isJson && (response.status === 404 || response.status === 405 || response.status === 501)) {
        window.IS_STATIC_DEMO = true;
        updateWSStatusUI(true, true);
        await ensureDemoBackend();
        return window.handleDemoApiRequest(normalized, options);
      }

      const data = isJson ? await response.json().catch(() => ({})) : {};

      if (response.status === 401) {
        const isAuthEndpoint = normalized.startsWith("/auth/login") || normalized.startsWith("/auth/register");
        if (!isAuthEndpoint) {
          window.removeToken();
          if (!window.location.pathname.endsWith("/login.html")) {
            window.navigateTo("login.html");
          }
          throw new Error(data.error || "Authentication required");
        }
      }

      if (!response.ok) {
        const err = new Error(data.error || "Request failed");
        err.status = response.status;
        err.data = data;
        throw err;
      }

      return data;
    };

    window.api = {
      get: (endpoint) => window.apiRequest(endpoint, { method: "GET" }),
      post: (endpoint, body) => window.apiRequest(endpoint, { method: "POST", body: JSON.stringify(body) }),
      put: (endpoint, body) => window.apiRequest(endpoint, { method: "PUT", body: JSON.stringify(body) }),
      delete: (endpoint) => window.apiRequest(endpoint, { method: "DELETE" }),
    };
  }

  // ---------- Auth UI ----------
  window.updateAuthUI = function updateAuthUI() {
    const token = window.getToken();
    const loginBtns = document.querySelectorAll("[data-login-btn]");
    const userDisplays = document.querySelectorAll("[data-user-display]");

    loginBtns.forEach((btn) => {
      const isLoggedInBtn = btn.dataset.authState === "logged-in";
      const shouldShow = token ? isLoggedInBtn : !isLoggedInBtn;

      if (shouldShow) {
        btn.style.display = "";
        if (token) {
          btn.textContent = "Client Portal";
          btn.onclick = () => window.navigateTo("dashboard.html");
          btn.classList.remove("secondary");
          btn.classList.add("primary-style");
        } else {
          btn.textContent = "Client Login";
          btn.onclick = () => window.navigateTo("login.html");
          btn.classList.remove("primary-style");
        }
      } else {
        btn.style.display = "none";
      }
    });

    userDisplays.forEach((el) => {
      el.classList.toggle("hidden", !token);
    });
  };

  // ---------- Mobile Menu ----------
  function initMobileMenu() {
    const btn = document.getElementById("mobileMenuBtn");
    const overlay = document.getElementById("mobileMenuOverlay");
    const menu = document.getElementById("mobileMenu");
    const closeBtn = document.getElementById("mobileMenuClose");

    if (!btn || !overlay || !menu) return;

    function openMenu() {
      menu.classList.add("open");
      overlay.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function closeMenu() {
      menu.classList.remove("open");
      overlay.classList.remove("open");
      document.body.style.overflow = "";
    }

    btn.addEventListener("click", openMenu);
    if (closeBtn) closeBtn.addEventListener("click", closeMenu);
    overlay.addEventListener("click", closeMenu);

    const mobileDashboardBtn = document.getElementById("mobileDashboardBtn");
    const mobileLoginBtn = document.getElementById("mobileLoginBtn");
    if (mobileDashboardBtn) {
      mobileDashboardBtn.onclick = () => {
        closeMenu();
        window.navigateTo(window.getToken() ? "dashboard.html" : "login.html");
      };
    }
    if (mobileLoginBtn) {
      mobileLoginBtn.onclick = () => {
        closeMenu();
        window.navigateTo("login.html");
      };
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // ---------- Navbar Scroll Effect ----------
  function initNavbarScroll() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;

    window.addEventListener("scroll", () => {
      if (window.scrollY > 20) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    });
  }

  // ---------- Button Loading States ----------
  window.setButtonLoading = function setButtonLoading(button, loading) {
    if (!button) return;
    if (loading) {
      button.dataset.originalText = button.textContent;
      button.disabled = true;
      button.innerHTML = `<span class="loading"></span> Loading...`;
    } else {
      button.disabled = false;
      button.textContent = button.dataset.originalText || button.textContent;
    }
  };

  // ---------- Dark Mode ----------
  function initDarkMode() {
    const darkToggle = document.getElementById("darkModeToggle");
    const htmlEl = document.documentElement;

    const savedTheme = localStorage.getItem("iot_theme");
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (savedTheme === "dark" || (!savedTheme && systemDark)) {
      htmlEl.classList.add("dark-theme");
      if (darkToggle) darkToggle.innerHTML = "&#9728;&#65039;";
    } else {
      htmlEl.classList.remove("dark-theme");
      if (darkToggle) darkToggle.innerHTML = "&#127769;";
    }
  }

  window.toggleDarkMode = function toggleDarkMode() {
    const htmlEl = document.documentElement;
    const darkToggle = document.getElementById("darkModeToggle");
    const isDark = htmlEl.classList.toggle("dark-theme");

    localStorage.setItem("iot_theme", isDark ? "dark" : "light");

    if (darkToggle) {
      darkToggle.innerHTML = isDark ? "&#9728;&#65039;" : "&#127769;";
    }

    window.showToast(isDark ? "Evening Showroom theme enabled" : "Warm Daylight theme enabled", "info");
  };

  // ---------- WebSocket & Demo Live Sync ----------
  let socket = null;

  function loadSocketIOScript() {
    if (typeof window.io === "function") return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.socket.io/4.7.5/socket.io.min.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Socket.IO client"));
      document.head.appendChild(script);
    });
  }

  function updateWSStatusUI(connected, isDemo = false) {
    const wsIndicator = document.getElementById("wsStatusIndicator");
    if (wsIndicator) {
      wsIndicator.className = connected
        ? "ws-status ws-online"
        : "ws-status ws-offline";
      wsIndicator.innerHTML = connected
        ? (isDemo ? "&#9679; Demo Live" : "&#9679; Live")
        : "&#9679; Offline";
    }
  }

  function updateDeviceCardUI(deviceId, newStatus) {
    const cards = document.querySelectorAll(`[data-device="${deviceId}"], [data-device-id="${deviceId}"]`);
    cards.forEach((card) => {
      const isOnline = newStatus === "online";
      card.classList.toggle("device-online", isOnline);
      card.classList.toggle("device-offline", !isOnline);

      const statusEl = card.querySelector(".device-status, .badge");
      if (statusEl) {
        statusEl.textContent = isOnline ? "online" : "offline";
        statusEl.className = statusEl.classList.contains("badge")
          ? `badge ${isOnline ? "status-online" : "status-offline"}`
          : `device-status status-${isOnline ? "online" : "offline"}`;
      }
    });
  }

  window.addEventListener("u3-demo-device-event", (e) => {
    const data = e.detail;
    if (!data) return;
    window.showToast(`Device "${data.device_name}" is now ${data.new_status}`, "info", "U3 Live Sync");
    updateDeviceCardUI(data.device_id, data.new_status);
  });

  async function initWebSocket() {
    if (!document.getElementById("wsStatusIndicator") && !document.getElementById("quickControls")) {
      return;
    }

    if (window.IS_STATIC_DEMO) {
      updateWSStatusUI(true, true);
      return;
    }

    try {
      // Probe if Flask Socket.IO endpoint exists before opening persistent polling loop
      const probe = await fetch(`${window.SITE_ROOT}/socket.io/?EIO=4&transport=polling`, { method: "GET" }).catch(() => null);
      if (!probe || !probe.ok) {
        if (window.IS_STATIC_DEMO) {
          updateWSStatusUI(true, true);
        } else {
          updateWSStatusUI(false);
        }
        return;
      }

      await loadSocketIOScript();
      socket = window.io(window.location.origin, { transports: ["websocket", "polling"] });

      socket.on("connect", () => {
        socket.emit("join_dashboard");
        updateWSStatusUI(true);
      });

      socket.on("disconnect", () => {
        updateWSStatusUI(false);
      });

      socket.on("device_status_changed", (data) => {
        window.showToast(`Device "${data.device_name}" is now ${data.new_status}`, "info", "Real-time Update");

        if (typeof window.updateDeviceStatus === "function") {
          window.updateDeviceStatus(data.device_id, data.new_status, data.device_name);
        }
        if (typeof window.loadStats === "function") {
          window.loadStats();
        }
        if (typeof window.loadDevices === "function") {
          window.loadDevices();
        }

        updateDeviceCardUI(data.device_id, data.new_status);
      });
    } catch (e) {
      updateWSStatusUI(window.IS_STATIC_DEMO, window.IS_STATIC_DEMO);
    }
  }

  // ---------- Load Effects Engine Automatically ----------
  function ensureWowEffectsLoaded() {
    if (typeof window.initWowEffects === "function") {
      window.initWowEffects();
      return;
    }
    const existing = document.querySelector('script[src*="js/wow.js"]');
    if (existing) {
      existing.addEventListener("load", () => {
        if (typeof window.initWowEffects === "function") window.initWowEffects();
      });
      return;
    }
    const s = document.createElement("script");
    s.src = `${window.SITE_ROOT}/assets/js/wow.js`;
    s.async = true;
    s.onload = () => {
      if (typeof window.initWowEffects === "function") window.initWowEffects();
    };
    document.head.appendChild(s);
  }

  // ---------- Initialize on DOM Ready ----------
  function bootstrapApp() {
    window.updateAuthUI();
    initMobileMenu();
    initNavbarScroll();
    initDarkMode();
    initWebSocket();
    ensureWowEffectsLoaded();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapApp);
  } else {
    bootstrapApp();
  }
}
