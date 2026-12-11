import React, { useEffect } from 'react';
import NativeDialog from '../common/NativeDialog';

export default function LightboxDialog({ items = [], index = -1, onChangeIndex, onClose }) {
  const open = index >= 0 && index < items.length;
  const item = open ? items[index] : null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') {
        onChangeIndex((index - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((index + 1) % items.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, items.length, onChangeIndex]);

  return (
    <NativeDialog open={open} onClose={onClose} className="native-lightbox" ariaLabel="Media Preview">
      {item && (
        <>
          <button type="button" className="lightbox-close" aria-label="Close preview" autofocus onClick={onClose}>
            &times;
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                className="lightbox-nav-btn lightbox-prev-btn"
                aria-label="Previous image"
                onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
              >
                &#10094;
              </button>
              <button
                type="button"
                className="lightbox-nav-btn lightbox-next-btn"
                aria-label="Next image"
                onClick={() => onChangeIndex((index + 1) % items.length)}
              >
                &#10095;
              </button>
            </>
          )}

          <div className="lightbox-content-wrapper">
            {item.type === 'video' ? (
              <div className="lightbox-video-container" style={{ display: 'block' }}>
                {item.url?.includes('youtube') || item.url?.includes('vimeo') ? (
                  <iframe
                    src={item.url}
                    title={item.title || 'School Video'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{ width: '100%', height: 'min(65dvh, 500px)', border: 0 }}
                  />
                ) : (
                  <video src={item.url} controls style={{ width: '100%', maxHeight: '70dvh' }} />
                )}
              </div>
            ) : (
              <div className="lightbox-image-container" style={{ display: 'block' }}>
                <img
                  src={item.url}
                  alt={item.title || 'School Gallery'}
                  style={{ maxHeight: '72dvh', width: '100%', objectFit: 'contain' }}
                />
              </div>
            )}
            <div className="lightbox-caption">
              <div className="lightbox-counter">
                Item {index + 1} of {items.length}
              </div>
              <h4>{item.title || 'School Gallery'}</h4>
              {item.description && <p>{item.description}</p>}
            </div>
          </div>
        </>
      )}
    </NativeDialog>
  );
}
