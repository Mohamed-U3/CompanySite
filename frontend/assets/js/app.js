/**
 * U3 Smart - Global UI JavaScript
 * Connects to Render Cloud API + Socket.IO when hosted on GitHub Pages,
 * or same-origin Flask when running locally / on Render directly.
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
  window.tokenKey = window.tokenKey || "iot_auth_token";

  // ---------- HTML escaping ----------
  // Every value that comes from the API (and therefore possibly from a public form)
  // must pass through esc() before being placed into innerHTML / template strings.
  window.esc = window.esc || function esc(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  window.navigateTo = window.navigateTo || function navigateTo(page) {
    const clean = page.replace(/^\.?\//, "");
    window.location.href = clean ? `${window.SITE_ROOT}/${clean}` : `${window.SITE_ROOT}/`;
  };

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

  // ---------- Ensure api.js is loaded ----------
  let apiScriptPromise = null;
  function ensureApiClient() {
    if (window.api && typeof window.resolveBackendOrigin === "function") {
      return Promise.resolve();
    }
    if (!apiScriptPromise) {
      apiScriptPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = `${window.SITE_ROOT}/assets/js/api.js`;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("Failed to load api.js"));
        document.head.appendChild(s);
      });
    }
    return apiScriptPromise;
  }

  if (!window.api) {
    window.api = {
      get: async (ep) => { await ensureApiClient(); return window.api.get(ep); },
      post: async (ep, body) => { await ensureApiClient(); return window.api.post(ep, body); },
      put: async (ep, body) => { await ensureApiClient(); return window.api.put(ep, body); },
      delete: async (ep) => { await ensureApiClient(); return window.api.delete(ep); },
    };
  }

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
    toast.setAttribute("role", type === "error" ? "alert" : "status");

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
        <button class="toast-close" aria-label="Dismiss notification" onclick="this.closest('.toast').remove()">&#10006;</button>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  };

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

    // Mobile menu: show only the button that makes sense for the current auth state
    const mobileLogin = document.getElementById("mobileLoginBtn");
    const mobilePortal = document.getElementById("mobileDashboardBtn");
    if (mobileLogin && mobilePortal) {
      mobileLogin.style.display = token ? "none" : "";
      mobilePortal.style.display = token ? "" : "none";
    }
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
      btn.setAttribute("aria-expanded", "true");
      const first = menu.querySelector("a, button");
      if (first) first.focus();
    }

    function closeMenu() {
      if (!menu.classList.contains("open")) return;
      menu.classList.remove("open");
      overlay.classList.remove("open");
      document.body.style.overflow = "";
      btn.setAttribute("aria-expanded", "false");
      btn.focus();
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

  // ---------- WebSocket (Render Cloud + Local Flask + Demo Sync) ----------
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

  function updateWSStatusUI(connected, label = null) {
    const wsIndicator = document.getElementById("wsStatusIndicator");
    if (wsIndicator) {
      wsIndicator.className = connected
        ? "ws-status ws-online"
        : "ws-status ws-offline";
      wsIndicator.innerHTML = connected
        ? `&#9679; ${label || "Live"}`
        : "&#9679; Offline";
    }
  }

  function updateDeviceCardUI(deviceId, newStatus) {
    const safeId = String(deviceId).replace(/[^\w-]/g, "");
    const cards = document.querySelectorAll(`[data-device="${safeId}"], [data-device-id="${safeId}"]`);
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
    window.showToast(`Device "${window.esc(data.device_name)}" is now ${window.esc(data.new_status)}`, "info", "U3 Live Sync");
    updateDeviceCardUI(data.device_id, data.new_status);
  });

  async function connectSocketToOrigin(targetOrigin, isCloud) {
    if (socket) return;
    try {
      const probe = await fetch(`${targetOrigin}/socket.io/?EIO=4&transport=polling`, { method: "GET" }).catch(() => null);
      if (!probe || !probe.ok) {
        updateWSStatusUI(window.IS_STATIC_DEMO, window.IS_STATIC_DEMO ? "Demo Live" : null);
        return;
      }

      await loadSocketIOScript();
      socket = window.io(targetOrigin, { transports: ["websocket", "polling"] });

      socket.on("connect", () => {
        socket.emit("join_dashboard");
        updateWSStatusUI(true, isCloud ? "Cloud Live" : "Live");
      });

      socket.on("disconnect", () => {
        updateWSStatusUI(false);
      });

      socket.on("device_status_changed", (data) => {
        window.showToast(`Device "${window.esc(data.device_name)}" is now ${window.esc(data.new_status)}`, "info", "Real-time Update");
        if (typeof window.updateDeviceStatus === "function") {
          window.updateDeviceStatus(data.device_id, data.new_status, data.device_name);
        }
        if (typeof window.loadStats === "function") window.loadStats();
        if (typeof window.loadDevices === "function") window.loadDevices();
        updateDeviceCardUI(data.device_id, data.new_status);
      });
    } catch (_) {
      updateWSStatusUI(window.IS_STATIC_DEMO, window.IS_STATIC_DEMO ? "Demo Live" : null);
    }
  }

  async function initWebSocket() {
    if (!document.getElementById("wsStatusIndicator") && !document.getElementById("quickControls")) {
      return;
    }

    await ensureApiClient();
    const origin = await window.resolveBackendOrigin();

    if (origin && !window.IS_STATIC_DEMO) {
      const isCloud = origin !== window.SITE_ROOT;
      await connectSocketToOrigin(origin, isCloud);
    } else if (window.IS_STATIC_DEMO) {
      updateWSStatusUI(true, "Demo Live");
    }
  }

  // If Render finishes cold-booting in the background, connect live Socket.IO immediately
  window.addEventListener("u3-cloud-ready", (e) => {
    if (e.detail?.origin) {
      connectSocketToOrigin(e.detail.origin, true);
    }
  });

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

  // ---------- Load Language Engine (EN / AR) Automatically ----------
  function ensureI18nLoaded() {
    if (window.__u3I18nLoaded) return;
    const existing = document.querySelector('script[src*="js/i18n.js"]');
    if (existing) return;
    const s = document.createElement("script");
    s.src = `${window.SITE_ROOT}/assets/js/i18n.js`;
    s.async = true;
    document.head.appendChild(s);
  }

  // Fallback toggleLanguage if clicked before i18n.js finishes loading
  window.toggleLanguage = window.toggleLanguage || function toggleLanguage() {
    const next = localStorage.getItem("u3_lang") === "ar" ? "en" : "ar";
    localStorage.setItem("u3_lang", next);
    ensureI18nLoaded();
    setTimeout(() => {
      if (typeof window.setLanguage === "function") window.setLanguage(next, false);
    }, 150);
  };

  // ---------- Initialize on DOM Ready ----------
  function bootstrapApp() {
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
    window.updateAuthUI();
    initMobileMenu();
    initNavbarScroll();
    initDarkMode();
    initWebSocket();
    ensureWowEffectsLoaded();
    ensureI18nLoaded();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapApp);
  } else {
    bootstrapApp();
  }
}
