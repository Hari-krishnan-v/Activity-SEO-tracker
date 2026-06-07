import type { PulseTracker } from '@pulse-track/core';
import { powerMonitor } from 'electron';

export class IdleTracker {
  private tracker: PulseTracker;
  private interval: ReturnType<typeof setInterval> | null = null;
  private idleThreshold: number;
  private wasIdle = false;

  constructor(tracker: PulseTracker, idleThreshold = 300) {
    this.tracker = tracker;
    this.idleThreshold = idleThreshold;
  }

  start(): void {
    this.interval = setInterval(() => {
      const idleTime = powerMonitor.getSystemIdleTime();
      const isIdle = idleTime >= this.idleThreshold;

      if (isIdle && !this.wasIdle) {
        this.tracker.track('idle:start', 'system', { idleTime });
        this.wasIdle = true;
      } else if (!isIdle && this.wasIdle) {
        this.tracker.track('idle:end', 'system', { idleTime });
        this.wasIdle = false;
      }
    }, 10000);
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}
