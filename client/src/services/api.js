import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api';

const TOKEN_STORAGE_KEY = 'announcehub_auth_token';

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractApiError(err, fallback = 'An unexpected error occurred') {
  const apiErr = err?.response?.data?.error;
  if (apiErr) {
    const fieldErrors = {};
    if (Array.isArray(apiErr.details)) {
      for (const item of apiErr.details) {
        if (item.field) {
          fieldErrors[item.field] = item.message;
        }
      }
    }
    return {
      message: apiErr.message || fallback,
      code: apiErr.code || 'ERROR',
      fieldErrors,
      status: err?.response?.status,
    };
  }
  return {
    message: err?.message || fallback,
    code: 'NETWORK_ERROR',
    fieldErrors: {},
    status: err?.response?.status || 0,
  };
}

export default api;
