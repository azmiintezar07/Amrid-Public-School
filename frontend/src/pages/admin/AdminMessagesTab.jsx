import React, { useMemo, useState } from 'react';
import NativeDialog from '../../components/common/NativeDialog';
import { apiFetch } from '../../services/api';
import { DownloadIcon, EyeIcon, TrashIcon } from '../../components/admin/AdminIcons';

function escapeCsvCell(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export default function AdminMessagesTab({ submissionData, onRefreshSubmissions, showToast, confirmAction }) {
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const messages = submissionData?.messages || [];
  const liveSelected = useMemo(() => {
    if (!selected) return null;
    return messages.find((m) => m.id === selected.id) || selected;
  }, [messages, selected]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      const stOk = stateFilter === 'all' || m.status === stateFilter;
      const qOk =
        !q ||
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.subject || '').toLowerCase().includes(q) ||
        String(m.message || '').toLowerCase().includes(q);
      return stOk && qOk;
    });
  }, [messages, search, stateFilter]);

  const updateMessage = async (id, payload) => {
    const res = await apiFetch('/api/update-submission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'message', id, ...payload })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Message updated.', 'success');
      await onRefreshSubmissions();
    }
  };

  const openMessage = async (msg) => {
    setSelected(msg);
    if (!msg.is_read) {
      await updateMessage(msg.id, { is_read: true });
    }
  };

  const deleteMessage = (msg) => {
    confirmAction(`Delete message from "${msg.name}"?`, async () => {
      const res = await apiFetch('/api/submission', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'message', id: msg.id })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Message deleted.', 'success');
        if (selected?.id === msg.id) setSelected(null);
        await onRefreshSubmissions();
      }
    });
  };

  const exportCsv = () => {
    if (filtered.length === 0) {
      showToast('No messages to export.', 'info');
      return;
    }
    const headers = ['Status', 'Name', 'Phone', 'Email', 'Subject', 'Message', 'Date'];
    const rows = filtered.map((m) => [
      m.status || (m.is_read ? 'read' : 'new'),
      m.name,
      m.phone || '',
      m.email || '',
      m.subject || '',
      m.message || '',
      m.date ? new Date(m.date).toLocaleString() : ''
    ]);
    const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amrid-messages-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} message(s).`, 'success');
  };

  return (
    <section className="tab-content active">
      <div className="section-toolbar">
        <div className="toolbar-left" style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="text" className="search-input" placeholder="Search sender/subject..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="button" className="btn btn-secondary" onClick={exportCsv}>
            <DownloadIcon size={15} />
            <span>Export CSV</span>
          </button>
        </div>
        <div className="toolbar-right">
          <select className="filter-select" value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
            <option value="all">All Messages</option>
            <option value="new">New (Unread)</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container" tabIndex={0} role="region" aria-label="Contact Messages Table">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th style={{ width: '90px' }}>Status</th>
              <th>Sender Info</th>
              <th>Subject &amp; Snippet</th>
              <th style={{ width: '160px' }}>Date Received</th>
              <th style={{ width: '160px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="table-empty">No messages found.</td></tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className={`status-pill ${m.is_read ? 'status-read' : 'status-new'}`}>
                      {m.status || (m.is_read ? 'read' : 'new')}
                    </span>
                  </td>
                  <td>
                    <strong>{m.name}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{m.phone || m.email || '-'}</div>
                  </td>
                  <td>
                    <strong>{m.subject}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>
                      {String(m.message || '').slice(0, 80)}{String(m.message || '').length > 80 ? '...' : ''}
                    </div>
                  </td>
                  <td style={{ fontSize: '12px' }}>{new Date(m.date).toLocaleString()}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => openMessage(m)}>
                        <EyeIcon size={15} />
                        <span>View</span>
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteMessage(m)}>
                        <TrashIcon size={15} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <NativeDialog
        open={Boolean(liveSelected)}
        onClose={() => setSelected(null)}
        className="native-dialog admin-dialog"
        ariaLabelledBy="msg-modal-title"
      >
        {liveSelected && (
          <>
            <div className="modal-header">
              <h3 id="msg-modal-title">{liveSelected.subject || 'Contact Message'}</h3>
              <button type="button" className="modal-close" autofocus onClick={() => setSelected(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p><strong>From:</strong> {liveSelected.name}</p>
              {liveSelected.email && <p><strong>Email:</strong> {liveSelected.email}</p>}
              {liveSelected.phone && <p><strong>Phone:</strong> {liveSelected.phone}</p>}
              <p style={{ margin: '12px 0', padding: '12px', background: 'var(--bg-light)', borderRadius: '8px' }}>{liveSelected.message}</p>
              <div className="form-submit-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={async () => {
                    await updateMessage(liveSelected.id, { status: 'replied' });
                    setSelected(null);
                  }}
                >
                  Mark as Replied
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setSelected(null)}>Close</button>
              </div>
            </div>
          </>
        )}
      </NativeDialog>
    </section>
  );
}
