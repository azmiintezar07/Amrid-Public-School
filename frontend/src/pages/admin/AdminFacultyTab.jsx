import React, { useMemo, useState } from 'react';
import NativeDialog from '../../components/common/NativeDialog';
import { CloudinaryMediaField } from './CloudinaryMediaField';
import { EditIcon, EyeIcon, EyeOffIcon, PlusIcon, TrashIcon } from '../../components/admin/AdminIcons';

const EMPTY_FACULTY = {
  name: '',
  designation: '',
  category: 'teaching',
  subject: '',
  qualification: '',
  experience: '',
  phone: '',
  show_phone: true,
  photo_url: '',
  bio: '',
  order: 10,
  is_active: true
};

export default function AdminFacultyTab({
  contentData,
  onSaveContent,
  onOpenMediaPicker,
  onRefreshMedia,
  showToast,
  confirmAction
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editing, setEditing] = useState(null);

  const globalShowPhones = contentData?.school_info?.show_faculty_phones !== false;

  const toggleGlobalPhones = async () => {
    const next = !globalShowPhones;
    await onSaveContent(
      {
        ...contentData,
        school_info: { ...(contentData?.school_info || {}), show_faculty_phones: next }
      },
      next
        ? 'Faculty phone numbers are now visible on /faculty.'
        : 'Faculty phone numbers are now hidden from public /faculty.'
    );
  };

  const toggleMemberPhoneVisibility = async (id) => {
    const list = (contentData?.faculty_staff || []).map((m) =>
      m.id === id ? { ...m, show_phone: m.show_phone === false } : m
    );
    await onSaveContent({ ...contentData, faculty_staff: list }, 'Staff phone visibility updated.');
  };

  const staffList = useMemo(
    () => [...(contentData?.faculty_staff || [])].sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99)),
    [contentData?.faculty_staff]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staffList.filter((m) => {
      const catOk = categoryFilter === 'all' || m.category === categoryFilter;
      const textOk =
        !q ||
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.designation || '').toLowerCase().includes(q) ||
        String(m.subject || '').toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [staffList, search, categoryFilter]);

  const saveFacultyMember = async (e) => {
    e.preventDefault();
    const list = [...(contentData?.faculty_staff || [])];
    if (editing.id) {
      const idx = list.findIndex((m) => m.id === editing.id);
      if (idx >= 0) list[idx] = editing;
    } else {
      list.push({ ...editing, id: `staff-${Date.now()}` });
    }
    await onSaveContent({ ...contentData, faculty_staff: list }, 'Faculty profile saved!');
    setEditing(null);
  };

  const toggleStatus = async (id) => {
    const list = (contentData?.faculty_staff || []).map((m) =>
      m.id === id ? { ...m, is_active: m.is_active === false } : m
    );
    await onSaveContent({ ...contentData, faculty_staff: list }, 'Faculty status updated.');
  };

  const moveMember = async (id, dir) => {
    const sorted = [...staffList];
    const idx = sorted.findIndex((m) => m.id === id);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
    [sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
    const reordered = sorted.map((m, i) => ({ ...m, order: i + 1 }));
    await onSaveContent({ ...contentData, faculty_staff: reordered }, 'Faculty order updated.');
  };

  const deleteMember = (member) => {
    confirmAction(`Delete staff profile for "${member.name}"?`, async () => {
      const list = (contentData?.faculty_staff || []).filter((m) => m.id !== member.id);
      await onSaveContent({ ...contentData, faculty_staff: list }, 'Staff profile deleted.');
    });
  };

  return (
    <section className="tab-content active">
      <div className="section-toolbar">
        <div className="toolbar-left">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setEditing({ ...EMPTY_FACULTY, order: staffList.length + 1 })}
          >
            <PlusIcon size={16} />
            <span>Add Staff Profile</span>
          </button>
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, subject, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="toolbar-right" style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${globalShowPhones ? 'btn-primary' : 'btn-secondary'}`}
            onClick={toggleGlobalPhones}
            title="Control whether visitors can see faculty phone numbers on /faculty"
          >
            {globalShowPhones ? <EyeIcon size={15} /> : <EyeOffIcon size={15} />}
            <span>{globalShowPhones ? 'Public Phones: Shown' : 'Public Phones: Hidden'}</span>
          </button>
          <select className="filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All Categories</option>
            <option value="leadership">School Leadership</option>
            <option value="teaching">Teaching Faculty</option>
            <option value="admin">Administrative Staff</option>
            <option value="support">Support Staff</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container" tabIndex={0} role="region" aria-label="Faculty Table">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Photo</th>
              <th>Name &amp; Designation</th>
              <th>Category</th>
              <th>Subject / Dept</th>
              <th>Qualification &amp; Exp.</th>
              <th style={{ textAlign: 'center' }}>Phone Privacy</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="table-empty">No faculty profiles match your filter.</td></tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                      <span style={{ minWidth: '18px', fontWeight: 600 }}>{m.order || '-'}</span>
                      <button type="button" className="btn btn-secondary btn-sm btn-icon-step" onClick={() => moveMember(m.id, -1)} title="Move up">↑</button>
                      <button type="button" className="btn btn-secondary btn-sm btn-icon-step" onClick={() => moveMember(m.id, 1)} title="Move down">↓</button>
                    </div>
                  </td>
                  <td>
                    {m.photo_url ? (
                      <img src={m.photo_url} alt={m.name} style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--border-color)', display: 'grid', placeItems: 'center', fontWeight: 700 }}>
                        {(m.name || 'A')[0]}
                      </div>
                    )}
                  </td>
                  <td>
                    <strong>{m.name}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{m.designation}</div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{m.category}</td>
                  <td>{m.subject || '-'}</td>
                  <td>
                    <div>{m.qualification || '-'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{m.experience || ''}</div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {!m.phone ? (
                      <span style={{ fontSize: '12px', color: 'var(--text-light)' }}>No Phone</span>
                    ) : (
                      <button
                        type="button"
                        className={`status-pill ${globalShowPhones && m.show_phone !== false ? 'status-sent' : 'status-closed'}`}
                        style={{ cursor: 'pointer', border: 0 }}
                        onClick={() => toggleMemberPhoneVisibility(m.id)}
                        title={globalShowPhones ? 'Click to toggle this member phone on /faculty' : 'Global Public Phones is Hidden'}
                      >
                        {!globalShowPhones ? 'Hidden (Global)' : m.show_phone !== false ? 'Shown' : 'Hidden'}
                      </button>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      className={`status-pill ${m.is_active !== false ? 'status-converted' : 'status-closed'}`}
                      style={{ cursor: 'pointer', border: 0 }}
                      onClick={() => toggleStatus(m.id)}
                    >
                      {m.is_active !== false ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing({ ...m })}>
                        <EditIcon size={15} />
                        <span>Edit</span>
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteMember(m)}>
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
        ariaLabelledBy="faculty-modal-title"
      >
        {editing && (
          <>
            <div className="modal-header">
              <h3 id="faculty-modal-title">{editing.id ? 'Edit Staff Profile' : 'Add Staff Profile'}</h3>
              <button type="button" className="modal-close" autofocus onClick={() => setEditing(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={saveFacultyMember}>
                <div className="form-row">
                  <div className="form-group col-6">
                    <label>Full Name</label>
                    <input type="text" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
                  </div>
                  <div className="form-group col-6">
                    <label>Designation</label>
                    <input type="text" value={editing.designation} onChange={(e) => setEditing({ ...editing, designation: e.target.value })} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group col-6">
                    <label>Category</label>
                    <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                      <option value="leadership">School Leadership</option>
                      <option value="teaching">Teaching Faculty</option>
                      <option value="admin">Administrative Staff</option>
                      <option value="support">Support Staff</option>
                    </select>
                  </div>
                  <div className="form-group col-6">
                    <label>Subject / Department</label>
                    <input type="text" value={editing.subject || ''} onChange={(e) => setEditing({ ...editing, subject: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group col-6">
                    <label>Qualification</label>
                    <input type="text" value={editing.qualification || ''} onChange={(e) => setEditing({ ...editing, qualification: e.target.value })} />
                  </div>
                  <div className="form-group col-6">
                    <label>Experience</label>
                    <input type="text" value={editing.experience || ''} onChange={(e) => setEditing({ ...editing, experience: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group col-6">
                    <label>Phone (Optional)</label>
                    <input type="text" value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
                    <label className="toggle-switch-label" style={{ marginTop: '8px', fontSize: '13px' }}>
                      <input
                        type="checkbox"
                        checked={editing.show_phone !== false}
                        onChange={(e) => setEditing({ ...editing, show_phone: e.target.checked })}
                      />{' '}
                      Show phone number on /faculty
                    </label>
                  </div>
                  <div className="form-group col-6">
                    <label>Display Order</label>
                    <input type="number" value={editing.order || 1} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="form-group">
                  <CloudinaryMediaField
                    label="Staff Photo (Cloudinary)"
                    value={editing.photo_url}
                    onChange={(url) => setEditing({ ...editing, photo_url: url })}
                    onOpenPicker={() => onOpenMediaPicker((url) => setEditing((prev) => ({ ...prev, photo_url: url })))}
                    onRefreshMedia={onRefreshMedia}
                    showToast={showToast}
                    circular
                  />
                </div>
                <div className="form-group">
                  <label>Bio</label>
                  <textarea rows={3} value={editing.bio || ''} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} />
                </div>
                <div className="form-submit-row">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Staff Profile</button>
                </div>
              </form>
            </div>
          </>
        )}
      </NativeDialog>
    </section>
  );
}
