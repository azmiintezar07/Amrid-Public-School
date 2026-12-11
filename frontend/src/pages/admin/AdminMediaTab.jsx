import React, { useMemo, useState } from 'react';
import { apiFetch } from '../../services/api';
import { CopyIcon, FileDocIcon, TrashIcon, UploadIcon } from '../../components/admin/AdminIcons';

export default function AdminMediaTab({ mediaLibrary = [], onRefreshMedia, showToast, confirmAction }) {
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mediaLibrary;
    return mediaLibrary.filter(
      (m) =>
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.originalName || '').toLowerCase().includes(q)
    );
  }, [mediaLibrary, search]);

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    for (const f of files) formData.append('files', f);

    try {
      showToast('Uploading to Cloudinary...', 'info');
      const res = await apiFetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) {
        showToast(`${data.files.length} file(s) uploaded to Cloudinary!`, 'success');
        await onRefreshMedia();
      } else {
        showToast(data.message || 'Upload failed.', 'error');
      }
    } catch {
      showToast('Network error uploading media.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = (asset) => {
    confirmAction(`Delete "${asset.originalName || asset.name}" permanently from Cloudinary?`, async () => {
      const id = encodeURIComponent(asset.publicId || asset.name);
      const res = await apiFetch(`/api/media/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Media deleted from Cloudinary.', 'success');
        await onRefreshMedia();
      } else {
        showToast(data.message || 'Delete failed.', 'error');
      }
    });
  };

  const copyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Cloudinary URL copied!', 'success');
    } catch {
      showToast('Could not copy URL.', 'error');
    }
  };

  return (
    <section className="tab-content active">
      <div className="section-toolbar">
        <div className="toolbar-left">
          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            <UploadIcon size={16} />
            <span>{uploading ? 'Uploading to Cloudinary...' : 'Upload to Cloudinary'}</span>
            <input type="file" accept="image/*,video/*,application/pdf" multiple hidden onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
        <div className="toolbar-right">
          <input
            type="text"
            className="search-input"
            placeholder="Search Cloudinary media..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="media-library-grid">
        {filtered.length === 0 ? (
          <p className="empty-list-text">No media assets found in Cloudinary.</p>
        ) : (
          filtered.map((item) => (
            <div key={item.publicId || item.url} className="media-item-card">
              <div className="media-preview-box">
                {item.resourceType === 'video' ? (
                  <video src={item.url} controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : item.format === 'pdf' ? (
                  <div style={{ padding: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <FileDocIcon size={26} />
                    <span>PDF Document</span>
                  </div>
                ) : (
                  <img src={item.url} alt={item.name} loading="lazy" />
                )}
              </div>
              <div className="media-info-bar">
                <span className="media-name" title={item.publicId}>{item.originalName || item.name}</span>
                <span className="media-size">{Math.round((item.size || 0) / 1024)} KB</span>
              </div>
              <div className="media-actions-bar" style={{ display: 'flex', gap: '8px', padding: '8px 12px' }}>
                <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => copyUrl(item.url)}>
                  <CopyIcon size={15} />
                  <span>Copy URL</span>
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}>
                  <TrashIcon size={15} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
