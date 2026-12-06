/**
 * API client for IoT Smart Home Company website.
 * Handles fetch requests with automatic JWT token injection.
 * Guarded against duplicate script inclusions across pages.
 */
if (!window.__iotApiInitialized) {
  window.__iotApiInitialized = true;

  window.API_BASE = window.location.origin + "/api";
  window.tokenKey = "iot_auth_token";

  window.getToken = function getToken() {
    return localStorage.getItem(window.tokenKey);
  };

  window.setToken = function setToken(token) {
    localStorage.setItem(window.tokenKey, token);
  };

  window.removeToken = function removeToken() {
    localStorage.removeItem(window.tokenKey);
  };

  window.apiRequest = async function apiRequest(endpoint, options = {}) {
    let normalized = endpoint;
    if (!endpoint.startsWith("http")) {
      if (endpoint.startsWith("/api/")) {
        normalized = endpoint.slice(4);
      } else if (!endpoint.startsWith("/")) {
        normalized = "/" + endpoint;
      }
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

    const config = {
      ...options,
      headers,
    };

    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      const isAuthEndpoint = normalized.startsWith("/auth/login") || normalized.startsWith("/auth/register");
      if (!isAuthEndpoint) {
        window.removeToken();
        if (window.location.pathname !== "/login.html") {
          window.location.href = "/login.html";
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
