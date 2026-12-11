import React, { useMemo, useState } from 'react';
import NativeDialog from '../../components/common/NativeDialog';
import { EditIcon, PlusIcon, TrashIcon } from '../../components/admin/AdminIcons';

const EMPTY_NOTICE = {
  title: '',
  text: '',
  date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
  category: 'general',
  is_important: false,
  is_published: true,
  is_archived: false
};

export default function AdminNoticesTab({ contentData, onSaveContent, confirmAction }) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState(null);

  const notices = contentData?.notices || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notices.filter((n) => {
      const catOk = catFilter === 'all' || n.category === catFilter;
      const stOk =
        statusFilter === 'all' ||
        (statusFilter === 'published' && n.is_published !== false && !n.is_archived) ||
        (statusFilter === 'unpublished' && n.is_published === false && !n.is_archived) ||
        (statusFilter === 'archived' && n.is_archived);
      const qOk = !q || String(n.title || '').toLowerCase().includes(q) || String(n.text || '').toLowerCase().includes(q);
      return catOk && stOk && qOk;
    });
  }, [notices, search, catFilter, statusFilter]);

  const saveNotice = async (e) => {
    e.preventDefault();
    const list = [...notices];
    if (editing.id) {
      const idx = list.findIndex((n) => n.id === editing.id);
      if (idx >= 0) list[idx] = editing;
    } else {
      list.unshift({ ...editing, id: `not-${Date.now()}` });
    }
    await onSaveContent({ ...contentData, notices: list }, 'Notice saved!');
    setEditing(null);
  };

  const toggleFlag = async (id, field) => {
    const list = notices.map((n) => (n.id === id ? { ...n, [field]: !n[field] } : n));
    await onSaveContent({ ...contentData, notices: list }, 'Notice updated.');
  };

  const deleteNotice = (n) => {
    confirmAction(`Delete notice "${n.title}"?`, async () => {
      const list = notices.filter((item) => item.id !== n.id);
      await onSaveContent({ ...contentData, notices: list }, 'Notice deleted.');
    });
  };

  return (
    <section className="tab-content active">
      <div className="section-toolbar">
        <div className="toolbar-left">
          <button type="button" className="btn btn-primary" onClick={() => setEditing({ ...EMPTY_NOTICE })}>
            <PlusIcon size={16} />
            <span>Add New Notice</span>
          </button>
        </div>
        <div className="toolbar-right">
          <input type="text" className="search-input" placeholder="Search notices..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="filter-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">All Categories</option>
            <option value="admission">Admissions</option>
            <option value="events">Events</option>
            <option value="general">General</option>
          </select>
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="published">Published Only</option>
            <option value="unpublished">Draft / Unpublished</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container" tabIndex={0} role="region" aria-label="Notices Table">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th style={{ width: '100px' }}>Status</th>
              <th>Notice Info</th>
              <th style={{ width: '120px' }}>Category</th>
              <th style={{ width: '120px' }}>Date</th>
              <th style={{ width: '120px' }}>Importance</th>
              <th style={{ width: '180px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="table-empty">No notices found.</td></tr>
            ) : (
              filtered.map((n) => (
                <tr key={n.id}>
                  <td>
                    <button
                      type="button"
                      className={`status-pill ${n.is_archived ? 'status-closed' : n.is_published !== false ? 'status-converted' : 'status-new'}`}
                      style={{ border: 0, cursor: 'pointer' }}
                      onClick={() => toggleFlag(n.id, 'is_published')}
                    >
                      {n.is_archived ? 'Archived' : n.is_published !== false ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td>
                    <strong>{n.title}</strong>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-light)' }}>{n.text}</div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{n.category}</td>
                  <td>{n.date}</td>
                  <td>
                    <button
                      type="button"
                      className={`status-pill ${n.is_important ? 'status-new' : 'status-read'}`}
                      style={{ border: 0, cursor: 'pointer' }}
                      onClick={() => toggleFlag(n.id, 'is_important')}
                    >
                      {n.is_important ? 'Important' : 'Standard'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing({ ...n })}>
                        <EditIcon size={15} />
                        <span>Edit</span>
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteNotice(n)}>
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
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        className="native-dialog admin-dialog"
        ariaLabelledBy="notice-modal-title"
      >
        {editing && (
          <>
            <div className="modal-header">
              <h3 id="notice-modal-title">{editing.id ? 'Edit Notice' : 'Add Notice'}</h3>
              <button type="button" className="modal-close" autofocus onClick={() => setEditing(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={saveNotice}>
                <div className="form-group">
                  <label>Notice Title</label>
                  <input type="text" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group col-6">
                    <label>Category</label>
                    <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                      <option value="admission">Admissions</option>
                      <option value="events">Events</option>
                      <option value="general">General</option>
                    </select>
                  </div>
                  <div className="form-group col-6">
                    <label>Display Date</label>
                    <input type="text" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Notice Content</label>
                  <textarea rows={4} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} required />
                </div>
                <div className="form-row" style={{ gap: '20px', marginBottom: '12px' }}>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={Boolean(editing.is_important)} onChange={(e) => setEditing({ ...editing, is_important: e.target.checked })} /> Highlight as Important
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={editing.is_published !== false} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} /> Published
                  </label>
                </div>
                <div className="form-submit-row">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Notice</button>
                </div>
              </form>
            </div>
          </>
        )}
      </NativeDialog>
    </section>
  );
}
