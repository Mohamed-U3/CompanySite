/**
 * API client for U3 Smart website.
 * - Local / Render same-origin: uses local Flask API (/api/*)
 * - GitHub Pages (*.github.io): connects to Render Cloud API (window.U3_CONFIG.CLOUD_API_ORIGIN)
 *   and gracefully falls back to the Demo Engine while Render wakes up or before first deploy.
 */
if (!window.__iotApiInitialized) {
  window.__iotApiInitialized = true;

  function detectSiteRoot() {
    const scriptEl =
      document.currentScript ||
      document.querySelector('script[src*="js/api.js"]') ||
      document.querySelector('script[src*="js/app.js"]');
    if (scriptEl && scriptEl.src) {
      return scriptEl.src.replace(/\/(assets|static)\/js\/(api|app)\.js(\?.*)?$/, "");
    }
    return window.location.origin;
  }

  window.SITE_ROOT = window.SITE_ROOT || detectSiteRoot();
  window.tokenKey = "iot_auth_token";

  window.navigateTo = function navigateTo(page) {
    const clean = page.replace(/^\.?\//, "");
    window.location.href = clean ? `${window.SITE_ROOT}/${clean}` : `${window.SITE_ROOT}/`;
  };

  // Security: the API origin comes ONLY from assets/js/config.js. A ?api=... URL override used
  // to be persisted to localStorage, which let anyone send a crafted link that silently routed
  // that visitor's future logins (username + password) to an attacker-controlled server.
  try {
    localStorage.removeItem("u3_cloud_api_origin");
  } catch (_) {}

  window.esc = window.esc || function esc(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  window.getToken = function getToken() {
    return localStorage.getItem(window.tokenKey);
  };

  window.setToken = function setToken(token) {
    localStorage.setItem(window.tokenKey, token);
  };

  window.removeToken = function removeToken() {
    localStorage.removeItem(window.tokenKey);
  };

  const isGithubPages = window.location.hostname.endsWith(".github.io");
  const isFileProtocol = window.location.protocol === "file:";

  let configPromise = null;
  function ensureCloudConfig() {
    if (window.U3_CONFIG) return Promise.resolve(window.U3_CONFIG);
    if (!configPromise) {
      configPromise = new Promise((resolve) => {
        const s = document.createElement("script");
        s.src = `${window.SITE_ROOT}/assets/js/config.js`;
        s.onload = () => resolve(window.U3_CONFIG || {});
        s.onerror = () => resolve({});
        document.head.appendChild(s);
      });
    }
    return configPromise;
  }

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

  let backendCheckPromise = null;
  window.resolveBackendOrigin = async function resolveBackendOrigin() {
    if (isFileProtocol) {
      window.IS_STATIC_DEMO = true;
      window.BACKEND_ORIGIN = null;
      return null;
    }

    if (!isGithubPages) {
      window.BACKEND_ORIGIN = window.SITE_ROOT;
      window.API_BASE = window.SITE_ROOT + "/api";
      return window.BACKEND_ORIGIN;
    }

    if (backendCheckPromise) return backendCheckPromise;

    backendCheckPromise = (async () => {
      const cfg = await ensureCloudConfig();
      const cloudOrigin = (cfg.CLOUD_API_ORIGIN || "").replace(/\/+$/, "");

      if (!cloudOrigin) {
        window.IS_STATIC_DEMO = true;
        return null;
      }

      window.BACKEND_ORIGIN = cloudOrigin;
      window.API_BASE = cloudOrigin + "/api";

      // Fast health probe (4s) so GitHub Pages never hangs if Render is waking up or not deployed yet
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        const res = await fetch(`${cloudOrigin}/api/health`, {
          method: "GET",
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (res.ok) {
          window.IS_STATIC_DEMO = false;
          window.CLOUD_API_ONLINE = true;
          window.dispatchEvent(new CustomEvent("u3-cloud-ready", { detail: { origin: cloudOrigin } }));
          return cloudOrigin;
        }
      } catch (_) {
        clearTimeout(timer);
        // Trigger a background wake-up request for Render free tier spin-up (up to 45s)
        fetch(`${cloudOrigin}/api/health`, { method: "GET" })
          .then((r) => {
            if (r && r.ok) {
              window.IS_STATIC_DEMO = false;
              window.CLOUD_API_ONLINE = true;
              window.dispatchEvent(new CustomEvent("u3-cloud-ready", { detail: { origin: cloudOrigin } }));
            }
          })
          .catch(() => {});
      }

      window.IS_STATIC_DEMO = true;
      return null;
    })();

    return backendCheckPromise;
  };

  window.API_BASE = window.SITE_ROOT + "/api";

  window.apiRequest = async function apiRequest(endpoint, options = {}) {
    let normalized = endpoint;
    if (!endpoint.startsWith("http")) {
      if (endpoint.startsWith("/api/")) {
        normalized = endpoint.slice(4);
      } else if (!endpoint.startsWith("/")) {
        normalized = "/" + endpoint;
      }
    }

    const origin = await window.resolveBackendOrigin();

    if (window.IS_STATIC_DEMO || !origin) {
      await ensureDemoBackend();
      return window.handleDemoApiRequest(normalized, options);
    }

    const url = endpoint.startsWith("http") ? endpoint : origin + "/api" + normalized;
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
      await ensureDemoBackend();
      return window.handleDemoApiRequest(normalized, options);
    }

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    if (!isJson && (response.status === 404 || response.status === 405 || response.status === 501)) {
      window.IS_STATIC_DEMO = true;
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
