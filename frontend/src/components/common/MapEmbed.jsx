import React, { useEffect, useMemo, useState } from 'react';
import FeatureIcon from './FeatureIcon';

const DEFAULT_EMBED = 'https://www.google.com/maps?q=25.85635,87.76090&z=15&output=embed';
const DEFAULT_DIRECTIONS = 'https://www.google.com/maps/dir/?api=1&destination=25.85635,87.76090';

function normalizeEmbedUrl(rawUrl) {
  const url = (rawUrl || '').trim();
  if (!url) return DEFAULT_EMBED;
  // Avoid extra redirect hop from maps.google.com -> www.google.com
  return url.replace(/^https?:\/\/maps\.google\.com\/maps/i, 'https://www.google.com/maps');
}

export default function MapEmbed({
  embedUrl,
  directionsUrl,
  address = 'Fatma Nagar, Mandel, Baisi, Purnia, Bihar, India',
  title = 'AMRID Public School Location Map',
  minHeight = 440,
  eager = true
}) {
  const resolvedSrc = useMemo(() => normalizeEmbedUrl(embedUrl), [embedUrl]);
  const [loaded, setLoaded] = useState(false);
  const [slowLoad, setSlowLoad] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setSlowLoad(false);
    const timer = window.setTimeout(() => {
      setSlowLoad(true);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [resolvedSrc]);

  return (
    <div className={`map-embed-frame${loaded ? ' is-loaded' : ''}`} style={{ minHeight: `${minHeight}px` }}>
      {!loaded && (
        <div className="map-skeleton-overlay" aria-live="polite">
          <div className="map-skeleton-shimmer" aria-hidden="true" />
          <div className="map-skeleton-card">
            <FeatureIcon name="location" size={24} className="semantic-icon-badge" />
            <h4 className="map-skeleton-title">AMRID Public School Campus</h4>
            <p className="map-skeleton-address">{address}</p>
            <div className="map-skeleton-status">
              <span className="map-spinner" aria-hidden="true" />
              <span>{slowLoad ? 'Still connecting to Google Maps…' : 'Loading interactive campus map…'}</span>
            </div>
            <a
              href={directionsUrl || DEFAULT_DIRECTIONS}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold btn-sm"
            >
              Open Directly in Google Maps &rarr;
            </a>
          </div>
        </div>
      )}

      <iframe
        src={resolvedSrc}
        width="100%"
        height="100%"
        style={{ border: 0, minHeight: `${minHeight}px` }}
        allowFullScreen
        loading={eager ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer-when-downgrade"
        title={title}
        className="map-embed-iframe"
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}
