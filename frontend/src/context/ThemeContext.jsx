import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const ThemeContext = createContext(null);

function getSystemTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('aps_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {}
  return getSystemTheme();
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);

  const applyTheme = useCallback((nextTheme, persist = true) => {
    setThemeState(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', persist ? nextTheme : 'light dark');
    }
    if (persist) {
      try {
        localStorage.setItem('aps_theme', nextTheme);
      } catch {}
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const onStorage = (e) => {
      if (e.key === 'aps_theme') {
        const next = e.newValue === 'dark' || e.newValue === 'light' ? e.newValue : getSystemTheme();
        applyTheme(next, false);
      }
    };
    window.addEventListener('storage', onStorage);

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onSystemChange = (e) => {
      try {
        if (!localStorage.getItem('aps_theme')) {
          applyTheme(e.matches ? 'dark' : 'light', false);
        }
      } catch {}
    };
    mq?.addEventListener?.('change', onSystemChange);

    return () => {
      window.removeEventListener('storage', onStorage);
      mq?.removeEventListener?.('change', onSystemChange);
    };
  }, [applyTheme, theme]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  }, [theme, applyTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme: (t) => applyTheme(t, true) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
