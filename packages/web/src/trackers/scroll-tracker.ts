import type { PulseTracker } from '@pulse-track/core';

export class ScrollTracker {
  private tracker: PulseTracker;
  private cleanup: (() => void) | null = null;
  private maxDepth = 0;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    let scrollTimeout: ReturnType<typeof setTimeout>;

    const handler = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
      );
      const viewHeight = window.innerHeight;
      const depth = Math.round(((scrollTop + viewHeight) / docHeight) * 100);

      if (depth > this.maxDepth) {
        this.maxDepth = depth;
      }

      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        this.tracker.track('scroll', 'interaction', {
          depth,
          maxDepth: this.maxDepth,
          scrollTop,
          docHeight,
          viewHeight,
        });
      }, 150);
    };

    window.addEventListener('scroll', handler, { passive: true });
    this.cleanup = () => window.removeEventListener('scroll', handler);
  }

  stop(): void {
    this.cleanup?.();
    this.cleanup = null;
  }
}
