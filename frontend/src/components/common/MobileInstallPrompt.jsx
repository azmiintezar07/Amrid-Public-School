import React, { useEffect, useState } from 'react';
import { useContent } from '../../context/ContentContext';

const DISMISS_KEY = 'aps_install_dismissed_at';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const FALLBACK_SCHOOL_LOGO =
  'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/media-1786798848541-655607772.jpg';

function isMobileEnvironment() {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const narrowScreen = window.matchMedia && window.matchMedia('(max-width: 900px)').matches;
  return uaMobile || coarsePointer || narrowScreen;
}

function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isAlreadyInstalled() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
  );
}

export default function MobileInstallPrompt() {
  const { content } = useContent();
  const school = content?.school_info || {};
  const logoSrc = school.logo_url || FALLBACK_SCHOOL_LOGO;
  const schoolName = school.name || 'AMRID PUBLIC SCHOOL';

  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__apsInstallPrompt || null : null
  );
  const [showInstructions, setShowInstructions] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [isIos] = useState(() => isIosDevice());

  useEffect(() => {
    if (!isMobileEnvironment() || isAlreadyInstalled()) return undefined;

    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (dismissedAt && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS) {
        return undefined;
      }
    } catch {}

    const showIfNoModalOpen = () => {
      if (document.querySelector('dialog[open]')) return;
      setVisible(true);
    };

    const onInstallReady = () => {
      if (window.__apsInstallPrompt) {
        setDeferredPrompt(window.__apsInstallPrompt);
        showIfNoModalOpen();
      }
    };

    const onInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener('aps:install-ready', onInstallReady);
    window.addEventListener('aps:app-installed', onInstalled);

    // Show non-blocking prompt after initial paint settles on mobile
    const timer = setTimeout(() => {
      if (window.__apsInstallPrompt) {
        setDeferredPrompt(window.__apsInstallPrompt);
      }
      showIfNoModalOpen();
    }, 1800);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('aps:install-ready', onInstallReady);
      window.removeEventListener('aps:app-installed', onInstalled);
    };
  }, []);

  const dismissPrompt = () => {
    setVisible(false);
    setShowInstructions(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
  };

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || window.__apsInstallPrompt;
    if (promptEvent && typeof promptEvent.prompt === 'function') {
      setInstalling(true);
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        window.__apsInstallPrompt = null;
        setDeferredPrompt(null);
        if (choice?.outcome === 'accepted') {
          setVisible(false);
        } else {
          dismissPrompt();
        }
      } catch {
        setShowInstructions(true);
      } finally {
        setInstalling(false);
      }
      return;
    }

    setShowInstructions((v) => !v);
  };

  if (!visible) return null;

  return (
    <div
      className="mobile-install-region"
      role="region"
      aria-label="Install AMRID Public School App"
      aria-live="polite"
    >
      <div className="mobile-install-card">
        <div className="mobile-install-main">
          <span className="mobile-install-logo-shell">
            <img
              src={logoSrc}
              alt={`${schoolName} Logo`}
              className="mobile-install-icon"
              width="46"
              height="46"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/icons/icon-192.png';
              }}
            />
          </span>
          <div className="mobile-install-copy">
            <strong>{schoolName}</strong>
            <span>Install app for faster access &amp; updates</span>
          </div>
          <button
            type="button"
            className="mobile-install-close"
            onClick={dismissPrompt}
            aria-label="Close install prompt"
            title="Close"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {showInstructions && (
          <div className="mobile-install-steps">
            {isIos ? (
              <p>
                Tap <strong>Share</strong>{' '}
                <svg className="ios-share-inline" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>{' '}
                in Safari, then choose <strong>Add to Home Screen</strong>.
              </p>
            ) : (
              <p>
                Open your browser menu (<strong>&#8942;</strong>) and tap <strong>Install app</strong> or{' '}
                <strong>Add to Home screen</strong>.
              </p>
            )}
          </div>
        )}

        <div className="mobile-install-actions">
          <button
            type="button"
            className="mobile-install-btn-secondary"
            onClick={dismissPrompt}
          >
            Not now
          </button>
          <button
            type="button"
            className="mobile-install-btn-primary"
            disabled={installing}
            onClick={handleInstallClick}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>
              {installing
                ? 'Installing...'
                : deferredPrompt
                ? 'Install App'
                : showInstructions
                ? 'Hide Steps'
                : 'Install App'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
