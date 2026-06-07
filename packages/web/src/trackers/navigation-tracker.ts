import type { PulseTracker } from '@pulse-track/core';

export class NavigationTracker {
  private tracker: PulseTracker;
  private cleanups: (() => void)[] = [];

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    // Track initial page view
    this.trackPageView();

    // Track history changes (SPA navigation)
    const originalPushState = history.pushState.bind(history);
    const originalReplaceState = history.replaceState.bind(history);

    history.pushState = (...args: Parameters<typeof history.pushState>) => {
      originalPushState(...args);
      this.trackPageView();
    };

    history.replaceState = (...args: Parameters<typeof history.replaceState>) => {
      originalReplaceState(...args);
      this.trackPageView();
    };

    const popstateHandler = () => this.trackPageView();
    window.addEventListener('popstate', popstateHandler);

    this.cleanups.push(
      () => { history.pushState = originalPushState; },
      () => { history.replaceState = originalReplaceState; },
      () => window.removeEventListener('popstate', popstateHandler),
    );
  }

  private trackPageView(): void {
    this.tracker.track('pageview', 'navigation', {
      url: window.location.href,
      path: window.location.pathname,
      search: window.location.search,
      hash: window.location.hash,
      referrer: document.referrer,
      title: document.title,
    });
  }

  stop(): void {
    this.cleanups.forEach(fn => fn());
    this.cleanups = [];
  }
}
