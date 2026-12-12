import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useContent } from '../../context/ContentContext';
import { apiFetch } from '../../services/api';
import DeveloperModal, { LinkedInLogoIcon } from '../../components/common/DeveloperModal';

const DEFAULT_CLOUDINARY_LOGO =
  'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/media-1786798848541-655607772.jpg';

export default function AdminLogin() {
  const { login } = useAuth();
  const { content } = useContent();
  const [devModalOpen, setDevModalOpen] = useState(false);

  const [mode, setMode] = useState('login'); // 'login' | 'forgot-request' | 'forgot-verify'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Forgot-password state
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const logoUrl = content.school_info?.logo_url || DEFAULT_CLOUDINARY_LOGO;

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const switchMode = (nextMode) => {
    setError('');
    if (nextMode !== 'login') setSuccessMsg('');
    setMode(nextMode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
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

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setSuccessMsg('');
    const emailClean = resetEmail.trim();
    if (!emailClean) {
      setError('Please enter your registered administrator email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/forgot-password/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailClean })
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(data.message || 'Verification code sent to your email.');
        setResendCooldown(45);
        setMode('forgot-verify');
      } else {
        setError(data.message || 'Could not send verification code.');
      }
    } catch {
      setError('Connection error while sending verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!/^[0-9]{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit verification code from your email.');
      return;
    }
    if (newPassword.trim().length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/forgot-password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail.trim(),
          otp: otp.trim(),
          newUsername: newUsername.trim(),
          newPassword: newPassword.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        setUsername(data.username || username);
        setPassword('');
        setOtp('');
        setNewUsername('');
        setNewPassword('');
        setConfirmPassword('');
        setMode('login');
        setSuccessMsg('Credentials updated successfully! Sign in with your new password.');
      } else {
        setError(data.message || 'Verification failed. Please check your code.');
      }
    } catch {
      setError('Connection error while verifying reset code.');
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
          <p>
            {mode === 'login'
              ? 'Administration Portal'
              : mode === 'forgot-request'
              ? 'Admin Account Recovery'
              : 'Verify Code & Update Password'}
          </p>
        </div>

        {error && (
          <div className="login-alert error" role="alert" style={{ display: 'block' }}>
            {error}
          </div>
        )}

        {successMsg && (
          <div className="login-alert success" role="status" style={{ display: 'block' }}>
            {successMsg}
          </div>
        )}

        {mode === 'login' && (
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
              <button
                type="button"
                className="btn-forgot-link"
                onClick={() => switchMode('forgot-request')}
              >
                Forgot Password?
              </button>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Authenticating...' : 'Secure Log In'}
            </button>
          </form>
        )}

        {mode === 'forgot-request' && (
          <form onSubmit={handleRequestOtp}>
            <div className="form-group">
              <label htmlFor="reset-email">Registered Admin Email</label>
              <input
                type="email"
                id="reset-email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
                placeholder="Enter authorized admin email"
                autoComplete="email"
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                {submitting ? 'Sending Code...' : 'Send 6-Digit Verification Code'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => switchMode('login')}
                disabled={submitting}
              >
                Back to Login
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot-verify' && (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label htmlFor="reset-otp">6-Digit Email Code</label>
              <input
                type="text"
                id="reset-otp"
                className="forgot-otp-input"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                required
                placeholder="000000"
              />
            </div>

            <div className="form-group">
              <label htmlFor="reset-username">New Username (Optional)</label>
              <input
                type="text"
                id="reset-username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Leave blank to keep existing username"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reset-new-password">New Password (Min 8 Chars)</label>
              <div className="password-input-wrapper">
                <input
                  type={showResetPass ? 'text' : 'password'}
                  id="reset-new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="Enter new strong password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="btn-toggle-password"
                  aria-label={showResetPass ? 'Hide password' : 'Show password'}
                  onClick={() => setShowResetPass((v) => !v)}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reset-confirm-password">Confirm New Password</label>
              <input
                type={showResetPass ? 'text' : 'password'}
                id="reset-confirm-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                placeholder="Re-enter new password"
                autoComplete="new-password"
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                {submitting ? 'Updating Credentials...' : 'Verify Code & Update Credentials'}
              </button>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  disabled={submitting || resendCooldown > 0}
                  onClick={() => handleRequestOtp()}
                >
                  {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : 'Resend Code'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  disabled={submitting}
                  onClick={() => switchMode('login')}
                >
                  Back to Login
                </button>
              </div>
            </div>
          </form>
        )}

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
