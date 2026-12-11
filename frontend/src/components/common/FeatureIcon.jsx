import React from 'react';

/**
 * Semantic SVG icons/logos colored according to their purpose and meaning.
 */
const ICON_THEMES = {
  clock: { bg: 'rgba(217, 119, 6, 0.14)', fg: '#d97706', border: 'rgba(217, 119, 6, 0.32)' },
  graduation: { bg: 'rgba(37, 99, 235, 0.14)', fg: '#2563eb', border: 'rgba(37, 99, 235, 0.32)' },
  'boys-hostel': { bg: 'rgba(29, 78, 216, 0.14)', fg: '#1d4ed8', border: 'rgba(29, 78, 216, 0.32)' },
  'girls-hostel': { bg: 'rgba(219, 39, 119, 0.14)', fg: '#db2777', border: 'rgba(219, 39, 119, 0.32)' },
  camera: { bg: 'rgba(8, 145, 178, 0.14)', fg: '#0891b2', border: 'rgba(8, 145, 178, 0.32)' },
  meal: { bg: 'rgba(234, 88, 12, 0.14)', fg: '#ea580c', border: 'rgba(234, 88, 12, 0.32)' },
  book: { bg: 'rgba(5, 150, 105, 0.14)', fg: '#059669', border: 'rgba(5, 150, 105, 0.32)' },
  classroom: { bg: 'rgba(124, 58, 237, 0.14)', fg: '#7c3aed', border: 'rgba(124, 58, 237, 0.32)' },
  shield: { bg: 'rgba(22, 163, 74, 0.14)', fg: '#16a34a', border: 'rgba(22, 163, 74, 0.32)' },
  language: { bg: 'rgba(2, 132, 199, 0.14)', fg: '#0284c7', border: 'rgba(2, 132, 199, 0.32)' },
  location: { bg: 'rgba(220, 38, 38, 0.14)', fg: '#dc2626', border: 'rgba(220, 38, 38, 0.32)' },
  phone: { bg: 'rgba(2, 132, 199, 0.14)', fg: '#0284c7', border: 'rgba(2, 132, 199, 0.32)' },
  whatsapp: { bg: 'rgba(37, 211, 102, 0.16)', fg: '#16a34a', border: 'rgba(37, 211, 102, 0.36)' },
  mission: { bg: 'rgba(234, 179, 8, 0.16)', fg: '#ca8a04', border: 'rgba(234, 179, 8, 0.36)' },
  vision: { bg: 'rgba(79, 70, 229, 0.14)', fg: '#4f46e5', border: 'rgba(79, 70, 229, 0.32)' },
  values: { bg: 'rgba(13, 148, 136, 0.14)', fg: '#0d9488', border: 'rgba(13, 148, 136, 0.32)' },
  assessment: { bg: 'rgba(147, 51, 234, 0.14)', fg: '#9333ea', border: 'rgba(147, 51, 234, 0.32)' },
  checklist: { bg: 'rgba(37, 99, 235, 0.14)', fg: '#2563eb', border: 'rgba(37, 99, 235, 0.32)' }
};

function renderSvgPath(name) {
  switch (name) {
    case 'clock':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </>
      );
    case 'graduation':
      return (
        <>
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </>
      );
    case 'boys-hostel':
    case 'girls-hostel':
      return (
        <>
          <path d="M3 10l9-7 9 7v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
          <path d="M9 22V12h6v10" />
        </>
      );
    case 'camera':
      return (
        <>
          <path d="M23 7l-7 5 7 5V7z" />
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </>
      );
    case 'meal':
      return (
        <>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </>
      );
    case 'book':
      return (
        <>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </>
      );
    case 'classroom':
      return (
        <>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </>
      );
    case 'shield':
      return (
        <>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </>
      );
    case 'language':
      return (
        <>
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </>
      );
    case 'location':
      return (
        <>
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </>
      );
    case 'phone':
      return (
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      );
    case 'whatsapp':
      return (
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      );
    case 'mission':
      return (
        <>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </>
      );
    case 'vision':
      return (
        <>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </>
      );
    case 'values':
      return <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />;
    case 'assessment':
      return (
        <>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </>
      );
    case 'checklist':
    default:
      return (
        <>
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </>
      );
  }
}

export default function FeatureIcon({ name = 'shield', size = 24, className = 'semantic-icon-badge' }) {
  const palette = ICON_THEMES[name] || ICON_THEMES.shield;
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        backgroundColor: palette.bg,
        color: palette.fg,
        border: `1px solid ${palette.border}`
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {renderSvgPath(name)}
      </svg>
    </span>
  );
}
