/**
 * Mobile-safe viewport & input helpers.
 * - Ignores height-only resize events caused by mobile browser URL bar show/hide.
 * - Detects coarse-pointer (touch) devices so mobile scrolls stay pure GPU/native
 *   without main-thread SVG re-tessellation jitter.
 */

export function isCoarsePointerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(hover: none) and (pointer: coarse)').matches ||
    window.innerWidth <= 768
  );
}

export function createStableViewportHeight(): {
  getHeight: () => number;
  cleanup: () => void;
} {
  if (typeof window === 'undefined') {
    return { getHeight: () => 800, cleanup: () => {} };
  }

  let stableHeight = Math.max(window.innerHeight, 560);
  let lastWidth = window.innerWidth;

  const onResize = () => {
    // Only update viewport height when width changes (orientation flip or desktop resize),
    // ignoring vertical-only resizes caused by iOS Safari / Android Chrome browser bar toggling.
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      stableHeight = Math.max(window.innerHeight, 560);
    }
  };

  window.addEventListener('resize', onResize, { passive: true });
  return {
    getHeight: () => stableHeight,
    cleanup: () => window.removeEventListener('resize', onResize),
  };
}
