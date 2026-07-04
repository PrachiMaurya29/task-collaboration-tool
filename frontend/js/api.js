/**
 * api.js
 * Centralized fetch wrapper for talking to the backend REST API.
 * Automatically attaches the JWT token (if present) and handles
 * common error cases (401 -> redirect to login).
 */

const API_BASE_URL = '/api';

const Api = {
  getToken() {
    return localStorage.getItem('token');
  },

  getCurrentUser() {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },

  setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  /**
   * Core request helper.
   * @param {string} endpoint - e.g. '/tasks' or '/tasks/123'
   * @param {object} options - fetch options (method, body, etc.)
   * @param {boolean} requireAuth - whether to attach Authorization header
   */
  async request(endpoint, options = {}, requireAuth = true) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (requireAuth) {
      const token = this.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    let response;
    try {
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });
    } catch (networkErr) {
      // Network failure (server down, no connection, etc.)
      throw new Error('Unable to reach the server. Please check your connection and try again.');
    }

    let data;
    try {
      data = await response.json();
    } catch (parseErr) {
      data = { success: false, message: 'Unexpected server response' };
    }

    if (!response.ok) {
      // Auto-logout on auth failure (expired/invalid token)
      if (response.status === 401 && requireAuth) {
        this.clearSession();
        if (!window.location.pathname.endsWith('login.html') &&
            !window.location.pathname.endsWith('register.html')) {
          window.location.href = 'login.html';
        }
      }
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  },

  get(endpoint, requireAuth = true) {
    return this.request(endpoint, { method: 'GET' }, requireAuth);
  },

  post(endpoint, body, requireAuth = true) {
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) }, requireAuth);
  },

  put(endpoint, body, requireAuth = true) {
    return this.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }, requireAuth);
  },

  delete(endpoint, requireAuth = true) {
    return this.request(endpoint, { method: 'DELETE' }, requireAuth);
  },
};
