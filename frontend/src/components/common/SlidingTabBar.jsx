import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Tab bar with an animated sliding highlight pill underneath the active tab.
 */
export default function SlidingTabBar({
  tabs,
  activeId,
  onSelect,
  ariaLabel,
  className = '',
  tabClassName = ''
}) {
  const containerRef = useRef(null);
  const btnRefs = useRef(new Map());
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, ready: false });

  const syncPill = useCallback(() => {
    const container = containerRef.current;
    const activeBtn = btnRefs.current.get(activeId);
    if (!container || !activeBtn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();

    setPillStyle({
      left: bRect.left - cRect.left + container.scrollLeft,
      top: bRect.top - cRect.top,
      width: bRect.width,
      height: bRect.height,
      ready: true
    });
  }, [activeId]);

  useLayoutEffect(() => {
    syncPill();
  }, [syncPill, tabs]);

  useEffect(() => {
    window.addEventListener('resize', syncPill);
    return () => window.removeEventListener('resize', syncPill);
  }, [syncPill]);

  return (
    <div
      ref={containerRef}
      className={`sliding-tab-bar ${className}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {pillStyle.ready && (
        <span
          className="sliding-tab-indicator"
          aria-hidden="true"
          style={{
            width: `${pillStyle.width}px`,
            height: `${pillStyle.height}px`,
            transform: `translate3d(${pillStyle.left}px, ${pillStyle.top}px, 0)`
          }}
        />
      )}
      {tabs.map((tab) => {
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              if (el) btnRefs.current.set(tab.id, el);
              else btnRefs.current.delete(tab.id);
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`sliding-tab-item ${tabClassName}${isActive ? ' active' : ''}`}
            onClick={() => onSelect(tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
