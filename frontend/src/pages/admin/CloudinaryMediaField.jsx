import React, { useState } from 'react';
import { apiFetch } from '../../services/api';
import { ImageIcon, UploadIcon } from '../../components/admin/AdminIcons';

export function CloudinaryMediaField({ label, value, onChange, onOpenPicker, showToast, onRefreshMedia, circular = false }) {
  const [uploading, setUploading] = useState(false);

  const handleDirectUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('files', file);

    try {
      showToast('Uploading to Cloudinary...', 'info');
      const res = await apiFetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success && data.files?.length > 0) {
        onChange(data.files[0].url);
        showToast('Uploaded to Cloudinary!', 'success');
        onRefreshMedia?.();
      } else {
        showToast(data.message || 'Upload failed.', 'error');
      }
    } catch {
      showToast('Network error during upload.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="cloudinary-media-field">
      <label>{label}</label>
      <div className="input-select-media-wrapper">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Cloudinary URL"
        />
        <button type="button" className="btn btn-secondary" onClick={onOpenPicker}>
          <ImageIcon size={15} />
          <span>Choose Media</span>
        </button>
      </div>
      <div className="cloudinary-actions-row">
        <label className="btn btn-secondary cloudinary-upload-label">
          <UploadIcon size={15} />
          <span>{uploading ? 'Uploading...' : 'Upload to Cloudinary'}</span>
          <input type="file" accept="image/*" hidden onChange={handleDirectUpload} disabled={uploading} />
        </label>
        {value && (
          <img
            src={value}
            alt="Cloudinary asset preview"
            className={`cloudinary-preview-thumb${circular ? ' is-square' : ''}`}
          />
        )}
      </div>
    </div>
  );
}
