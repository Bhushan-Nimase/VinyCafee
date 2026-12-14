// Talks to the ASP.NET API.
// In development the Vite dev server proxies /api and /images to the backend (see vite.config.js),
// so VITE_API_URL can stay empty. Set it only if the browser should call the API directly
// (then the API's CORS settings must allow this origin).
const ORIGIN = (import.meta.env?.VITE_API_URL ?? '').replace(/\/+$/, '');

export const API_ORIGIN = ORIGIN;
const API_BASE = `${ORIGIN}/api`;
const AUTH_KEY = 'velvet_vinyl_auth_v1';

const expiryListeners = new Set();

function tokenExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

/** The signed-in user ({ token, role, fullName, email }) or null. Expired tokens are discarded. */
export function loadAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const auth = JSON.parse(raw);
    if (!auth?.token || tokenExpiry(auth.token) <= Date.now()) {
      localStorage.removeItem(AUTH_KEY);
      return null;
    }
    return auth;
  } catch {
    return null;
  }
}

export function saveAuth(auth) {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  } catch {
    // Ignore storage errors (private mode, quota)
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {
    // Ignore storage errors
  }
}

/** Called when the API rejects our token (expired or revoked). */
export function onAuthExpired(listener) {
  expiryListeners.add(listener);
  return () => expiryListeners.delete(listener);
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function errorMessage(status, data) {
  if (typeof data === 'string' && data) return data;
  if (data?.errors) {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && first[0]) return first[0];
  }
  if (data?.title) return data.title;
  if (status === 403) return "You don't have permission to do that.";
  if (status === 429) return 'Too many attempts. Please wait a minute and try again.';
  return `Something went wrong (${status}).`;
}

export async function apiFetch(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  const auth = loadAuth();
  if (auth) headers.Authorization = `Bearer ${auth.token}`;

  // FormData sets its own multipart boundary, so leave Content-Type alone for uploads.
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json';

  let encodedBody;
  if (body !== undefined) {
    encodedBody = isFormData ? body : JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: encodedBody,
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError("Can't reach the server. Make sure the API is running.", 0);
  }

  const text = await res.text();
  let data = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // plain-text reply
  }

  if (res.status === 401 && auth) {
    clearAuth();
    expiryListeners.forEach((listener) => listener());
    throw new ApiError('Your session expired. Please sign in again.', 401);
  }
  if (!res.ok) throw new ApiError(errorMessage(res.status, data), res.status);
  return data;
}
