/**
 * API client for U3 Smart website.
 * Automatically uses the live Flask API when running with the Python server,
 * and seamlessly falls back to the in-browser U3 Smart Demo Engine on GitHub Pages / static hosting.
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
  window.API_BASE = window.SITE_ROOT + "/api";
  window.tokenKey = "iot_auth_token";

  window.navigateTo = function navigateTo(page) {
    const clean = page.replace(/^\.?\//, "");
    window.location.href = clean ? `${window.SITE_ROOT}/${clean}` : `${window.SITE_ROOT}/`;
  };

  // Detect GitHub Pages or file:// static preview immediately (zero 404 console noise)
  window.IS_STATIC_DEMO =
    window.location.hostname.endsWith(".github.io") ||
    window.location.protocol === "file:";

  window.getToken = function getToken() {
    return localStorage.getItem(window.tokenKey);
  };

  window.setToken = function setToken(token) {
    localStorage.setItem(window.tokenKey, token);
  };

  window.removeToken = function removeToken() {
    localStorage.removeItem(window.tokenKey);
  };

  let demoScriptPromise = null;
  function ensureDemoBackend() {
    if (typeof window.handleDemoApiRequest === "function") {
      return Promise.resolve();
    }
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
    } catch (networkErr) {
      // Static server / offline fallback
      window.IS_STATIC_DEMO = true;
      await ensureDemoBackend();
      return window.handleDemoApiRequest(normalized, options);
    }

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    // If hosted on a static HTTP server (e.g. Netlify, Cloudflare Pages, python -m http.server),
    // /api/* returns HTML 404 or 405 instead of JSON -> switch cleanly to Demo Mode!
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
