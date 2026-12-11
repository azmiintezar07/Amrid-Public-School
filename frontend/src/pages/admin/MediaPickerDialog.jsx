import React, { useMemo, useState } from 'react';
import NativeDialog from '../../components/common/NativeDialog';
import { apiFetch } from '../../services/api';
import { UploadIcon } from '../../components/admin/AdminIcons';

export default function MediaPickerDialog({ open, mediaLibrary = [], onSelect, onUploaded, onClose, showToast }) {
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mediaLibrary;
    return mediaLibrary.filter(
      (m) =>
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.originalName || '').toLowerCase().includes(q)
    );
  }, [mediaLibrary, query]);

  const handleDirectUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    for (const f of files) formData.append('files', f);

    try {
      const res = await apiFetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success && data.files?.length > 0) {
        showToast?.('Uploaded to Cloudinary!', 'success');
        await onUploaded?.();
        onSelect(data.files[0].url);
      } else {
        showToast?.(data.message || 'Upload failed.', 'error');
      }
    } catch {
      showToast?.('Network error uploading to Cloudinary.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <NativeDialog
      open={open}
      onClose={onClose}
      className="native-dialog admin-dialog wide"
      ariaLabelledBy="media-picker-title"
    >
      <div className="modal-header">
        <h3 id="media-picker-title">Choose Cloudinary Media Asset</h3>
        <button type="button" className="modal-close" aria-label="Close" autofocus onClick={onClose}>
          &times;
        </button>
      </div>
      <div className="modal-body">
        <div className="section-toolbar" style={{ marginBottom: '16px', gap: '12px' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search Cloudinary assets..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1 }}
          />
          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            <UploadIcon size={15} />
            <span>{uploading ? 'Uploading...' : 'Upload to Cloudinary'}</span>
            <input type="file" accept="image/*,video/*" hidden onChange={handleDirectUpload} disabled={uploading} />
          </label>
        </div>

        <div className="media-library-grid select-mode" style={{ maxHeight: '420px', overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <p className="empty-list-text">No media assets found.</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.publicId || item.url}
                type="button"
                className="media-item-card"
                style={{ textAlign: 'left', cursor: 'pointer', border: '1px solid var(--border-color)' }}
                onClick={() => onSelect(item.url)}
              >
                <div className="media-preview-box">
                  {item.resourceType === 'video' ? (
                    <video src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <img src={item.url} alt={item.name} loading="lazy" />
                  )}
                </div>
                <div className="media-info-bar">
                  <span className="media-name">{item.originalName || item.name}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
      <div className="modal-footer" style={{ padding: '14px 20px', textAlign: 'right', borderTop: '1px solid var(--border-color)' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>
      </div>
    </NativeDialog>
  );
}
