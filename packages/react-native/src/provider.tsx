import { useEffect, useRef, type ReactNode } from 'react';
import { PulseTracker, type PulseConfig } from '@pulse-track/core';
import { AppStateTracker } from './trackers/app-state-tracker';
import { DeviceTracker } from './trackers/device-tracker';
import { AsyncStorageAdapter } from './storage/async-storage-adapter';
import { PulseRNContext } from './hooks';

export interface PulseRNProviderProps {
  config?: PulseConfig;
  children: ReactNode;
}

export function PulseRNProvider({ config, children }: PulseRNProviderProps) {
  const trackerRef = useRef<PulseTracker | null>(null);

  if (!trackerRef.current) {
    trackerRef.current = new PulseTracker(config);
    trackerRef.current.setStorage(new AsyncStorageAdapter());
  }

  useEffect(() => {
    const tracker = trackerRef.current;
    if (!tracker) return;

    tracker.init();
    const appStateTracker = new AppStateTracker(tracker);
    const deviceTracker = new DeviceTracker(tracker);

    appStateTracker.start();
    deviceTracker.trackDeviceInfo();
    const cleanupDimensions = deviceTracker.startDimensionTracking();

    return () => {
      appStateTracker.stop();
      cleanupDimensions();
      tracker.destroy();
      trackerRef.current = null;
    };
  }, []);

  return (
    <PulseRNContext.Provider value={trackerRef.current}>
      {children}
    </PulseRNContext.Provider>
  );
}
