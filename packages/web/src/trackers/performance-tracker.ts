import type { PulseTracker } from '@pulse-track/core';

export class PerformanceTracker {
  private tracker: PulseTracker;
  private observer: PerformanceObserver | null = null;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    if (typeof PerformanceObserver === 'undefined') return;

    try {
      this.observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'largest-contentful-paint') {
            this.tracker.track('lcp', 'performance', {
              value: Math.round(entry.startTime),
              element: (entry as any).element?.tagName,
            });
          } else if (entry.entryType === 'first-input') {
            this.tracker.track('fid', 'performance', {
              value: Math.round((entry as any).processingStart - entry.startTime),
            });
          } else if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
            this.tracker.track('cls', 'performance', {
              value: (entry as any).value,
            });
          }
        }
      });

      this.observer.observe({ type: 'largest-contentful-paint', buffered: true });
      this.observer.observe({ type: 'first-input', buffered: true });
      this.observer.observe({ type: 'layout-shift', buffered: true });
    } catch {
      // PerformanceObserver not supported for these types
    }
  }

  stop(): void {
    this.observer?.disconnect();
    this.observer = null;
  }
}
