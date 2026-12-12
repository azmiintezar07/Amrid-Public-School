import React, { useMemo, useState } from 'react';
import { apiFetch } from '../../services/api';
import {
  ArchiveIcon,
  AwardIcon,
  BedIcon,
  BellIcon,
  BuildingIcon,
  CalendarIcon,
  ClipboardListIcon,
  ClockAlertIcon,
  FolderCloudIcon,
  HomeIcon,
  ImageIcon,
  InboxIcon,
  MegaphoneIcon,
  RefreshIcon,
  ShareLinkIcon,
  UsersIcon
} from '../../components/admin/AdminIcons';

export default function AdminDashboardTab({
  contentData,
  submissionData,
  notificationHistoryData,
  onSwitchTab,
  onRefreshNotifications,
  onRefreshSubmissions,
  showToast
}) {
  const [notifStatusFilter, setNotifStatusFilter] = useState('all');
  const [retryingId, setRetryingId] = useState(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const enquiries = submissionData?.enquiries || [];
  const messages = submissionData?.messages || [];
  const events = contentData?.events || [];
  const notices = contentData?.notices || [];

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return {
      totalEnquiries: enquiries.length,
      newEnquiries: enquiries.filter((e) => e.status === 'new').length,
      followUp: enquiries.filter((e) => e.status === 'follow-up' || e.status === 'contacted').length,
      converted: enquiries.filter((e) => e.status === 'converted' || e.status === 'completed').length,
      closed: enquiries.filter((e) => e.status === 'closed').length,
      totalMessages: messages.length,
      unreadMessages: messages.filter((m) => !m.is_read).length,
      totalEvents: events.length,
      upcomingEvents: events.filter((ev) => ev.date && ev.date >= today).length,
      publishedNotices: notices.filter((n) => n.is_published !== false && !n.is_archived).length
    };
  }, [enquiries, messages, events, notices]);

  const filteredNotifs = useMemo(() => {
    const list = notificationHistoryData?.history || [];
    if (notifStatusFilter === 'all') return list;
    return list.filter((item) => (item.status || 'failed') === notifStatusFilter);
  }, [notificationHistoryData, notifStatusFilter]);

  const summary = notificationHistoryData?.summary;

  const handleRetryEmail = async (item) => {
    const isContact = item?.recordType === 'contact';
    const targetId = isContact ? item.contactId : (item?.enquiryId || item);
    if (!targetId) return;
    setRetryingId(targetId);
    try {
      const endpoint = isContact
        ? `/api/contacts/${encodeURIComponent(targetId)}/retry-notification`
        : `/api/enquiries/${encodeURIComponent(targetId)}/retry-notification`;
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: 'email' })
      });
      const data = await res.json();
      if (data.success) {
        const st = data.report?.email?.status;
        showToast(
          st === 'sent' ? 'Email notification sent!' : `Email retry failed: ${data.report?.email?.error || st}`,
          st === 'sent' ? 'success' : 'error'
        );
        await Promise.all([onRefreshNotifications(), onRefreshSubmissions()]);
      } else {
        showToast(data.message || 'Retry failed.', 'error');
      }
    } catch {
      showToast('Network error retrying email.', 'error');
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <section className="tab-content active">
      {!bannerDismissed && (stats.newEnquiries > 0 || stats.unreadMessages > 0) && (
        <div className="admin-alert-banner" style={{ display: 'flex' }}>
          <span className="alert-icon"><BellIcon size={18} /></span>
          <span className="alert-message">
            Attention: You have {stats.newEnquiries} new admission enquir{stats.newEnquiries === 1 ? 'y' : 'ies'} and {stats.unreadMessages} unread contact message{stats.unreadMessages === 1 ? '' : 's'}.
          </span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => onSwitchTab('enquiries')}>
              Review Enquiries
            </button>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => onSwitchTab('messages')}>
              Read Messages
            </button>
            <button
              type="button"
              className="alert-dismiss-btn"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss alert"
              title="Dismiss alert"
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div className="stats-grid">
        <button type="button" className="stat-card stat-card-btn" onClick={() => onSwitchTab('enquiries')}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(37, 99, 235, 0.12)', color: '#2563eb' }}><ClipboardListIcon size={20} /></div>
          <div className="stat-info"><h3>Total Enquiries</h3><p className="stat-number">{stats.totalEnquiries}</p><span className="stat-desc">All time received</span></div>
        </button>
        <button type="button" className="stat-card stat-card-btn" onClick={() => onSwitchTab('enquiries')}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(217, 119, 6, 0.14)', color: '#d97706' }}><BellIcon size={20} /></div>
          <div className="stat-info"><h3>New Enquiries</h3><p className="stat-number">{stats.newEnquiries}</p><span className="stat-desc">Needs attention</span></div>
        </button>
        <button type="button" className="stat-card stat-card-btn" onClick={() => onSwitchTab('enquiries')}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(147, 51, 234, 0.12)', color: '#9333ea' }}><ClockAlertIcon size={20} /></div>
          <div className="stat-info"><h3>In Follow-up</h3><p className="stat-number">{stats.followUp}</p><span className="stat-desc">Active pipelines</span></div>
        </button>
        <button type="button" className="stat-card stat-card-btn" onClick={() => onSwitchTab('enquiries')}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(5, 150, 105, 0.14)', color: '#059669' }}><AwardIcon size={20} /></div>
          <div className="stat-info"><h3>Converted</h3><p className="stat-number">{stats.converted}</p><span className="stat-desc">Admitted students</span></div>
        </button>
        <button type="button" className="stat-card stat-card-btn" onClick={() => onSwitchTab('enquiries')}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(100, 116, 139, 0.14)', color: '#64748b' }}><ArchiveIcon size={20} /></div>
          <div className="stat-info"><h3>Closed Enquiries</h3><p className="stat-number">{stats.closed}</p><span className="stat-desc">Archived / resolved</span></div>
        </button>
        <button type="button" className="stat-card stat-card-btn" onClick={() => onSwitchTab('messages')}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(220, 38, 38, 0.12)', color: '#dc2626' }}><InboxIcon size={20} /></div>
          <div className="stat-info"><h3>Contact Messages</h3><p className="stat-number">{stats.totalMessages}</p><span className="stat-desc">{stats.unreadMessages} unread</span></div>
        </button>
        <button type="button" className="stat-card stat-card-btn" onClick={() => onSwitchTab('events')}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(22, 163, 74, 0.13)', color: '#16a34a' }}><CalendarIcon size={20} /></div>
          <div className="stat-info"><h3>School Events</h3><p className="stat-number">{stats.totalEvents}</p><span className="stat-desc">{stats.upcomingEvents} upcoming</span></div>
        </button>
        <button type="button" className="stat-card stat-card-btn" onClick={() => onSwitchTab('notices')}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(232, 189, 104, 0.18)', color: '#b45309' }}><MegaphoneIcon size={20} /></div>
          <div className="stat-info"><h3>Published Notices</h3><p className="stat-number">{stats.publishedNotices}</p><span className="stat-desc">Active bulletins</span></div>
        </button>
      </div>

      <div className="dashboard-details-row">
        <div className="details-card quick-actions-card">
          <h2 className="card-title">Frontend &amp; Operations Quick Controls</h2>
          <div className="quick-actions-grid">
            <button type="button" className="action-btn" onClick={() => onSwitchTab('homepage')}><span className="action-icon"><HomeIcon size={16} /></span><span>Homepage &amp; Hero</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('school-info')}><span className="action-icon"><BuildingIcon size={16} /></span><span>School &amp; Leaders</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('faculty')}><span className="action-icon"><UsersIcon size={16} /></span><span>Faculty &amp; Staff</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('gallery')}><span className="action-icon"><ImageIcon size={16} /></span><span>Gallery Manager</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('notices')}><span className="action-icon"><MegaphoneIcon size={16} /></span><span>Notices &amp; Circulars</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('events')}><span className="action-icon"><CalendarIcon size={16} /></span><span>School Events</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('hostel-facilities')}><span className="action-icon"><BedIcon size={16} /></span><span>Hostel &amp; Facilities</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('media-library')}><span className="action-icon"><FolderCloudIcon size={16} /></span><span>Cloudinary Media</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('enquiries')}><span className="action-icon"><ClipboardListIcon size={16} /></span><span>Review Enquiries</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('messages')}><span className="action-icon"><InboxIcon size={16} /></span><span>Read Messages</span></button>
            <button type="button" className="action-btn" onClick={() => onSwitchTab('social-settings')}><span className="action-icon"><ShareLinkIcon size={16} /></span><span>Social &amp; Contact</span></button>
          </div>
        </div>

        <div className="details-card recent-updates-card">
          <h2 className="card-title">Latest Admission Enquiries</h2>
          <div className="submissions-list">
            {enquiries.length === 0 ? (
              <p className="empty-list-text">No admission enquiries yet.</p>
            ) : (
              enquiries.slice(0, 5).map((enq) => (
                <div key={enq.id} className={`submission-preview-item log-status-${enq.status || 'new'}`} onClick={() => onSwitchTab('enquiries')} style={{ cursor: 'pointer' }}>
                  <div>
                    <strong>{enq.student_name}</strong> ({enq.class_apply})
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Parent: {enq.parent_name} &bull; {enq.phone}</div>
                  </div>
                  <span className={`status-pill status-${enq.status}`}>{enq.status}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="details-card recent-updates-card">
          <h2 className="card-title">Recent Contact Messages</h2>
          <div className="submissions-list">
            {messages.length === 0 ? (
              <p className="empty-list-text">No contact messages yet.</p>
            ) : (
              messages.slice(0, 5).map((msg) => (
                <div key={msg.id} className={`submission-preview-item ${msg.is_read ? 'log-status-read' : 'log-status-new'}`} onClick={() => onSwitchTab('messages')} style={{ cursor: 'pointer' }}>
                  <div>
                    <strong>{msg.name}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{msg.subject}</div>
                  </div>
                  <span className={`status-pill ${msg.is_read ? 'status-read' : 'status-new'}`}>
                    {msg.is_read ? msg.status || 'read' : 'new'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="details-card notification-history-card" style={{ gridColumn: '1 / -1' }}>
          <div className="notif-card-header">
            <h2 className="card-title" style={{ marginBottom: 0, borderBottom: 'none', paddingBottom: 0 }}>
              Email Delivery Status &amp; History
            </h2>
            <div className="notif-toolbar">
              <select
                className="filter-select"
                value={notifStatusFilter}
                onChange={(e) => setNotifStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="sent">Sent</option>
                <option value="failed">Failed</option>
                <option value="pending">Pending</option>
              </select>
              <button type="button" className="btn btn-secondary" onClick={onRefreshNotifications}>
                <RefreshIcon size={15} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {summary && (
            <div className="notif-summary-bar" style={{ margin: '12px 0', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <span className="status-pill status-sent">Email Sent: {summary.email?.sent || 0}</span>
              <span className="status-pill status-pending">Pending: {summary.email?.pending || 0}</span>
              <span className="status-pill status-failed">Failed: {summary.email?.failed || 0}</span>
            </div>
          )}

          <div className="notif-history-list">
            {filteredNotifs.length === 0 ? (
              <p className="empty-list-text">No email notification records match this filter.</p>
            ) : (
              filteredNotifs.slice(0, 20).map((item) => {
                const logStatus = item.status === 'sent' ? 'sent' : item.status === 'pending' ? 'pending' : 'failed';
                const targetId = item.recordType === 'contact' ? item.contactId : item.enquiryId;
                return (
                <div key={item.id} className={`submission-preview-item log-status-${logStatus}`} style={{ alignItems: 'center' }}>
                  <div>
                    <strong>{item.studentName}</strong> ({item.classApply}) &rarr; {item.recipient || 'No recipient'}
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                      {new Date(item.timestamp).toLocaleString()} &bull; {item.recordType === 'contact' ? 'Contact' : 'Enquiry'} &bull; Trigger: {item.trigger || 'auto'}
                      {item.error ? ` • Error: ${item.error}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className={`status-pill status-${logStatus}`}>
                      {item.status}
                    </span>
                    {item.status !== 'sent' && targetId && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={retryingId === targetId}
                        onClick={() => handleRetryEmail(item)}
                      >
                        {retryingId === targetId ? 'Sending...' : 'Retry Email'}
                      </button>
                    )}
                  </div>
                </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
