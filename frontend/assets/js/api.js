/**
 * API client for IoT Smart Home Company website.
 * Handles fetch requests with automatic JWT token injection.
 */
const API_BASE = window.location.origin + "/api";
const tokenKey = "iot_auth_token";

function getToken() {
  return localStorage.getItem(tokenKey);
}

function setToken(token) {
  localStorage.setItem(tokenKey, token);
}

function removeToken() {
  localStorage.removeItem(tokenKey);
}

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
    throw err;
  }
}

const api = {
  get: (endpoint) => apiRequest(endpoint, { method: "GET" }),
  post: (endpoint, body) => apiRequest(endpoint, { method: "POST", body: JSON.stringify(body) }),
  put: (endpoint, body) => apiRequest(endpoint, { method: "PUT", body: JSON.stringify(body) }),
  delete: (endpoint) => apiRequest(endpoint, { method: "DELETE" }),
};
