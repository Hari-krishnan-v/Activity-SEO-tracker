import type { PulseTracker } from '@pulse-track/core';

export class CopyPasteTracker {
  private tracker: PulseTracker;
  private cleanups: (() => void)[] = [];

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    const copyHandler = () => {
      this.tracker.track('copy', 'interaction', {
        selection: window.getSelection()?.toString().slice(0, 50) || '',
      });
    };

    const pasteHandler = () => {
      this.tracker.track('paste', 'interaction', {});
    };

    document.addEventListener('copy', copyHandler);
    document.addEventListener('paste', pasteHandler);

    this.cleanups.push(
      () => document.removeEventListener('copy', copyHandler),
      () => document.removeEventListener('paste', pasteHandler),
    );
  }

  stop(): void {
    this.cleanups.forEach(fn => fn());
    this.cleanups = [];
  }
}
