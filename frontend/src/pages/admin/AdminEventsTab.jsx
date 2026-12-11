import React, { useMemo, useState } from 'react';
import NativeDialog from '../../components/common/NativeDialog';
import { CloudinaryMediaField } from './CloudinaryMediaField';
import { EditIcon, PlusIcon, TrashIcon } from '../../components/admin/AdminIcons';

const EMPTY_EVENT = {
  title: '',
  description: '',
  date: new Date().toISOString().split('T')[0],
  time: '09:00 AM',
  location: 'School Main Campus Ground',
  image_url: '',
  is_published: true
};

export default function AdminEventsTab({
  contentData,
  onSaveContent,
  onOpenMediaPicker,
  onRefreshMedia,
  showToast,
  confirmAction
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState(null);

  const events = contentData?.events || [];

  const filtered = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      const stOk =
        statusFilter === 'all' ||
        (statusFilter === 'upcoming' && ev.date >= today) ||
        (statusFilter === 'past' && ev.date < today);
      const qOk =
        !q ||
        String(ev.title || '').toLowerCase().includes(q) ||
        String(ev.location || '').toLowerCase().includes(q);
      return stOk && qOk;
    });
  }, [events, search, statusFilter]);

  const saveEvent = async (e) => {
    e.preventDefault();
    const list = [...events];
    if (editing.id) {
      const idx = list.findIndex((ev) => ev.id === editing.id);
      if (idx >= 0) list[idx] = editing;
    } else {
      list.unshift({ ...editing, id: `evt-${Date.now()}` });
    }
    await onSaveContent({ ...contentData, events: list }, 'Event saved!');
    setEditing(null);
  };

  const togglePublish = async (id) => {
    const list = events.map((ev) => (ev.id === id ? { ...ev, is_published: ev.is_published === false } : ev));
    await onSaveContent({ ...contentData, events: list }, 'Event visibility updated.');
  };

  const deleteEvent = (ev) => {
    confirmAction(`Delete event "${ev.title}"?`, async () => {
      const list = events.filter((item) => item.id !== ev.id);
      await onSaveContent({ ...contentData, events: list }, 'Event deleted.');
    });
  };

  return (
    <section className="tab-content active">
      <div className="section-toolbar">
        <div className="toolbar-left">
          <button type="button" className="btn btn-primary" onClick={() => setEditing({ ...EMPTY_EVENT })}>
            <PlusIcon size={16} />
            <span>Add New Event</span>
          </button>
        </div>
        <div className="toolbar-right">
          <input type="text" className="search-input" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Events</option>
            <option value="upcoming">Upcoming Events</option>
            <option value="past">Past Events</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container" tabIndex={0} role="region" aria-label="Events Table">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th style={{ width: '100px' }}>Status</th>
              <th style={{ width: '100px' }}>Image</th>
              <th>Event Details</th>
              <th style={{ width: '140px' }}>Date / Time</th>
              <th>Location</th>
              <th style={{ width: '160px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="table-empty">No events found.</td></tr>
            ) : (
              filtered.map((ev) => (
                <tr key={ev.id}>
                  <td>
                    <button
                      type="button"
                      className={`status-pill ${ev.is_published !== false ? 'status-converted' : 'status-closed'}`}
                      style={{ border: 0, cursor: 'pointer' }}
                      onClick={() => togglePublish(ev.id)}
                    >
                      {ev.is_published !== false ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    {ev.image_url ? (
                      <img src={ev.image_url} alt={ev.title} style={{ width: '72px', height: '48px', objectFit: 'cover', borderRadius: '6px' }} />
                    ) : '-'}
                  </td>
                  <td>
                    <strong>{ev.title}</strong>
                    <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{ev.description}</div>
                  </td>
                  <td>{ev.date}<div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{ev.time}</div></td>
                  <td>{ev.location}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing({ ...ev })}>
                        <EditIcon size={15} />
                        <span>Edit</span>
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteEvent(ev)}>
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
        ariaLabelledBy="event-modal-title"
      >
        {editing && (
          <>
            <div className="modal-header">
              <h3 id="event-modal-title">{editing.id ? 'Edit Event' : 'Add New Event'}</h3>
              <button type="button" className="modal-close" autofocus onClick={() => setEditing(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={saveEvent}>
                <div className="form-group">
                  <label>Event Title</label>
                  <input type="text" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group col-6">
                    <label>Date</label>
                    <input type="date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} required />
                  </div>
                  <div className="form-group col-6">
                    <label>Time</label>
                    <input type="text" value={editing.time || ''} onChange={(e) => setEditing({ ...editing, time: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input type="text" value={editing.location || ''} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
                </div>
                <div className="form-group">
                  <CloudinaryMediaField
                    label="Event Banner Image (Cloudinary)"
                    value={editing.image_url}
                    onChange={(url) => setEditing({ ...editing, image_url: url })}
                    onOpenPicker={() => onOpenMediaPicker((url) => setEditing((prev) => ({ ...prev, image_url: url })))}
                    onRefreshMedia={onRefreshMedia}
                    showToast={showToast}
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} required />
                </div>
                <div className="form-submit-row">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Event</button>
                </div>
              </form>
            </div>
          </>
        )}
      </NativeDialog>
    </section>
  );
}
