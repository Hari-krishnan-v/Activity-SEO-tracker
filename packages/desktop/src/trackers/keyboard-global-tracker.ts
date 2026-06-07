import type { PulseTracker } from '@pulse-track/core';

export class KeyboardGlobalTracker {
  private tracker: PulseTracker;
  private listener: any = null;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    try {
      const { GlobalKeyboardListener } = require('node-global-key-listener');
      this.listener = new GlobalKeyboardListener();

      this.listener.addListener((e: any) => {
        if (e.state === 'DOWN') {
          this.tracker.track('key:global', 'interaction', {
            key: e.name,
            rawKey: e.rawKey?.name,
            state: e.state,
          });
        }
      });
    } catch {
      console.warn('[Pulse Desktop] Global keyboard listener not available');
    }
  }

  stop(): void {
    if (this.listener) {
      this.listener.kill();
      this.listener = null;
    }
  }
}
