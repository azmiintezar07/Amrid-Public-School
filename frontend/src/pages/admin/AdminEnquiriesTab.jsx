import React, { useMemo, useState } from 'react';
import NativeDialog from '../../components/common/NativeDialog';
import { apiFetch } from '../../services/api';
import { DownloadIcon, EyeIcon, RefreshIcon, TrashIcon } from '../../components/admin/AdminIcons';

function normalizeClassKey(val) {
  return String(val || '').toLowerCase().replace(/[\s_]+/g, '-').trim();
}

function escapeCsvCell(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export default function AdminEnquiriesTab({
  submissionData,
  onRefreshSubmissions,
  onRefreshNotifications,
  showToast,
  confirmAction
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [nextStatus, setNextStatus] = useState('new');
  const [savingNote, setSavingNote] = useState(false);

  const enquiries = submissionData?.enquiries || [];
  const liveSelected = useMemo(() => {
    if (!selected) return null;
    return enquiries.find((e) => e.id === selected.id) || selected;
  }, [enquiries, selected]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return enquiries.filter((e) => {
      const stOk = statusFilter === 'all' || e.status === statusFilter;
      const clsOk = classFilter === 'all' || normalizeClassKey(e.class_apply) === classFilter;
      let dtOk = true;
      if (dateFilter !== 'all' && e.date) {
        const diffDays = (now - new Date(e.date).getTime()) / (1000 * 60 * 60 * 24);
        if (dateFilter === 'today') dtOk = diffDays <= 1;
        else if (dateFilter === '7days') dtOk = diffDays <= 7;
        else if (dateFilter === '30days') dtOk = diffDays <= 30;
      }
      const qOk =
        !q ||
        String(e.student_name || '').toLowerCase().includes(q) ||
        String(e.parent_name || '').toLowerCase().includes(q) ||
        String(e.phone || '').includes(q) ||
        String(e.email || '').toLowerCase().includes(q);
      return stOk && clsOk && dtOk && qOk;
    });
  }, [enquiries, search, dateFilter, classFilter, statusFilter]);

  const openDetails = (enq) => {
    setSelected(enq);
    setNoteText('');
    setFollowUpDate(enq.follow_up_date || '');
    setNextStatus(enq.status || 'new');
  };

  const handleSaveFollowUp = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSavingNote(true);
    try {
      const res = await apiFetch('/api/enquiry-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selected.id,
          noteText,
          followUpDate: followUpDate || null,
          status: nextStatus
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Enquiry follow-up saved!', 'success');
        setSelected(data.enquiry);
        setNoteText('');
        await onRefreshSubmissions();
      } else {
        showToast(data.message || 'Failed to save follow-up.', 'error');
      }
    } catch {
      showToast('Network error saving follow-up.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleRetryEmail = async (id) => {
    try {
      showToast('Sending email notification...', 'info');
      const res = await apiFetch(`/api/enquiries/${encodeURIComponent(id)}/retry-notification`, {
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
        if (selected?.id === id && data.enquiry) setSelected(data.enquiry);
        await Promise.all([onRefreshSubmissions(), onRefreshNotifications()]);
      } else {
        showToast(data.message || 'Retry failed.', 'error');
      }
    } catch {
      showToast('Network error retrying email.', 'error');
    }
  };

  const handleDelete = (enq) => {
    confirmAction(`Delete admission enquiry for "${enq.student_name}"?`, async () => {
      const res = await apiFetch('/api/submission', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'enquiry', id: enq.id })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Enquiry deleted.', 'success');
        if (selected?.id === enq.id) setSelected(null);
        await onRefreshSubmissions();
      }
    });
  };

  const exportCsv = () => {
    if (filtered.length === 0) {
      showToast('No enquiries to export.', 'info');
      return;
    }
    const headers = ['Status', 'Student Name', 'Parent Name', 'Phone', 'Email', 'Class', 'Type', 'Follow-up Date', 'Submitted'];
    const rows = filtered.map((e) => [
      e.status || 'new',
      e.student_name,
      e.parent_name,
      e.phone,
      e.email,
      e.class_apply,
      e.admission_type || 'Day Scholar',
      e.follow_up_date || '',
      e.date ? new Date(e.date).toLocaleDateString() : ''
    ]);
    const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amrid-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} enquiry record(s).`, 'success');
  };

  return (
    <section className="tab-content active">
      <div className="section-toolbar">
        <div className="toolbar-left" style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search student, parent, phone, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" className="btn btn-secondary" onClick={exportCsv}>
            <DownloadIcon size={15} />
            <span>Export CSV</span>
          </button>
        </div>
        <div className="toolbar-right">
          <select className="filter-select" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="7days">Past 7 Days</option>
            <option value="30days">Past 30 Days</option>
          </select>
          <select className="filter-select" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
            <option value="all">All Classes</option>
            <option value="nursery">Nursery</option>
            <option value="lkg">LKG</option>
            <option value="ukg">UKG</option>
            <option value="class-1">Class 1</option>
            <option value="class-2">Class 2</option>
            <option value="class-3">Class 3</option>
            <option value="class-4">Class 4</option>
            <option value="class-5">Class 5</option>
            <option value="class-6">Class 6</option>
            <option value="class-7">Class 7</option>
            <option value="class-8">Class 8</option>
          </select>
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="new">New (Pending)</option>
            <option value="contacted">Contacted</option>
            <option value="follow-up">Follow-up</option>
            <option value="converted">Converted</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container" tabIndex={0} role="region" aria-label="Admission Enquiries Table">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Student &amp; Parent</th>
              <th>Contact Details</th>
              <th>Class</th>
              <th>Email Alert</th>
              <th>Follow-up</th>
              <th>Submitted</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="table-empty">No enquiries match your filters.</td></tr>
            ) : (
              filtered.map((enq) => {
                const emailStatus = enq.notification_status?.email?.status || 'pending';
                return (
                  <tr key={enq.id}>
                    <td><span className={`status-pill status-${enq.status}`}>{enq.status}</span></td>
                    <td>
                      <strong>{enq.student_name}</strong>
                      <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>Parent: {enq.parent_name}</div>
                    </td>
                    <td>
                      <div>{enq.phone}</div>
                      {enq.email && <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{enq.email}</div>}
                    </td>
                    <td>
                      {enq.class_apply}
                      <div style={{ fontSize: '11px', color: 'var(--text-light)' }}>{enq.admission_type || 'Day Scholar'}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className={`status-pill ${emailStatus === 'sent' ? 'status-sent' : emailStatus === 'pending' ? 'status-pending' : 'status-failed'}`}>
                          {emailStatus}
                        </span>
                        {emailStatus !== 'sent' && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleRetryEmail(enq.id)}>
                            <RefreshIcon size={14} />
                            <span>Retry</span>
                          </button>
                        )}
                      </div>
                    </td>
                    <td>{enq.follow_up_date || '-'}</td>
                    <td style={{ fontSize: '12px' }}>{new Date(enq.date).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openDetails(enq)}>
                          <EyeIcon size={15} />
                          <span>Details</span>
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(enq)}>
                          <TrashIcon size={15} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <NativeDialog
        open={Boolean(liveSelected)}
        onClose={() => setSelected(null)}
        className="native-dialog admin-dialog wide"
        ariaLabelledBy="enq-modal-title"
      >
        {liveSelected && (
          <>
            <div className="modal-header">
              <h3 id="enq-modal-title">Enquiry: {liveSelected.student_name}</h3>
              <button type="button" className="modal-close" autofocus onClick={() => setSelected(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '18px' }}>
                <div><strong>Parent:</strong> {liveSelected.parent_name}</div>
                <div><strong>Student:</strong> {liveSelected.student_name}</div>
                <div><strong>Phone:</strong> {liveSelected.phone}</div>
                <div><strong>Email:</strong> {liveSelected.email || '-'}</div>
                <div><strong>Class:</strong> {liveSelected.class_apply}</div>
                <div><strong>Type:</strong> {liveSelected.admission_type || 'Day Scholar'}</div>
              </div>
              {liveSelected.message && (
                <div style={{ padding: '12px', background: 'var(--bg-light)', borderRadius: '8px', marginBottom: '16px' }}>
                  <strong>Parent Message:</strong> {liveSelected.message}
                </div>
              )}

              <form onSubmit={handleSaveFollowUp} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <div className="form-row">
                  <div className="form-group col-6">
                    <label>Status</label>
                    <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="follow-up">Follow-up</option>
                      <option value="converted">Converted (Admitted)</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div className="form-group col-6">
                    <label>Follow-up Date</label>
                    <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Add Follow-up Note</label>
                  <textarea rows={2} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Log phone call notes or counseling remarks..." />
                </div>
                <div className="form-submit-row">
                  <button type="button" className="btn btn-secondary" onClick={() => handleRetryEmail(liveSelected.id)}>
                    Resend Email Alert
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={savingNote}>
                    {savingNote ? 'Saving...' : 'Save Follow-up'}
                  </button>
                </div>
              </form>

              {liveSelected.notes?.length > 0 && (
                <div style={{ marginTop: '18px' }}>
                  <h4>Notes</h4>
                  {liveSelected.notes.map((n, i) => (
                    <div key={i} style={{ padding: '8px 12px', borderLeft: '3px solid var(--accent-gold)', marginTop: '8px', background: 'var(--bg-light)' }}>
                      <div>{n.text}</div>
                      <small style={{ color: 'var(--text-light)' }}>{n.author} &bull; {new Date(n.date).toLocaleString()}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </NativeDialog>
    </section>
  );
}
