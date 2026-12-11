import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch, clearStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('admin');
  const [checking, setChecking] = useState(true);

  const checkSession = useCallback(async () => {
    setChecking(true);
    try {
      const res = await apiFetch('/api/check-session');
      const data = await res.json();
      if (data.success) {
        setAuthenticated(true);
        setUsername(data.username || 'admin');
      } else {
        setAuthenticated(false);
      }
    } catch {
      setAuthenticated(false);
    } finally {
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

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/logout', { method: 'POST' });
    } catch {}
    clearStoredToken();
    setAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ authenticated, username, checking, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
