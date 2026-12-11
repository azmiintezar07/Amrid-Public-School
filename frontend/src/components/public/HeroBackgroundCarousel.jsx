import React, { useMemo } from 'react';

export default function HeroBackgroundCarousel({ slides = [], fallbackUrl = '' }) {
  const cleanSlides = useMemo(() => {
    const valid = (Array.isArray(slides) ? slides : [])
      .filter((s) => s && typeof s.url === 'string' && s.url.trim().length > 0)
      .map((s, idx) => ({
        id: s.id || `hero-bg-${idx}`,
        url: s.url.trim(),
        title: s.title || ''
      }));

    if (valid.length === 0 && fallbackUrl) {
      return [{ id: 'hero-bg-fallback', url: fallbackUrl, title: 'Campus' }];
    }
    return valid;
  }, [slides, fallbackUrl]);

  if (cleanSlides.length === 0) {
    return null;
  }

  // Rule: if there is only 1 image, keep it completely stationary (no sliding)
  if (cleanSlides.length === 1) {
    return (
      <div className="hero-bg-carousel is-static" aria-hidden="true">
        <div
          className="hero-bg-static"
          style={{ backgroundImage: `url('${cleanSlides[0].url}')` }}
        />
      </div>
    );
  }

  // Rule: 2+ images glide smoothly & circularly right-to-left behind the hero overlay
  const durationSeconds = Math.max(18, cleanSlides.length * 9);

  const renderGroup = (prefix) => (
    <div className="hero-bg-group">
      {cleanSlides.map((slide, idx) => (
        <div
          key={`${prefix}-${slide.id}-${idx}`}
          className="hero-bg-slide"
          style={{ backgroundImage: `url('${slide.url}')` }}
        />
      ))}
    </div>
  );

  return (
    <div
      className="hero-bg-carousel is-moving"
      style={{ '--hero-bg-duration': `${durationSeconds}s` }}
      aria-hidden="true"
    >
      <div className="hero-bg-track">
        {renderGroup('a')}
        {renderGroup('b')}
      </div>
    </div>
  );
}
