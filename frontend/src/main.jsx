import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/public.css';
import './styles/admin.css';
import './styles/overrides.css';

// Capture Chrome/Android PWA install prompt early before React mounts
if (typeof window !== 'undefined') {
  window.__apsInstallPrompt = window.__apsInstallPrompt || null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__apsInstallPrompt = e;
    window.dispatchEvent(new CustomEvent('aps:install-ready'));
  });

  window.addEventListener('appinstalled', () => {
    window.__apsInstallPrompt = null;
    window.dispatchEvent(new CustomEvent('aps:app-installed'));
  });

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
