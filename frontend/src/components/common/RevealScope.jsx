import React, { useRef } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

/**
 * Runs scroll-reveal choreography inside the mounted layer after SlidingStage
 * places it in the DOM, ensuring animations trigger on every route and tab.
 */
export default function RevealScope({ scopeKey, deps = [], children }) {
  const containerRef = useRef(null);
  useScrollReveal(containerRef, [scopeKey, ...deps]);

  return <div ref={containerRef}>{children}</div>;
}
