import type { PulseTracker } from '@pulse-track/core';

export class VisibilityTracker {
  private tracker: PulseTracker;
  private cleanup: (() => void) | null = null;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    const handler = () => {
      this.tracker.track('visibility', 'navigation', {
        state: document.visibilityState,
        hidden: document.hidden,
      });
    };

    document.addEventListener('visibilitychange', handler);

    const focusHandler = () => this.tracker.track('focus', 'navigation', { type: 'focus' });
    const blurHandler = () => this.tracker.track('blur', 'navigation', { type: 'blur' });
    window.addEventListener('focus', focusHandler);
    window.addEventListener('blur', blurHandler);

    this.cleanup = () => {
      document.removeEventListener('visibilitychange', handler);
      window.removeEventListener('focus', focusHandler);
      window.removeEventListener('blur', blurHandler);
    };
  }

  stop(): void {
    this.cleanup?.();
    this.cleanup = null;
  }
}
