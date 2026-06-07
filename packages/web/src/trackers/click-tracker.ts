import type { PulseTracker } from '@pulse-track/core';

export class ClickTracker {
  private tracker: PulseTracker;
  private cleanup: (() => void) | null = null;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      this.tracker.track('click', 'interaction', {
        x: e.clientX,
        y: e.clientY,
        button: e.button,
        tagName: target.tagName.toLowerCase(),
        id: target.id || undefined,
        className: target.className?.toString().slice(0, 100) || undefined,
        text: target.textContent?.slice(0, 50) || undefined,
        href: (target as HTMLAnchorElement).href || undefined,
      });
    };

    document.addEventListener('click', handler, { capture: true, passive: true });
    this.cleanup = () => document.removeEventListener('click', handler, { capture: true });
  }

  stop(): void {
    this.cleanup?.();
    this.cleanup = null;
  }
}
