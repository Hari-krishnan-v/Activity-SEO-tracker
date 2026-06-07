import type { PulseTracker } from '@pulse-track/core';
import * as os from 'os';

export class SystemTracker {
  private tracker: PulseTracker;
  private interval: ReturnType<typeof setInterval> | null = null;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(pollInterval = 30000): void {
    const trackSystem = () => {
      const cpus = os.cpus();
      const totalMem = os.totalmem();
      const freeMem = os.freemem();

      this.tracker.track('system:info', 'system', {
        cpuModel: cpus[0]?.model,
        cpuCount: cpus.length,
        memoryTotal: Math.round(totalMem / 1024 / 1024),
        memoryFree: Math.round(freeMem / 1024 / 1024),
        memoryUsage: Math.round(((totalMem - freeMem) / totalMem) * 100),
        platform: os.platform(),
        hostname: os.hostname(),
        uptime: Math.round(os.uptime()),
        loadAvg: os.loadavg(),
      });
    };

    trackSystem();
    this.interval = setInterval(trackSystem, pollInterval);
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}
