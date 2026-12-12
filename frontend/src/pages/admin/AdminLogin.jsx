import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useContent } from '../../context/ContentContext';
import { apiFetch } from '../../services/api';
import DeveloperModal, { LinkedInLogoIcon } from '../../components/common/DeveloperModal';

const DEFAULT_CLOUDINARY_LOGO =
  'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/media-1786798848541-655607772.jpg';

function maskEmail(email) {
  const parts = String(email || '').trim().split('@');
  if (parts.length !== 2) return email;
  const [local, domain] = parts;
  const visible = local.slice(0, Math.min(3, local.length));
  return `${visible}${'*'.repeat(Math.max(2, local.length - visible.length))}@${domain}`;
}

export default function AdminLogin() {
  const { login } = useAuth();
  const { content } = useContent();
  const [devModalOpen, setDevModalOpen] = useState(false);

  const [mode, setMode] = useState('login'); // 'login' | 'forgot-request' | 'forgot-verify' | 'forgot-new-password'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Recovery flow state
  const [resetEmail, setResetEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resetToken, setResetToken] = useState('');
  const [verifiedUsername, setVerifiedUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const otpRefs = useRef([]);

  const logoUrl = content.school_info?.logo_url || DEFAULT_CLOUDINARY_LOGO;
  const isRecovery = mode !== 'login';

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (mode === 'forgot-verify') {
      setTimeout(() => otpRefs.current[0]?.focus(), 60);
    }
  }, [mode]);

  const switchMode = (nextMode) => {
    setError('');
    if (nextMode === 'login') {
      setOtpDigits(['', '', '', '', '', '']);
      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
    }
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
      setError('Enter your registered administrator email.');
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
        setOtpDigits(['', '', '', '', '', '']);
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

  const handleOtpDigitChange = (index, rawVal) => {
    const clean = rawVal.replace(/[^0-9]/g, '');
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }
    // Support pasting or autofilling multiple digits into any box
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      setOtpDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < 6; i++) {
          if (i >= index && chars[i - index]) next[i] = chars[i - index];
        }
        return next;
      });
      const nextFocus = Math.min(5, index + chars.length);
      otpRefs.current[nextFocus]?.focus();
      return;
    }
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/[^0-9]/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtpDigits(next);
    otpRefs.current[Math.min(5, pasted.length)]?.focus();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const code = otpDigits.join('');
    if (!/^[0-9]{6}$/.test(code)) {
      setError('Enter the 6-digit verification code.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/forgot-password/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.trim(), otp: code })
      });
      const data = await res.json();
      if (data.success && data.resetToken) {
        setResetToken(data.resetToken);
        setVerifiedUsername(data.username || 'admin');
        setMode('forgot-new-password');
      } else {
        setError(data.message || 'Invalid verification code.');
      }
    } catch {
      setError('Connection error verifying code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (newPassword.trim().length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/forgot-password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resetToken,
          newPassword: newPassword.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        setUsername(data.username || verifiedUsername || username);
        setPassword('');
        setResetToken('');
        setOtpDigits(['', '', '', '', '', '']);
        setNewPassword('');
        setConfirmPassword('');
        setMode('login');
        setSuccessMsg('Password updated. Sign in with your new password.');
      } else {
        setError(data.message || 'Could not update password.');
      }
    } catch {
      setError('Connection error updating password.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepIndex =
    mode === 'forgot-request' ? 1 : mode === 'forgot-verify' ? 2 : mode === 'forgot-new-password' ? 3 : 0;

  return (
    <div className="login-wrapper">
      <div className={`login-card${isRecovery ? ' is-recovery-compact' : ''}`}>
        {!isRecovery ? (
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
        ) : (
          <div className="recovery-header">
            <div className="recovery-brand-row">
              <img
                className="recovery-mini-logo school-logo"
                src={logoUrl}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_CLOUDINARY_LOGO;
                }}
                alt="AMRID PUBLIC SCHOOL"
              />
              <span>AMRID PUBLIC SCHOOL</span>
            </div>
            <div className="recovery-step-bar" aria-label={`Step ${stepIndex} of 3`}>
              <span className={stepIndex >= 1 ? 'is-active' : ''} />
              <span className={stepIndex >= 2 ? 'is-active' : ''} />
              <span className={stepIndex >= 3 ? 'is-active' : ''} />
            </div>
            <h2>
              {mode === 'forgot-request'
                ? 'Reset password'
                : mode === 'forgot-verify'
                ? 'Enter code'
                : 'Create new password'}
            </h2>
            <p className="recovery-subtitle">
              {mode === 'forgot-request' ? (
                'Enter your registered admin email to get a verification code.'
              ) : mode === 'forgot-verify' ? (
                <>
                  We sent a 6-digit code to <strong>{maskEmail(resetEmail)}</strong>.
                </>
              ) : (
                <>
                  Verified for account <strong>{verifiedUsername || 'admin'}</strong>.
                </>
              )}
            </p>
          </div>
        )}

        {error && (
          <div className="login-alert error compact-alert" role="alert" style={{ display: 'block' }}>
            {error}
          </div>
        )}

        {successMsg && (
          <div className="login-alert success compact-alert" role="status" style={{ display: 'block' }}>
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
          <form onSubmit={handleRequestOtp} className="recovery-form">
            <div className="form-group">
              <label htmlFor="reset-email">Email</label>
              <input
                type="email"
                id="reset-email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
                placeholder="name@example.com"
                autoComplete="email"
                autoFocus
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Sending...' : 'Next'}
            </button>

            <div className="recovery-links-row">
              <button type="button" className="btn-forgot-link" onClick={() => switchMode('login')} disabled={submitting}>
                &larr; Back to sign in
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot-verify' && (
          <form onSubmit={handleVerifyOtp} className="recovery-form">
            <div className="otp-boxes-row" onPaste={handleOtpPaste} role="group" aria-label="6-digit verification code">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                  maxLength={6}
                  value={digit}
                  aria-label={`Digit ${idx + 1}`}
                  className={`otp-digit-box${digit ? ' is-filled' : ''}`}
                  onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                />
              ))}
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Verifying...' : 'Verify'}
            </button>

            <div className="recovery-links-row">
              <button
                type="button"
                className="btn-forgot-link"
                disabled={submitting || resendCooldown > 0}
                onClick={() => handleRequestOtp()}
              >
                {resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : 'Resend code'}
              </button>
              <button
                type="button"
                className="btn-forgot-link"
                disabled={submitting}
                onClick={() => switchMode('forgot-request')}
              >
                Change email
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot-new-password' && (
          <form onSubmit={handleResetPassword} className="recovery-form">
            <div className="form-group">
              <label htmlFor="reset-new-password">New password</label>
              <div className="password-input-wrapper">
                <input
                  type={showResetPass ? 'text' : 'password'}
                  id="reset-new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  autoFocus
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
              <label htmlFor="reset-confirm-password">Confirm password</label>
              <input
                type={showResetPass ? 'text' : 'password'}
                id="reset-confirm-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                placeholder="Re-enter password"
                autoComplete="new-password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save password'}
            </button>

            <div className="recovery-links-row">
              <button type="button" className="btn-forgot-link" onClick={() => switchMode('login')} disabled={submitting}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {!isRecovery && (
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
        )}
      </div>

      <DeveloperModal open={devModalOpen} onClose={() => setDevModalOpen(false)} />
    </div>
  );
}
