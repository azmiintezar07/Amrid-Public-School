import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useContent } from '../../context/ContentContext';
import { apiFetch, broadcastContentSync } from '../../services/api';
import ThemeToggle from '../../components/common/ThemeToggle';
import NativeDialog from '../../components/common/NativeDialog';
import SlidingStage from '../../components/common/SlidingStage';
import DeveloperModal, { LinkedInLogoIcon } from '../../components/common/DeveloperModal';
import AdminLogin from './AdminLogin';
import MediaPickerDialog from './MediaPickerDialog';
import AdminDashboardTab from './AdminDashboardTab';
import AdminHomepageTab from './AdminHomepageTab';
import AdminSchoolInfoTab from './AdminSchoolInfoTab';
import AdminFacultyTab from './AdminFacultyTab';
import AdminGalleryTab from './AdminGalleryTab';
import AdminNoticesTab from './AdminNoticesTab';
import AdminEventsTab from './AdminEventsTab';
import AdminHostelTab from './AdminHostelTab';
import AdminEnquiriesTab from './AdminEnquiriesTab';
import AdminMessagesTab from './AdminMessagesTab';
import AdminMediaTab from './AdminMediaTab';
import AdminSocialTab from './AdminSocialTab';
import AdminSecurityTab from './AdminSecurityTab';
import {
  BedIcon,
  BuildingIcon,
  CalendarIcon,
  ClipboardListIcon,
  CodeIcon,
  DashboardIcon,
  ExternalLinkIcon,
  FolderCloudIcon,
  HomeIcon,
  ImageIcon,
  InboxIcon,
  LogoutIcon,
  MegaphoneIcon,
  RefreshIcon,
  ShareLinkIcon,
  ShieldIcon,
  UsersIcon
} from '../../components/admin/AdminIcons';

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', Icon: DashboardIcon, title: 'Dashboard Overview', previewRoute: '/' },
  { id: 'homepage', label: 'Homepage & Carousel', Icon: HomeIcon, title: 'Homepage & Hero Carousel', previewRoute: '/' },
  { id: 'school-info', label: 'School & Leadership', Icon: BuildingIcon, title: 'School & Leadership Info', previewRoute: '/about' },
  { id: 'faculty', label: 'Faculty & Staff', Icon: UsersIcon, title: 'Faculty & Staff Management', previewRoute: '/faculty' },
  { id: 'gallery', label: 'Gallery Manager', Icon: ImageIcon, title: 'Gallery Management', previewRoute: '/gallery' },
  { id: 'notices', label: 'Notices & Circulars', Icon: MegaphoneIcon, title: 'Notices & Circulars', previewRoute: '/' },
  { id: 'events', label: 'School Events', Icon: CalendarIcon, title: 'Events Management', previewRoute: '/' },
  { id: 'hostel-facilities', label: 'Hostel & Facilities', Icon: BedIcon, title: 'Hostel & Facilities', previewRoute: '/facilities' },
  { id: 'enquiries', label: 'Admission Enquiries', Icon: ClipboardListIcon, title: 'Admission Enquiries', previewRoute: '/apply' },
  { id: 'messages', label: 'Contact Messages', Icon: InboxIcon, title: 'Contact Messages', previewRoute: '/contact' },
  { id: 'media-library', label: 'Media Library', Icon: FolderCloudIcon, title: 'Cloudinary Media Library', previewRoute: '/gallery' },
  { id: 'social-settings', label: 'Social & Contact', Icon: ShareLinkIcon, title: 'Social & Contact Settings', previewRoute: '/contact' },
  { id: 'security', label: 'Admin Security', Icon: ShieldIcon, title: 'Admin Credentials & Security', previewRoute: '/admin' }
];

export default function AdminPage() {
  const { authenticated, username, checking, logout } = useAuth();
  const { content, setContent, refreshContent } = useContent();
  const contentRef = useRef(content);
  contentRef.current = content;

  const [activeTab, setActiveTab] = useState('dashboard');
  const prevTabIdxRef = useRef(0);
  const currentTabIdx = NAV_TABS.findIndex((t) => t.id === activeTab);
  const tabDirection = currentTabIdx >= prevTabIdxRef.current ? 'forward' : 'backward';

  const selectTab = useCallback(
    (tabId) => {
      prevTabIdxRef.current = NAV_TABS.findIndex((t) => t.id === activeTab);
      setActiveTab(tabId);
      setSidebarOpen(false);
    },
    [activeTab]
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [submissionData, setSubmissionData] = useState({ enquiries: [], messages: [] });
  const [notificationHistoryData, setNotificationHistoryData] = useState({ summary: null, history: [] });
  const [mediaLibrary, setMediaLibrary] = useState([]);
  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef(new Map());
  const [confirmState, setConfirmState] = useState(null);
  const [mediaPickerCallback, setMediaPickerCallback] = useState(null);
  const [syncingAll, setSyncingAll] = useState(false);
  const [devModalOpen, setDevModalOpen] = useState(false);
  const pendingSavesRef = useRef(0);
  const saveSeqRef = useRef(0);
  const pollInFlightRef = useRef(false);
  const knownEnquiryIdsRef = useRef(null);
  const knownMessageIdsRef = useRef(null);

  useEffect(() => {
    document.title = 'Admin Dashboard | AMRID PUBLIC SCHOOL';
    const robotsMeta = document.head.querySelector('meta[name="robots"]');
    const prevRobots = robotsMeta ? robotsMeta.getAttribute('content') : null;
    if (robotsMeta) {
      robotsMeta.setAttribute('content', 'noindex, nofollow');
    }
    return () => {
      if (robotsMeta && prevRobots) {
        robotsMeta.setAttribute('content', prevRobots);
      }
      toastTimersRef.current.forEach((timerId) => clearTimeout(timerId));
      toastTimersRef.current.clear();
    };
  }, []);

  const dismissToast = useCallback((id) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId) {
      clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    const timerId = setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
    toastTimersRef.current.set(id, timerId);
  }, []);

  const confirmAction = useCallback((message, onConfirm) => {
    setConfirmState({ message, onConfirm });
  }, []);

  const refreshSubmissions = useCallback(async ({ announceNew = false } = {}) => {
    const res = await apiFetch('/api/submissions');
    if (!res.ok) return;
    const data = await res.json();
    const enquiries = data.enquiries || [];
    const messages = data.messages || [];

    if (announceNew && knownEnquiryIdsRef.current && knownMessageIdsRef.current) {
      const freshEnq = enquiries.filter((e) => !knownEnquiryIdsRef.current.has(e.id));
      const freshMsg = messages.filter((m) => !knownMessageIdsRef.current.has(m.id));
      if (freshEnq.length > 0) {
        showToast(
          freshEnq.length === 1
            ? `New admission enquiry received: ${freshEnq[0].student_name}`
            : `${freshEnq.length} new admission enquiries received`,
          'info'
        );
      }
      if (freshMsg.length > 0) {
        showToast(
          freshMsg.length === 1
            ? `New contact message from ${freshMsg[0].name}`
            : `${freshMsg.length} new contact messages received`,
          'info'
        );
      }
    }

    knownEnquiryIdsRef.current = new Set(enquiries.map((e) => e.id));
    knownMessageIdsRef.current = new Set(messages.map((m) => m.id));
    setSubmissionData({ enquiries, messages });
  }, [showToast]);

  const refreshNotifications = useCallback(async () => {
    const res = await apiFetch('/api/notifications/history');
    if (!res.ok) return;
    const data = await res.json();
    if (data?.success) setNotificationHistoryData(data);
  }, []);

  const refreshMedia = useCallback(async () => {
    const res = await apiFetch('/api/media');
    if (!res.ok) return;
    const data = await res.json();
    setMediaLibrary(Array.isArray(data) ? data : []);
  }, []);

  const syncLiveAdminData = useCallback(
    async (tabId, { includeContent = false, includeMedia = false, announceNew = true } = {}) => {
      if (!authenticated || pollInFlightRef.current) return;
      pollInFlightRef.current = true;
      try {
        const tasks = [refreshSubmissions({ announceNew }), refreshNotifications()];
        if (includeMedia || tabId === 'media-library') {
          tasks.push(refreshMedia());
        }
        if (includeContent && pendingSavesRef.current === 0) {
          tasks.push(refreshContent({ force: true }));
        }
        await Promise.allSettled(tasks);
      } finally {
        pollInFlightRef.current = false;
      }
    },
    [authenticated, refreshContent, refreshSubmissions, refreshNotifications, refreshMedia]
  );

  useEffect(() => {
    if (!authenticated) {
      knownEnquiryIdsRef.current = null;
      knownMessageIdsRef.current = null;
      return;
    }
    Promise.all([
      refreshContent({ force: true }),
      refreshSubmissions({ announceNew: false }),
      refreshNotifications(),
      refreshMedia()
    ]).catch(() => showToast('Failed to load some dashboard data.', 'error'));
  }, [authenticated, refreshContent, refreshSubmissions, refreshNotifications, refreshMedia, showToast]);

  // Auto-sync live submissions, email logs, and CMS content across all Admin tabs (5s polling + cross-tab events)
  useEffect(() => {
    if (!authenticated) return;
    syncLiveAdminData(activeTab, {
      includeContent: activeTab !== 'enquiries' && activeTab !== 'messages',
      includeMedia: activeTab === 'media-library' || activeTab === 'gallery' || activeTab === 'homepage' || activeTab === 'school-info',
      announceNew: true
    });

    let subChannel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        subChannel = new BroadcastChannel('aps_submissions_sync');
        subChannel.onmessage = () => {
          syncLiveAdminData(activeTab, { announceNew: true });
        };
      }
    } catch {}

    const onStorage = (e) => {
      if (e.key === 'aps_submissions_updated_at') {
        syncLiveAdminData(activeTab, { announceNew: true });
      }
    };

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        syncLiveAdminData(activeTab, { includeContent: true, announceNew: true });
      }
    };

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncLiveAdminData(activeTab, {
          includeContent: pendingSavesRef.current === 0,
          announceNew: true
        });
      }
    }, 5000);

    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      clearInterval(intervalId);
      if (subChannel) subChannel.close();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [authenticated, activeTab, syncLiveAdminData]);

  const handleSyncAll = async () => {
    setSyncingAll(true);
    try {
      await Promise.all([refreshContent({ force: true }), refreshSubmissions(), refreshNotifications(), refreshMedia()]);
      showToast('Dashboard synchronized with database & Cloudinary.', 'success');
    } catch {
      showToast('Failed to synchronize some data.', 'error');
    } finally {
      setSyncingAll(false);
    }
  };

  const handleSaveContent = useCallback(
    async (updatedContent, successMsg = 'Changes saved!') => {
      const previousContent = contentRef.current;
      const deltaPayload = {};
      if (previousContent && typeof previousContent === 'object') {
        for (const key of Object.keys(updatedContent || {})) {
          if (updatedContent[key] !== previousContent[key]) {
            deltaPayload[key] = updatedContent[key];
          }
        }
      }
      const bodyPayload = Object.keys(deltaPayload).length > 0 ? deltaPayload : updatedContent;

      pendingSavesRef.current += 1;
      const seq = ++saveSeqRef.current;

      // Optimistic UI update: switches status/pills/order immediately with zero perceived lag
      contentRef.current = updatedContent;
      setContent(updatedContent);

      try {
        const res = await apiFetch('/api/save-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload)
        });
        const data = await res.json();
        if (data.success) {
          if (data.content && seq === saveSeqRef.current) {
            const synced = { ...updatedContent, ...data.content };
            contentRef.current = synced;
            setContent(synced);
          }
          broadcastContentSync();
          showToast(successMsg, 'success');
        } else {
          contentRef.current = previousContent;
          setContent(previousContent);
          showToast(data.message || 'Save failed. Changes reverted.', 'error');
        }
      } catch {
        contentRef.current = previousContent;
        setContent(previousContent);
        showToast('Network error saving changes. Changes reverted.', 'error');
      } finally {
        pendingSavesRef.current = Math.max(0, pendingSavesRef.current - 1);
      }
    },
    [setContent, showToast]
  );

  const openMediaPicker = useCallback((callback) => {
    setMediaPickerCallback(() => callback);
  }, []);

  if (checking) {
    return (
      <div className="admin-scope" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', padding: '24px' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-medium)' }}>
          <p style={{ fontWeight: 600, fontSize: '1rem', margin: 0 }}>Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="admin-scope">
        <AdminLogin />
      </div>
    );
  }

  const newEnqCount = (submissionData.enquiries || []).filter((e) => e.status === 'new').length;
  const newMsgCount = (submissionData.messages || []).filter((m) => !m.is_read).length;
  const currentTabMeta = NAV_TABS.find((t) => t.id === activeTab) || NAV_TABS[0];
  const logoUrl =
    content.school_info?.logo_url ||
    'https://res.cloudinary.com/amadnbsn/image/upload/v1796394807/AMRID_PUBLIC_SCHOOL/media-1786798848541-655607772.jpg';

  return (
    <div className="admin-scope">
      <div className="admin-container" style={{ display: 'flex' }}>
        {sidebarOpen && (
          <div
            className="sidebar-backdrop"
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`}>
          <div className="sidebar-header">
            <div className="logo-area">
              <span className="logo-emblem-shell admin-logo-shell">
                <img className="admin-sidebar-logo school-logo custom-logo-img" src={logoUrl} alt="School Logo" />
              </span>
              <div className="logo-details">
                <span className="logo-title">AMRID PUBLIC SCHOOL</span>
                <span className="logo-subtitle">Admin Panel</span>
              </div>
            </div>
            <button type="button" className="sidebar-close-btn" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <nav className="sidebar-nav" aria-label="Admin Navigation">
            <ul>
              {NAV_TABS.map((tab) => {
                const TabIcon = tab.Icon;
                return (
                  <li key={tab.id}>
                    <button
                      type="button"
                      className={`nav-item nav-item-btn${activeTab === tab.id ? ' active' : ''}`}
                      onClick={() => selectTab(tab.id)}
                    >
                      <span className="icon"><TabIcon size={17} /></span>
                      <span>{tab.label}</span>
                      {tab.id === 'enquiries' && newEnqCount > 0 && <span className="badge badge-accent">{newEnqCount}</span>}
                      {tab.id === 'messages' && newMsgCount > 0 && <span className="badge badge-accent">{newMsgCount}</span>}
                    </button>
                  </li>
                );
              })}
              <li className="sidebar-nav-divider" aria-hidden="true" />
              <li>
                <button
                  type="button"
                  className="nav-item nav-item-btn nav-item-dev"
                  onClick={() => {
                    setSidebarOpen(false);
                    setDevModalOpen(true);
                  }}
                >
                  <span className="icon"><CodeIcon size={17} /></span>
                  <span>Contact Developers</span>
                  <span className="nav-dev-linkedin" aria-hidden="true">
                    <LinkedInLogoIcon size={14} />
                  </span>
                </button>
              </li>
            </ul>
          </nav>

          <div className="sidebar-footer">
            <div className="logged-user">
              <div className="user-avatar">{String(username || 'AD').slice(0, 2).toUpperCase()}</div>
              <div className="user-details">
                <span className="username">{username}</span>
                <span className="role">School Administrator</span>
              </div>
            </div>
            <button type="button" className="btn-logout admin-btn-icon" onClick={logout}>
              <LogoutIcon size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <header className="admin-header">
            <div className="header-left">
              <button
                type="button"
                className="hamburger-toggle"
                aria-label="Toggle Sidebar Menu"
                onClick={() => setSidebarOpen((v) => !v)}
              >
                <span /><span /><span />
              </button>
              <h1 id="page-title">{currentTabMeta.title}</h1>
            </div>

            <div className="header-right">
              <button
                type="button"
                className={`admin-special-btn btn-header-sync${syncingAll ? ' is-syncing' : ''}`}
                onClick={handleSyncAll}
                disabled={syncingAll}
                aria-label={syncingAll ? 'Syncing data...' : 'Sync Data'}
                title={syncingAll ? 'Syncing data...' : 'Sync Data — Refresh content, enquiries & media'}
              >
                <RefreshIcon size={17} className={syncingAll ? 'spin-icon' : ''} />
              </button>
              <ThemeToggle className="admin-special-btn admin-theme-toggle" showLabel={false} variant="pill" />
              <Link
                to={currentTabMeta.previewRoute || '/'}
                target="_blank"
                className="admin-special-btn btn-header-preview link-external-site"
                aria-label={currentTabMeta.previewRoute && currentTabMeta.previewRoute !== '/' ? `View ${currentTabMeta.previewRoute}` : 'Visit Website'}
                title={`Open ${currentTabMeta.previewRoute || '/'} in new tab`}
              >
                <ExternalLinkIcon size={17} />
              </Link>
              <button
                type="button"
                className="admin-special-btn btn-header-signout"
                onClick={logout}
                aria-label="Sign Out"
                title="Sign Out"
              >
                <LogoutIcon size={17} />
              </button>
            </div>
          </header>

          <div className="content-wrapper">
            <SlidingStage activeKey={activeTab} direction={tabDirection}>
            {activeTab === 'dashboard' && (
              <AdminDashboardTab
                contentData={content}
                submissionData={submissionData}
                notificationHistoryData={notificationHistoryData}
                onSwitchTab={selectTab}
                onRefreshNotifications={refreshNotifications}
                onRefreshSubmissions={refreshSubmissions}
                showToast={showToast}
              />
            )}
            {activeTab === 'homepage' && (
              <AdminHomepageTab
                contentData={content}
                onSaveContent={handleSaveContent}
                onOpenMediaPicker={openMediaPicker}
                onRefreshMedia={refreshMedia}
                showToast={showToast}
              />
            )}
            {activeTab === 'school-info' && (
              <AdminSchoolInfoTab
                contentData={content}
                onSaveContent={handleSaveContent}
                onOpenMediaPicker={openMediaPicker}
                onRefreshMedia={refreshMedia}
                showToast={showToast}
              />
            )}
            {activeTab === 'faculty' && (
              <AdminFacultyTab
                contentData={content}
                onSaveContent={handleSaveContent}
                onOpenMediaPicker={openMediaPicker}
                onRefreshMedia={refreshMedia}
                showToast={showToast}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'gallery' && (
              <AdminGalleryTab
                contentData={content}
                onSaveContent={handleSaveContent}
                onOpenMediaPicker={openMediaPicker}
                onRefreshMedia={refreshMedia}
                showToast={showToast}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'notices' && (
              <AdminNoticesTab contentData={content} onSaveContent={handleSaveContent} confirmAction={confirmAction} />
            )}
            {activeTab === 'events' && (
              <AdminEventsTab
                contentData={content}
                onSaveContent={handleSaveContent}
                onOpenMediaPicker={openMediaPicker}
                onRefreshMedia={refreshMedia}
                showToast={showToast}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'hostel-facilities' && (
              <AdminHostelTab
                contentData={content}
                onSaveContent={handleSaveContent}
                onOpenMediaPicker={openMediaPicker}
                onRefreshMedia={refreshMedia}
                showToast={showToast}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'enquiries' && (
              <AdminEnquiriesTab
                submissionData={submissionData}
                onRefreshSubmissions={refreshSubmissions}
                onRefreshNotifications={refreshNotifications}
                showToast={showToast}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'messages' && (
              <AdminMessagesTab
                submissionData={submissionData}
                onRefreshSubmissions={refreshSubmissions}
                showToast={showToast}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'media-library' && (
              <AdminMediaTab
                mediaLibrary={mediaLibrary}
                onRefreshMedia={refreshMedia}
                showToast={showToast}
                confirmAction={confirmAction}
              />
            )}
            {activeTab === 'social-settings' && (
              <AdminSocialTab contentData={content} onSaveContent={handleSaveContent} />
            )}
            {activeTab === 'security' && (
              <AdminSecurityTab showToast={showToast} />
            )}
            </SlidingStage>
          </div>
        </main>
      </div>

      <MediaPickerDialog
        open={Boolean(mediaPickerCallback)}
        mediaLibrary={mediaLibrary}
        onSelect={(url) => {
          mediaPickerCallback?.(url);
          setMediaPickerCallback(null);
        }}
        onUploaded={refreshMedia}
        onClose={() => setMediaPickerCallback(null)}
        showToast={showToast}
      />

      <NativeDialog
        open={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        className="native-dialog admin-dialog"
        ariaLabelledBy="confirm-action-title"
      >
        {confirmState && (
          <>
            <div className="modal-header">
              <h3 id="confirm-action-title">Confirm Action</h3>
              <button type="button" className="modal-close" onClick={() => setConfirmState(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p style={{ padding: '10px 0 20px', fontSize: '15px', lineHeight: 1.5 }}>{confirmState.message}</p>
              <div className="form-submit-row" style={{ justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn btn-secondary" autofocus onClick={() => setConfirmState(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={async () => {
                    const fn = confirmState.onConfirm;
                    setConfirmState(null);
                    await fn?.();
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </>
        )}
      </NativeDialog>

      <DeveloperModal open={devModalOpen} onClose={() => setDevModalOpen(false)} />

      <div id="toast-container" role="region" aria-label="Notifications">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type} show`} role="status" aria-live="polite">
            <span className="toast-icon" aria-hidden="true">{t.type === 'error' ? '!' : t.type === 'info' ? 'i' : '✓'}</span>
            <span className="toast-message">{t.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismissToast(t.id)}
              aria-label="Close message"
              title="Close message"
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
