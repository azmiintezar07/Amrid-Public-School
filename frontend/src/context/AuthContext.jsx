import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch, clearStoredToken, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

function isJwtExpiredLocally(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (typeof payload?.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('admin');
  const [checking, setChecking] = useState(() => Boolean(getStoredToken()));

  const checkSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token || isJwtExpiredLocally(token)) {
      if (token) clearStoredToken();
      setAuthenticated(false);
      setChecking(false);
      return;
    }

    setChecking(true);
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timerId = controller ? setTimeout(() => controller.abort(), 7000) : null;

    try {
      const res = await apiFetch('/api/check-session', controller ? { signal: controller.signal } : {});
      const data = await res.json();
      if (data.success) {
        setAuthenticated(true);
        setUsername(data.username || 'admin');
      } else {
        clearStoredToken();
        setAuthenticated(false);
      }
    } catch {
      setAuthenticated(false);
    } finally {
      if (timerId) clearTimeout(timerId);
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
    const onUnauthorized = () => setAuthenticated(false);
    window.addEventListener('aps:unauthorized', onUnauthorized);
    return () => window.removeEventListener('aps:unauthorized', onUnauthorized);
  }, [checkSession]);

  const login = useCallback(async (user, password, remember) => {
    const res = await apiFetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user, password })
    });
    const data = await res.json();
    if (data.success && data.token) {
      setStoredToken(data.token, remember);
      setAuthenticated(true);
      setUsername(data.username || user);
      return { success: true };
    }
    return { success: false, message: data.message || 'Invalid username or password.' };
  }, []);

  const updateAuthSession = useCallback(({ token, username: nextUser } = {}) => {
    if (token) {
      const wasRemembered = Boolean(localStorage.getItem('aps_admin_token'));
      setStoredToken(token, wasRemembered);
    }
    if (nextUser) {
      setUsername(nextUser);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/logout', { method: 'POST' });
    } catch {}
    clearStoredToken();
    setAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ authenticated, username, checking, login, logout, checkSession, updateAuthSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
