import React from 'react';

export default function PageBanner({ tag, title, description }) {
  return (
    <div className="page-header-banner">
      <div className="container banner-container">
        {tag && <span className="banner-tag">{tag}</span>}
        <h1 className="page-banner-title" tabIndex={-1}>{title}</h1>
        {description && <p className="page-banner-desc">{description}</p>}
      </div>
    </div>
  );
}
