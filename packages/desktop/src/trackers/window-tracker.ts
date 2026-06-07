import type { PulseTracker } from '@pulse-track/core';

export class WindowTracker {
  private tracker: PulseTracker;
  private interval: ReturnType<typeof setInterval> | null = null;
  private lastWindow: string | null = null;
  private lastSwitchTime: number = Date.now();

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  async start(pollInterval = 1000): Promise<void> {
    const activeWin = await import('active-win');

    this.interval = setInterval(async () => {
      try {
        const win = await activeWin.default();
        if (!win) return;

        const windowId = `${win.owner.name}:${win.title}`;
        if (windowId !== this.lastWindow) {
          const now = Date.now();
          if (this.lastWindow) {
            this.tracker.track('window:switch', 'system', {
              from: this.lastWindow,
              to: windowId,
              duration: now - this.lastSwitchTime,
            });
          }
          this.tracker.track('window:active', 'system', {
            app: win.owner.name,
            title: win.title.slice(0, 200),
            pid: win.owner.processId,
            url: (win as any).url,
          });
          this.lastWindow = windowId;
          this.lastSwitchTime = now;
        }
      } catch {
        // Window tracking not available
      }
    }, pollInterval);
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}
