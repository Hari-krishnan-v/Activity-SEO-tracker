import type { PulseTracker } from '@pulse-track/core';

export class ErrorTracker {
  private tracker: PulseTracker;
  private cleanups: (() => void)[] = [];

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    const errorHandler = (e: ErrorEvent) => {
      this.tracker.track('error', 'error', {
        message: e.message,
        filename: e.filename,
        lineno: e.lineno,
        colno: e.colno,
        stack: e.error?.stack?.slice(0, 500),
      });
    };

    const rejectionHandler = (e: PromiseRejectionEvent) => {
      this.tracker.track('unhandledrejection', 'error', {
        reason: String(e.reason).slice(0, 500),
        stack: e.reason?.stack?.slice(0, 500),
      });
    };

    const consoleError = console.error.bind(console);
    console.error = (...args: unknown[]) => {
      this.tracker.track('console.error', 'error', {
        args: args.map(a => String(a).slice(0, 200)),
      });
      consoleError(...args);
    };

    window.addEventListener('error', errorHandler);
    window.addEventListener('unhandledrejection', rejectionHandler);

    this.cleanups.push(
      () => window.removeEventListener('error', errorHandler),
      () => window.removeEventListener('unhandledrejection', rejectionHandler),
      () => { console.error = consoleError; },
    );
  }

  stop(): void {
    this.cleanups.forEach(fn => fn());
    this.cleanups = [];
  }
}
