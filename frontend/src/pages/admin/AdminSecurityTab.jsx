import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { CheckCircleIcon, ShieldIcon } from '../../components/admin/AdminIcons';

export default function AdminSecurityTab({ showToast }) {
  const { updateAuthSession } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [meta, setMeta] = useState({
    username: 'admin',
    email: '',
    source: 'env',
    updatedAt: null,
    updatedBy: null
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [formStatus, setFormStatus] = useState(null); // { type: 'error' | 'success', text: string }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch('/api/admin/credentials');
        const data = await res.json();
        if (active && data.success) {
          setMeta({
            username: data.username || 'admin',
            email: data.email || '',
            source: data.source || 'env',
            updatedAt: data.updatedAt || null,
            updatedBy: data.updatedBy || null
          });
          setNewUsername(data.username || '');
          setRecoveryEmail(data.email || '');
        }
      } catch {
        if (active) showToast('Failed to load security details.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus(null);
    if (!currentPassword.trim()) {
      const msg = 'Please enter your current password to verify changes.';
      setFormStatus({ type: 'error', text: msg });
      showToast(msg, 'error');
      return;
    }
    if (newUsername.trim() && newUsername.trim().length < 3) {
      const msg = 'Admin username must be at least 3 characters.';
      setFormStatus({ type: 'error', text: msg });
      showToast(msg, 'error');
      return;
    }
    if (newPassword.trim()) {
      if (newPassword.trim().length < 8) {
        const msg = 'New password must be at least 8 characters.';
        setFormStatus({ type: 'error', text: msg });
        showToast(msg, 'error');
        return;
      }
      if (newPassword !== confirmPassword) {
        const msg = 'New password and confirmation do not match.';
        setFormStatus({ type: 'error', text: msg });
        showToast(msg, 'error');
        return;
      }
    }

    setSaving(true);
    try {
      const res = await apiFetch('/api/admin/credentials', {
        method: 'PUT',
        skipAuthRedirect: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: currentPassword.trim(),
          newUsername: newUsername.trim(),
          recoveryEmail: recoveryEmail.trim(),
          newPassword: newPassword.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        updateAuthSession({ token: data.token, username: data.username });
        setMeta({
          username: data.username,
          email: data.email || recoveryEmail.trim(),
          source: data.source || 'database',
          updatedAt: data.updatedAt || new Date().toISOString(),
          updatedBy: data.username
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        const okMsg = data.message || 'Admin credentials updated successfully!';
        setFormStatus({ type: 'success', text: okMsg });
        showToast(okMsg, 'success');
      } else {
        const errMsg = data.message || 'Could not update credentials.';
        setFormStatus({ type: 'error', text: errMsg });
        showToast(errMsg, 'error');
      }
    } catch {
      const netMsg = 'Network error updating admin credentials.';
      setFormStatus({ type: 'error', text: netMsg });
      showToast(netMsg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="tab-content active">
      <div className="edit-form-panel" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="stat-icon" style={{ backgroundColor: 'rgba(232, 189, 104, 0.16)', color: '#b45309', width: '40px', height: '40px' }}>
              <ShieldIcon size={20} />
            </span>
            <div>
              <h2 className="section-heading" style={{ marginBottom: '2px', borderBottom: 'none', paddingBottom: 0 }}>
                Administrator Account Status
              </h2>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-light)' }}>
                Credentials and password recovery email are persisted in MongoDB Atlas.
              </p>
            </div>
          </div>
          <span className={`status-pill ${meta.source === 'database' ? 'status-sent' : 'status-pending'}`}>
            {meta.source === 'database' ? 'Database Stored' : 'Environment Default'}
          </span>
        </div>

        <div className="security-meta-grid">
          <div className="security-meta-item">
            <span className="security-meta-label">Active Username</span>
            <strong>{loading ? 'Loading...' : meta.username}</strong>
          </div>
          <div className="security-meta-item">
            <span className="security-meta-label">OTP Recovery Email</span>
            <strong>{loading ? 'Loading...' : (meta.email || 'Not configured')}</strong>
          </div>
          <div className="security-meta-item">
            <span className="security-meta-label">Last Updated</span>
            <strong>{meta.updatedAt ? new Date(meta.updatedAt).toLocaleString() : 'Using default config'}</strong>
          </div>
        </div>
      </div>

      <form className="edit-form-panel" onSubmit={handleSubmit}>
        <h2 className="section-heading">Update Admin Credentials</h2>

        {formStatus && (
          <div
            className={`login-alert ${formStatus.type === 'success' ? 'success' : 'error'} compact-alert`}
            role={formStatus.type === 'error' ? 'alert' : 'status'}
            style={{ display: 'block' }}
          >
            {formStatus.text}
          </div>
        )}

        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="sec-username">Admin Username</label>
            <input
              id="sec-username"
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              required
              minLength={3}
              autoComplete="username"
              placeholder="Enter admin username"
            />
          </div>

          <div className="form-group col-6">
            <label htmlFor="sec-email">Recovery Email (For Forgot Password OTP)</label>
            <input
              id="sec-email"
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              required
              placeholder="azmiintezar0523@gmail.com"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="sec-current-password">Current Password (Required to Verify)</label>
          <div className="password-input-wrapper">
            <input
              id="sec-current-password"
              type={showCurrent ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="Enter current admin password"
            />
            <button
              type="button"
              className="btn-toggle-password"
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
              onClick={() => setShowCurrent((v) => !v)}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="sec-new-password">New Password (Optional — min 8 chars)</label>
            <div className="password-input-wrapper">
              <input
                id="sec-new-password"
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                autoComplete="new-password"
                placeholder="Leave blank to keep current password"
              />
              <button
                type="button"
                className="btn-toggle-password"
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                onClick={() => setShowNew((v) => !v)}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <div className="form-group col-6">
            <label htmlFor="sec-confirm-password">Confirm New Password</label>
            <input
              id="sec-confirm-password"
              type={showNew ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Re-enter new password"
            />
          </div>
        </div>

        <div className="form-submit-row">
          <button type="submit" className="btn btn-primary" disabled={saving || loading}>
            <CheckCircleIcon size={16} />
            <span>{saving ? 'Updating Credentials...' : 'Save Admin Credentials'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
