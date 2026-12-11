import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useContent } from '../../context/ContentContext';
import DeveloperModal, { LinkedInLogoIcon } from '../../components/common/DeveloperModal';

const DEFAULT_CLOUDINARY_LOGO =
  'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/media-1786798848541-655607772.jpg';

export default function AdminLogin() {
  const { login } = useAuth();
  const { content } = useContent();
  const [devModalOpen, setDevModalOpen] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const logoUrl = content.school_info?.logo_url || DEFAULT_CLOUDINARY_LOGO;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login(username.trim(), password, remember);
      if (!res.success) {
        setError(res.message || 'Invalid username or password.');
      }
    } catch {
      setError('Connection error. The server may be waking up or unreachable — please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-logo">
          <img
            className="admin-login-logo school-logo"
            src={logoUrl}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_CLOUDINARY_LOGO;
            }}
            alt="AMRID PUBLIC SCHOOL Official Logo"
          />
          <h2>AMRID PUBLIC SCHOOL</h2>
          <p>Administration Portal</p>
        </div>

        {error && (
          <div className="login-alert error" role="alert" style={{ display: 'block' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-username">Admin Username</label>
            <input
              type="text"
              id="login-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="Enter admin username"
              autoCapitalize="none"
              autoComplete="username"
              spellCheck={false}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPass ? 'text' : 'password'}
                id="login-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter admin password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="btn-toggle-password"
                aria-label={showPass ? 'Hide password' : 'Show password'}
                onClick={() => setShowPass((v) => !v)}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <div className="form-actions-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />{' '}
              Keep me logged in
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Authenticating...' : 'Secure Log In'}
          </button>
        </form>

        <div className="admin-login-dev-footer">
          <button
            type="button"
            className="dev-login-credit"
            onClick={() => setDevModalOpen(true)}
          >
            <span>By <strong>Saleh Hayat &amp; Intezar Azmi</strong></span>
            <span className="dev-credit-sep">&bull;</span>
            <span>Contact Developers</span>
          </button>
          <a
            href="https://www.linkedin.com/in/saleh-hayat-9504ab260/"
            target="_blank"
            rel="noopener noreferrer"
            className="dev-login-linkedin"
            aria-label="Saleh Hayat LinkedIn Profile"
            title="Saleh Hayat on LinkedIn"
          >
            <LinkedInLogoIcon size={15} />
          </a>
          <a
            href="https://www.linkedin.com/in/intezar-azmi-585505431/"
            target="_blank"
            rel="noopener noreferrer"
            className="dev-login-linkedin"
            aria-label="Intezar Azmi LinkedIn Profile"
            title="Intezar Azmi on LinkedIn"
          >
            <LinkedInLogoIcon size={15} />
          </a>
        </div>
      </div>

      <DeveloperModal open={devModalOpen} onClose={() => setDevModalOpen(false)} />
    </div>
  );
}
