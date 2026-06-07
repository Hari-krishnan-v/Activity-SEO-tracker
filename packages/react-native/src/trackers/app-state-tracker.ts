import type { PulseTracker } from '@pulse-track/core';
import { AppState, type AppStateStatus } from 'react-native';

export class AppStateTracker {
  private tracker: PulseTracker;
  private subscription: any = null;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  start(): void {
    this.subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      this.tracker.track('app:state', 'system', {
        state,
        timestamp: Date.now(),
      });
    });
  }

  stop(): void {
    this.subscription?.remove();
    this.subscription = null;
  }
}
