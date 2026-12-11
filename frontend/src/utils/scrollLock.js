let activeLocks = 0;
let savedScrollY = 0;
let previousPaddingRight = '';

/**
 * Locks background document scrolling without layout jump or smooth-scroll bounce.
 * Reference-counted so chained modal transitions keep the lock active cleanly.
 */
export function acquireScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  if (activeLocks === 0) {
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
    previousPaddingRight = document.body.style.paddingRight;

    document.documentElement.classList.add('dialog-scroll-locked');
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = `${scrollbarGap}px`;
    }
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
  }

  activeLocks += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    activeLocks = Math.max(0, activeLocks - 1);

    if (activeLocks === 0) {
      const targetY = savedScrollY;
      document.documentElement.classList.remove('dialog-scroll-locked');
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      document.body.style.paddingRight = previousPaddingRight;
      window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
    }
  };
}
