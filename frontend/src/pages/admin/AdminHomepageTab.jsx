import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../services/api';
import { CloudinaryMediaField } from './CloudinaryMediaField';
import { CheckCircleIcon, ImageIcon, PlusIcon, TrashIcon, UploadIcon } from '../../components/admin/AdminIcons';

export default function AdminHomepageTab({ contentData, onSaveContent, onOpenMediaPicker, onRefreshMedia, showToast }) {
  const [hero, setHero] = useState(contentData?.hero_section || {});
  const [carousel, setCarousel] = useState(Array.isArray(contentData?.hero_carousel) ? contentData.hero_carousel : []);
  const [newUrl, setNewUrl] = useState('');
  const [uploadingCarousel, setUploadingCarousel] = useState(false);
  const [showLeaders, setShowLeaders] = useState(contentData?.school_info?.show_leaders !== false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setHero(contentData?.hero_section || {});
    setCarousel(Array.isArray(contentData?.hero_carousel) ? contentData.hero_carousel : []);
    setShowLeaders(contentData?.school_info?.show_leaders !== false);
  }, [contentData]);

  const persistCarousel = async (nextCarousel, successMsg) => {
    setCarousel(nextCarousel);
    setSaving(true);
    try {
      const updated = {
        ...contentData,
        hero_section: { ...(contentData.hero_section || {}), ...hero },
        hero_carousel: nextCarousel,
        school_info: { ...(contentData.school_info || {}), show_leaders: showLeaders }
      };
      await onSaveContent(updated, successMsg);
    } finally {
      setSaving(false);
    }
  };

  const makeSlides = (newItems) =>
    newItems.map((item, idx) => ({
      id: item.id || `hc-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url: item.url
    }));

  const handleMultiUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingCarousel(true);
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    try {
      showToast(`Uploading ${files.length} image(s) to Cloudinary...`, 'info');
      const res = await apiFetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success && Array.isArray(data.files) && data.files.length > 0) {
        const nextCarousel = [...carousel, ...makeSlides(data.files.map((f) => ({ url: f.url })))];
        await persistCarousel(nextCarousel, `Uploaded & saved ${data.files.length} image(s)!`);
        onRefreshMedia?.();
      } else {
        showToast(data.message || 'Cloudinary upload failed.', 'error');
      }
    } catch {
      showToast('Network error during Cloudinary upload.', 'error');
    } finally {
      setUploadingCarousel(false);
      e.target.value = '';
    }
  };

  const handleAddByUrl = async () => {
    const clean = newUrl.trim();
    if (!clean) {
      showToast('Paste an image URL first.', 'error');
      return;
    }
    const nextCarousel = [...carousel, ...makeSlides([{ url: clean }])];
    setNewUrl('');
    await persistCarousel(nextCarousel, 'Image URL added & saved!');
  };

  const handleMoveSlide = async (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= carousel.length) return;
    const next = [...carousel];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    await persistCarousel(next, 'Carousel order updated!');
  };

  const handleRemoveSlide = async (idx) => {
    const nextCarousel = carousel.filter((_, i) => i !== idx);
    await persistCarousel(nextCarousel, 'Image deleted from carousel!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await persistCarousel(carousel, 'Homepage settings saved!');
  };

  const statusText =
    carousel.length >= 2
      ? `Auto-Sliding (${carousel.length})`
      : carousel.length === 1
      ? 'Static (1)'
      : 'Default (0)';

  return (
    <section className="tab-content active">
      <form className="edit-form-panel" onSubmit={handleSubmit}>
        <div className="admin-carousel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 className="section-heading" style={{ margin: 0, border: 'none', padding: 0 }}>
              Hero Background Images
            </h2>
            <span className={`status-pill ${carousel.length >= 2 ? 'status-sent' : carousel.length === 1 ? 'status-pending' : 'status-closed'}`}>
              {statusText}
            </span>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <CheckCircleIcon size={15} />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>

        <div className="admin-carousel-toolbar">
          <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
            <UploadIcon size={15} />
            <span>{uploadingCarousel ? 'Uploading...' : 'Upload Image(s)'}</span>
            <input type="file" accept="image/*" multiple hidden onChange={handleMultiUpload} disabled={uploadingCarousel} />
          </label>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              onOpenMediaPicker(async (url) => {
                const nextCarousel = [...carousel, ...makeSlides([{ url }])];
                await persistCarousel(nextCarousel, 'Image added & saved!');
              })
            }
          >
            <ImageIcon size={15} />
            <span>Media Library</span>
          </button>
          <div className="admin-carousel-inline-url">
            <input
              type="text"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddByUrl();
                }
              }}
              placeholder="Or paste image URL..."
              aria-label="Image URL"
            />
            <button type="button" className="btn btn-secondary" onClick={handleAddByUrl} disabled={saving}>
              <PlusIcon size={15} />
              <span>Add URL</span>
            </button>
          </div>
        </div>

        {carousel.length > 0 && (
          <div className="admin-carousel-grid compact">
            {carousel.map((slide, idx) => (
              <div key={slide.id || `${slide.url}-${idx}`} className="admin-carousel-item">
                <div className="admin-carousel-thumb">
                  <img src={slide.url} alt={`Slide ${idx + 1}`} />
                  <span className="admin-carousel-index">#{idx + 1}</span>
                </div>
                <div className="admin-carousel-actions clean">
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm btn-icon-step"
                      disabled={idx === 0}
                      onClick={() => handleMoveSlide(idx, -1)}
                      aria-label="Move left"
                    >
                      &larr;
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm btn-icon-step"
                      disabled={idx === carousel.length - 1}
                      onClick={() => handleMoveSlide(idx, 1)}
                      aria-label="Move right"
                    >
                      &rarr;
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleRemoveSlide(idx)}
                  >
                    <TrashIcon size={15} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <h2 className="section-heading">Hero Section Settings</h2>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="hero-badge">Hero Small Badge / Announcement Text</label>
            <input type="text" id="hero-badge" value={hero.badge || ''} onChange={(e) => setHero({ ...hero, badge: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="hero-title">Hero Title Heading</label>
            <input type="text" id="hero-title" value={hero.title || ''} onChange={(e) => setHero({ ...hero, title: e.target.value })} required />
          </div>
          <div className="form-group col-6">
            <label htmlFor="hero-tagline">Hero Tagline / Subtitle</label>
            <input type="text" id="hero-tagline" value={hero.tagline || ''} onChange={(e) => setHero({ ...hero, tagline: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <label htmlFor="hero-description">Hero Large Description</label>
            <textarea id="hero-description" rows={4} value={hero.description || ''} onChange={(e) => setHero({ ...hero, description: e.target.value })} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-6">
            <label htmlFor="hero-btn1-text">Primary Button Text (Apply)</label>
            <input type="text" id="hero-btn1-text" value={hero.button1_text || ''} onChange={(e) => setHero({ ...hero, button1_text: e.target.value })} />
          </div>
          <div className="form-group col-6">
            <label htmlFor="hero-btn2-text">Secondary Button Text (Explore)</label>
            <input type="text" id="hero-btn2-text" value={hero.button2_text || ''} onChange={(e) => setHero({ ...hero, button2_text: e.target.value })} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group col-12">
            <CloudinaryMediaField
              label="Hero Background Image (Cloudinary)"
              value={hero.image_url}
              onChange={(url) => setHero({ ...hero, image_url: url })}
              onOpenPicker={() => onOpenMediaPicker((url) => setHero((prev) => ({ ...prev, image_url: url })))}
              onRefreshMedia={onRefreshMedia}
              showToast={showToast}
            />
          </div>
        </div>

        <h2 className="section-heading">Leaders Showcase</h2>
        <div className="form-row">
          <div className="form-group col-6">
            <label className="toggle-switch-label">
              <input type="checkbox" checked={showLeaders} onChange={(e) => setShowLeaders(e.target.checked)} /> Show Leadership Messages Block on Homepage
            </label>
          </div>
        </div>

        <div className="form-submit-row">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <CheckCircleIcon size={15} />
            <span>{saving ? 'Saving...' : 'Save Homepage Content'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
