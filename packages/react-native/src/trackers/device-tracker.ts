import type { PulseTracker } from '@pulse-track/core';
import { Platform, Dimensions } from 'react-native';

export class DeviceTracker {
  private tracker: PulseTracker;

  constructor(tracker: PulseTracker) {
    this.tracker = tracker;
  }

  trackDeviceInfo(): void {
    const { width, height } = Dimensions.get('window');

    this.tracker.track('device:info', 'system', {
      platform: Platform.OS,
      version: Platform.Version,
      screenWidth: width,
      screenHeight: height,
      isTV: Platform.isTV,
    });
  }

  startDimensionTracking(): () => void {
    const handler = ({ window }: { window: { width: number; height: number } }) => {
      this.tracker.track('device:orientation', 'system', {
        width: window.width,
        height: window.height,
        orientation: window.width > window.height ? 'landscape' : 'portrait',
      });
    };

    const subscription = Dimensions.addEventListener('change', handler);
    return () => subscription.remove();
  }
}
