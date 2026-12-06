/**
 * IoT Smart Home Company - Global UI JavaScript
 * Handles toast notifications, mobile menu, navbar state, auth, and loading UI.
 */

const API_BASE = window.location.origin + "/api";
const tokenKey = "iot_auth_token";

// ---------- Token Helpers ----------
function getToken() {
  return localStorage.getItem(tokenKey);
}
function setToken(token) {
  localStorage.setItem(tokenKey, token);
}
function removeToken() {
  localStorage.removeItem(tokenKey);
}

// ---------- Toast System ----------
const toastContainer = (() => {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  return container;
})();

function showToast(message, type = "success", title = null) {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  const iconMap = {
    success: "&#10003;",
    error: "&#10007;",
    warning: "&#9888;",
  };

  toast.innerHTML = `
    <div class="toast-content">
      <div class="toast-icon toast-${type}">${iconMap[type] || iconMap.success}</div>
      <div class="toast-message">${title ? `<strong>${title}</strong><br>${message}` : message}</div>
      <button class="toast-close" onclick="this.closest('.toast').remove()">&#10006;</button>
    </div>
  `;

  toastContainer.appendChild(toast);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

// ---------- API Client ----------
async function apiRequest(endpoint, options = {}) {
  const url = endpoint.startsWith("http") ? endpoint : API_BASE + endpoint;
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      removeToken();
      if (window.location.pathname !== "/login.html") {
        window.location.href = "/login.html";
      }
      throw new Error("Authentication required");
    }

    if (!response.ok) {
      const err = new Error(data.error || "Request failed");
      err.status = response.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (err) {
    if (!(err instanceof Error && err.status)) {
      throw err;
    }
    throw err;
  }
}

const api = {
  get: (endpoint) => apiRequest(endpoint, { method: "GET" }),
  post: (endpoint, body) => apiRequest(endpoint, { method: "POST", body: JSON.stringify(body) }),
  put: (endpoint, body) => apiRequest(endpoint, { method: "PUT", body: JSON.stringify(body) }),
  delete: (endpoint) => apiRequest(endpoint, { method: "DELETE" }),
};

// ---------- Auth UI ----------
function updateAuthUI() {
  const token = getToken();
  const loginBtns = document.querySelectorAll("[data-login-btn]");
  const userDisplays = document.querySelectorAll("[data-user-display]");

  loginBtns.forEach((btn) => {
    const isLoggedInBtn = btn.dataset.authState === "logged-in";
    const shouldShow = token ? isLoggedInBtn : !isLoggedInBtn;

    if (shouldShow) {
      btn.style.display = "";
      if (token) {
        btn.textContent = "Client Portal";
        btn.onclick = () => { window.location.href = "/dashboard.html"; };
        btn.classList.remove("secondary");
        btn.classList.add("primary-style");
      } else {
        btn.textContent = "Login";
        btn.onclick = () => { window.location.href = "/login.html"; };
        btn.classList.remove("primary-style");
      }
    } else {
      btn.style.display = "none";
    }
  });

  userDisplays.forEach((el) => {
    el.classList.toggle("hidden", !token);
  });
}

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
  closeBtn.addEventListener("click", closeMenu);
  overlay.addEventListener("click", closeMenu);

  // Mobile dashboard/login button handlers
  const mobileDashboardBtn = document.getElementById("mobileDashboardBtn");
  const mobileLoginBtn = document.getElementById("mobileLoginBtn");
  if (mobileDashboardBtn) {
    mobileDashboardBtn.addEventListener("click", () => {
      closeMenu();
      if (getToken()) { window.location.href = "/dashboard.html"; } else { window.location.href = "/login.html"; }
    });
  }
  if (mobileLoginBtn) {
    mobileLoginBtn.addEventListener("click", () => {
      closeMenu();
      window.location.href = "/login.html";
    });
  }

  // Close on escape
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
function setButtonLoading(button, loading) {
  if (!button) return;
  if (loading) {
    button.dataset.originalText = button.textContent;
    button.disabled = true;
    button.innerHTML = `<span class="loading"></span> Loading...`;
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText || button.textContent;
  }
}

// ---------- Dark Mode ----------
function initDarkMode() {
  const darkToggle = document.getElementById("darkModeToggle");
  const htmlEl = document.documentElement;
  
  // Check saved preference or system preference
  const savedTheme = localStorage.getItem("iot_theme");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  
  if (savedTheme === "dark" || (!savedTheme && systemDark)) {
    htmlEl.classList.add("dark-theme");
    if (darkToggle) darkToggle.innerHTML = "&#x1F319;"; // sun icon
  } else {
    htmlEl.classList.remove("dark-theme");
    if (darkToggle) darkToggle.innerHTML = "&#x1F31A;"; // moon icon
  }
}

function toggleDarkMode() {
  const htmlEl = document.documentElement;
  const darkToggle = document.getElementById("darkModeToggle");
  const isDark = htmlEl.classList.toggle("dark-theme");
  
  localStorage.setItem("iot_theme", isDark ? "dark" : "light");
  
  if (darkToggle) {
    darkToggle.innerHTML = isDark ? "&#x1F319;" : "&#x1F31A;";
  }
  
  showToast(isDark ? "Dark mode enabled" : "Light mode enabled", "info");
}

// ---------- WebSocket ----------
let socket = null;
let wsConnected = false;

function initWebSocket() {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${protocol}//${window.location.host}`;
  
  try {
    socket = io(wsUrl, { transports: ["websocket", "polling"] });
    
    socket.on("connect", () => {
      wsConnected = true;
      socket.emit("join_dashboard");
      updateWSStatusUI(true);
    });
    
    socket.on("disconnect", () => {
      wsConnected = false;
      updateWSStatusUI(false);
    });
    
    socket.on("device_status_changed", (data) => {
      // Show toast for real-time updates
      showToast(`Device "${data.device_name}" is now ${data.new_status}`, "info", "Real-time Update");
      
      // Update dashboard if on dashboard page
      if (typeof updateDeviceStatus === "function") {
        updateDeviceStatus(data.device_id, data.new_status, data.device_name);
      }
      
      // Update any device cards on the page
      updateDeviceCardUI(data.device_id, data.new_status);
    });
    
  } catch (e) {
    console.warn("WebSocket connection failed:", e);
    wsConnected = false;
    updateWSStatusUI(false);
  }
}

function updateWSStatusUI(connected) {
  const wsIndicator = document.getElementById("wsStatusIndicator");
  if (wsIndicator) {
    wsIndicator.className = connected 
      ? "ws-status ws-online" 
      : "ws-status ws-offline";
    wsIndicator.innerHTML = connected 
      ? "&#x1F4E7; Live" 
      : "&#x1F4E7; Disconnected";
  }
}

function updateDeviceCardUI(deviceId, newStatus) {
  // Update any device card on the current page
  const cards = document.querySelectorAll(`[data-device="${deviceId}"], [data-device-id="${deviceId}"]`);
  cards.forEach((card) => {
    const isOnline = newStatus === "online";
    card.classList.toggle("device-online", isOnline);
    card.classList.toggle("device-offline", !isOnline);
    
    const statusEl = card.querySelector(".device-status");
    if (statusEl) {
      statusEl.textContent = isOnline ? "Online" : "Offline";
      statusEl.className = `device-status status-${isOnline ? 'online' : 'offline'}`;
    }
    
    const toggle = card.querySelector(".device-toggle");
    if (toggle) {
      if (isOnline) {
        toggle.style.background = "#22c55e";
        const knob = toggle.querySelector("::after") || toggle;
        // Can't easily manipulate ::after, so we just toggle class
      }
    }
  });
}

// ---------- Initialize on DOM Ready ----------
document.addEventListener("DOMContentLoaded", () => {
  updateAuthUI();
  initMobileMenu();
  initNavbarScroll();
  initDarkMode();
  initWebSocket();

  // Initialize wow effects if available
  if (typeof initWowEffects === "function") {
    initWowEffects();
  }

  // Global AJAX error handler for fetch-based toasts
  const origFetch = window.fetch;
  window.fetch = async (...args) => {
    try {
      const res = await origFetch(...args);
      return res;
    } catch (err) {
      // Don't show toast for 401 (handled by redirect)
      throw err;
    }
  };
});

// Expose globally
window.api = window.api || api;
window.showToast = showToast;
window.getToken = getToken;
window.setToken = setToken;
window.removeToken = removeToken;
window.updateAuthUI = updateAuthUI;
