import { useEffect, useLayoutEffect } from 'react';

const REVEAL_SELECTOR = [
  '.text-center-wrapper',
  '.highlight-card',
  '.facility-card',
  '.leader-card',
  '.mv-card',
  '.step-card',
  '.staff-card',
  '.gallery-item-card',
  '.update-card',
  '.contact-info-card',
  '.editorial-grid > *',
  '.contact-layout-wrapper > *',
  '.apply-layout-wrapper > *',
  '.helpdesk-card',
  '.eligibility-table-wrapper',
  '.faq-item'
].join(', ');

const SPOTLIGHT_SELECTOR = [
  '.highlight-card',
  '.facility-card',
  '.leader-card',
  '.mv-card',
  '.step-card',
  '.staff-card',
  '.gallery-item-card',
  '.update-card',
  '.contact-info-card'
].join(', ');

function getVariantClass(el) {
  if (el.matches('.editorial-grid > *:first-child, .contact-layout-wrapper > *:first-child, .apply-layout-wrapper > *:first-child')) {
    return 'reveal-from-left';
  }
  if (el.matches('.editorial-grid > *:last-child, .contact-layout-wrapper > *:last-child, .apply-layout-wrapper > *:last-child')) {
    return 'reveal-from-right';
  }
  if (el.matches('.text-center-wrapper')) return 'reveal-heading';
  if (el.matches('.gallery-item-card, .staff-card')) return 'reveal-zoom-tilt';
  return 'reveal-card-rise';
}

export function useScrollReveal(containerRef, deps = []) {
  useLayoutEffect(() => {
    const rootEl = containerRef?.current || document;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const allNodes = Array.from(rootEl.querySelectorAll(REVEAL_SELECTOR)).filter(
      (el) => !el.closest('.sliding-exit') && !el.closest('[aria-hidden="true"]')
    );

    if (allNodes.length === 0) return;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      allNodes.forEach((el) => {
        el.classList.remove('reveal-pending');
        el.classList.add('is-revealed');
      });
      return;
    }

    const viewportH = window.innerHeight || 800;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.05
      }
    );

    allNodes.forEach((el, idx) => {
      if (el.classList.contains('is-revealed')) return;

      const variant = getVariantClass(el);
      el.classList.add('reveal-base', variant);
      el.style.setProperty('--reveal-delay', `${Math.min((idx % 4) * 85, 255)}ms`);

      const rect = el.getBoundingClientRect();
      if (rect.top >= viewportH * 0.9) {
        el.classList.add('reveal-pending');
        observer.observe(el);
      } else {
        el.classList.remove('reveal-pending');
        el.classList.add('is-revealed');
      }
    });

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handlePointerMove = (e) => {
      const card = e.target?.closest?.(SPOTLIGHT_SELECTOR);
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => document.removeEventListener('pointermove', handlePointerMove);
  }, []);
}
