import type { PulseTracker } from '@pulse-track/core';

export class KeyboardTracker {
  private tracker: PulseTracker;
  private cleanup: (() => void) | null = null;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    const handler = (e: KeyboardEvent) => {
      // Don't capture individual characters for privacy - only special keys
      const isSpecialKey = e.key.length > 1 || e.ctrlKey || e.metaKey || e.altKey;

      this.tracker.track('keydown', 'interaction', {
        key: isSpecialKey ? e.key : '[key]',
        code: e.code,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey,
        shiftKey: e.shiftKey,
        tagName: (e.target as HTMLElement)?.tagName?.toLowerCase(),
        isInput: ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName),
      });
    };

    document.addEventListener('keydown', handler, { capture: true, passive: true });
    this.cleanup = () => document.removeEventListener('keydown', handler, { capture: true });
  }

  stop(): void {
    this.cleanup?.();
    this.cleanup = null;
  }
}
