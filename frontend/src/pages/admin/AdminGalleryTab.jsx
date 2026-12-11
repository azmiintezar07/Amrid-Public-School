import React, { useMemo, useState } from 'react';
import NativeDialog from '../../components/common/NativeDialog';
import { CloudinaryMediaField } from './CloudinaryMediaField';
import { EditIcon, EyeIcon, EyeOffIcon, PlusIcon, TrashIcon } from '../../components/admin/AdminIcons';

const EMPTY_GALLERY = {
  type: 'image',
  category: 'campus',
  url: '',
  thumbnail_url: '',
  title: '',
  description: '',
  is_published: true,
  is_featured: true,
  order: 1
};

export default function AdminGalleryTab({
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

  const items = contentData?.gallery || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const catOk =
        categoryFilter === 'all' ||
        (categoryFilter === 'videos' ? item.type === 'video' : item.category === categoryFilter);
      const textOk =
        !q ||
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [items, search, categoryFilter]);

  const saveItem = async (e) => {
    e.preventDefault();
    const list = [...items];
    if (editing.id) {
      const idx = list.findIndex((g) => g.id === editing.id);
      if (idx >= 0) list[idx] = editing;
    } else {
      list.push({ ...editing, id: `gal-${Date.now()}` });
    }
    await onSaveContent({ ...contentData, gallery: list }, 'Gallery item saved!');
    setEditing(null);
  };

  const togglePublish = async (id) => {
    const list = items.map((g) => (g.id === id ? { ...g, is_published: g.is_published === false } : g));
    await onSaveContent({ ...contentData, gallery: list }, 'Gallery visibility updated.');
  };

  const deleteItem = (item) => {
    confirmAction(`Delete gallery item "${item.title}"?`, async () => {
      const list = items.filter((g) => g.id !== item.id);
      await onSaveContent({ ...contentData, gallery: list }, 'Gallery item deleted.');
    });
  };

  return (
    <section className="tab-content active">
      <div className="section-toolbar">
        <div className="toolbar-left">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setEditing({ ...EMPTY_GALLERY, order: items.length + 1 })}
          >
            <PlusIcon size={16} />
            <span>Add Gallery Item</span>
          </button>
        </div>
        <div className="toolbar-right" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search gallery..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All Categories</option>
            <option value="campus">Campus</option>
            <option value="classroom">Classroom</option>
            <option value="hostel">Hostel</option>
            <option value="events">Events</option>
            <option value="videos">Videos</option>
          </select>
        </div>
      </div>

      <div className="gallery-management-grid">
        {filtered.length === 0 ? (
          <p className="empty-list-text">No gallery items found.</p>
        ) : (
          filtered.map((item) => (
            <div key={item.id} className="gallery-mgmt-card" style={{ border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden', background: 'var(--bg-card)' }}>
              <div style={{ height: '160px', overflow: 'hidden', position: 'relative', background: '#0f172a' }}>
                <img
                  src={item.type === 'video' ? item.thumbnail_url || item.url : item.url}
                  alt={item.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span className="status-pill status-new" style={{ position: 'absolute', top: '8px', left: '8px' }}>
                  {item.type === 'video' ? 'Video' : item.category}
                </span>
              </div>
              <div style={{ padding: '14px' }}>
                <h4 style={{ marginBottom: '4px' }}>{item.title}</h4>
                <p style={{ fontSize: '12.5px', color: 'var(--text-light)', marginBottom: '12px' }}>{item.description}</p>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing({ ...item })}>
                    <EditIcon size={15} />
                    <span>Edit</span>
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => togglePublish(item.id)}>
                    {item.is_published === false ? <EyeIcon size={15} /> : <EyeOffIcon size={15} />}
                    <span>{item.is_published === false ? 'Publish' : 'Unpublish'}</span>
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteItem(item)}>
                    <TrashIcon size={15} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <NativeDialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        className="native-dialog admin-dialog"
        ariaLabelledBy="gallery-modal-title"
      >
        {editing && (
          <>
            <div className="modal-header">
              <h3 id="gallery-modal-title">{editing.id ? 'Edit Gallery Item' : 'Add Gallery Item'}</h3>
              <button type="button" className="modal-close" autofocus onClick={() => setEditing(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={saveItem}>
                <div className="form-row">
                  <div className="form-group col-6">
                    <label>Media Type</label>
                    <select value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })}>
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                  <div className="form-group col-6">
                    <label>Category</label>
                    <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                      <option value="campus">Campus</option>
                      <option value="classroom">Classroom</option>
                      <option value="hostel">Hostel</option>
                      <option value="events">Events</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Title</label>
                  <input type="text" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <CloudinaryMediaField
                    label={editing.type === 'video' ? 'Video URL (Cloudinary / YouTube)' : 'Image (Cloudinary)'}
                    value={editing.url}
                    onChange={(url) => setEditing({ ...editing, url })}
                    onOpenPicker={() => onOpenMediaPicker((url) => setEditing((prev) => ({ ...prev, url })))}
                    onRefreshMedia={onRefreshMedia}
                    showToast={showToast}
                  />
                </div>
                {editing.type === 'video' && (
                  <div className="form-group">
                    <CloudinaryMediaField
                      label="Video Thumbnail (Cloudinary)"
                      value={editing.thumbnail_url}
                      onChange={(url) => setEditing({ ...editing, thumbnail_url: url })}
                      onOpenPicker={() => onOpenMediaPicker((url) => setEditing((prev) => ({ ...prev, thumbnail_url: url })))}
                      onRefreshMedia={onRefreshMedia}
                      showToast={showToast}
                    />
                  </div>
                )}
                <div className="form-group">
                  <label>Description</label>
                  <textarea rows={3} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </div>
                <div className="form-submit-row">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Gallery Item</button>
                </div>
              </form>
            </div>
          </>
        )}
      </NativeDialog>
    </section>
  );
}
