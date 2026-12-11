/**
 * client/src/services/api.js
 * Centralized API client for public & admin endpoints
 */

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function getApiUrl(endpoint) {
  if (!API_BASE) return endpoint;
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE}${path}`;
}

export function getStoredToken() {
  return sessionStorage.getItem('aps_admin_token') || localStorage.getItem('aps_admin_token') || '';
}

export function setStoredToken(token, remember = false) {
  if (remember) {
    localStorage.setItem('aps_admin_token', token);
    sessionStorage.removeItem('aps_admin_token');
  } else {
    sessionStorage.setItem('aps_admin_token', token);
    localStorage.removeItem('aps_admin_token');
  }
}

export function clearStoredToken() {
  sessionStorage.removeItem('aps_admin_token');
  localStorage.removeItem('aps_admin_token');
}

export async function apiFetch(endpoint, options = {}) {
  const url = getApiUrl(endpoint);
  const token = getStoredToken();

  const headers = { ...(options.headers || {}) };
  if (token && !headers.Authorization && !headers.authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers
  });

  if ((response.status === 401 || response.status === 403) && endpoint !== '/api/login' && endpoint !== '/api/check-session') {
    clearStoredToken();
    window.dispatchEvent(new CustomEvent('aps:unauthorized'));
  }

  return response;
}

export async function fetchPublicContent() {
  const res = await fetch(getApiUrl(`/api/content?t=${Date.now()}`));
  if (!res.ok) throw new Error('Failed to load school content');
  return await res.json();
}

export async function submitAdmissionEnquiry(payload) {
  const res = await fetch(getApiUrl('/api/enquiry'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await res.json();
}

export async function submitContactMessage(payload) {
  const res = await fetch(getApiUrl('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await res.json();
}
