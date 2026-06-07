import type { PulseTracker } from '@pulse-track/core';

export class TouchTracker {
  private tracker: PulseTracker;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  trackTouch(event: string, data: { x: number; y: number; target?: string }): void {
    this.tracker.track(`touch:${event}`, 'interaction', data);
  }

  createPanResponderHandlers() {
    return {
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (_: any, gestureState: any) => {
        this.trackTouch('start', { x: gestureState.x0, y: gestureState.y0 });
      },
      onPanResponderRelease: (_: any, gestureState: any) => {
        this.trackTouch('end', {
          x: gestureState.moveX,
          y: gestureState.moveY,
        });
      },
    };
  }
}
