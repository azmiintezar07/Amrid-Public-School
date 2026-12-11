import React, { useEffect, useState } from 'react';

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const y = window.scrollY || 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      setVisible(y > 320);
      setPercent(Math.min(100, Math.max(0, Math.round((y / max) * 100))));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleClick = () => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, left: 0, behavior: prefersReduced ? 'instant' : 'smooth' });
  };

  return (
    <button
      type="button"
      className={`scroll-top-ring-btn${visible ? ' visible' : ''}`}
      onClick={handleClick}
      aria-label="Scroll back to top"
      title="Back to top"
      style={{ '--scroll-pct': `${percent}%` }}
    >
      <span className="scroll-top-ring-inner" aria-hidden="true">
        ↑
      </span>
    </button>
  );
}
