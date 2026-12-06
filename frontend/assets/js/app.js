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

// ---------- Initialize on DOM Ready ----------
document.addEventListener("DOMContentLoaded", () => {
  updateAuthUI();
  initMobileMenu();
  initNavbarScroll();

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
