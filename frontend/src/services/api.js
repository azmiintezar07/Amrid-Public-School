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

export function broadcastContentSync() {
  try {
    localStorage.setItem('aps_content_updated_at', String(Date.now()));
  } catch {}
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('aps_content_sync');
      ch.postMessage({ type: 'content_updated', at: Date.now() });
      ch.close();
    }
  } catch {}
}

export function broadcastSubmissionsSync() {
  try {
    localStorage.setItem('aps_submissions_updated_at', String(Date.now()));
  } catch {}
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('aps_submissions_sync');
      ch.postMessage({ type: 'submissions_updated', at: Date.now() });
      ch.close();
    }
  } catch {}
}

export async function apiFetch(endpoint, options = {}) {
  const { skipAuthRedirect = false, ...fetchOptions } = options;
  const url = getApiUrl(endpoint);
  const token = getStoredToken();

  const headers = { ...(fetchOptions.headers || {}) };
  if (token && !headers.Authorization && !headers.authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    cache: 'no-store',
    ...fetchOptions,
    credentials: 'include',
    headers
  });

  const isAuthBypassPath =
    endpoint === '/api/login' ||
    endpoint === '/api/check-session' ||
    endpoint.startsWith('/api/forgot-password/');

  if ((response.status === 401 || response.status === 403) && !skipAuthRedirect && !isAuthBypassPath) {
    clearStoredToken();
    window.dispatchEvent(new CustomEvent('aps:unauthorized'));
  }

  return response;
}

export async function fetchPublicContent() {
  const res = await fetch(getApiUrl(`/api/content?t=${Date.now()}`), {
    cache: 'no-store'
  });
  if (!res.ok) throw new Error('Failed to load school content');
  return await res.json();
}

export async function submitAdmissionEnquiry(payload) {
  const res = await fetch(getApiUrl('/api/enquiry'), {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && data.success === undefined) {
    return { success: false, message: data.message || 'Server error submitting admission enquiry.' };
  }
  if (data.success) broadcastSubmissionsSync();
  return data;
}

export async function submitContactMessage(payload) {
  const res = await fetch(getApiUrl('/api/contact'), {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && data.success === undefined) {
    return { success: false, message: data.message || 'Server error sending contact message.' };
  }
  if (data.success) broadcastSubmissionsSync();
  return data;
}
