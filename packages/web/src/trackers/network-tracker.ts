import type { PulseTracker } from '@pulse-track/core';

export class NetworkTracker {
  private tracker: PulseTracker;
  private cleanups: (() => void)[] = [];

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    this.interceptFetch();
    this.interceptXHR();
  }

  private interceptFetch(): void {
    const originalFetch = window.fetch.bind(window);

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const method = init?.method ?? 'GET';
      const start = performance.now();

      try {
        const response = await originalFetch(input, init);
        this.tracker.track('fetch', 'performance', {
          url: url.slice(0, 200),
          method,
          status: response.status,
          duration: Math.round(performance.now() - start),
        });
        return response;
      } catch (error) {
        this.tracker.track('fetch', 'error', {
          url: url.slice(0, 200),
          method,
          error: String(error).slice(0, 200),
          duration: Math.round(performance.now() - start),
        });
        throw error;
      }
    };

    this.cleanups.push(() => { window.fetch = originalFetch; });
  }

  private interceptXHR(): void {
    const originalOpen = XMLHttpRequest.prototype.open;
    const tracker = this.tracker;

    XMLHttpRequest.prototype.open = function(method: string, url: string | URL, ...rest: unknown[]) {
      const start = performance.now();

      this.addEventListener('loadend', function() {
        tracker.track('xhr', 'performance', {
          url: String(url).slice(0, 200),
          method,
          status: this.status,
          duration: Math.round(performance.now() - start),
        });
      });

      return (originalOpen as Function).call(this, method, url, ...rest);
    };

    this.cleanups.push(() => { XMLHttpRequest.prototype.open = originalOpen; });
  }

  stop(): void {
    this.cleanups.forEach(fn => fn());
    this.cleanups = [];
  }
}
