import { useEffect, useCallback, useRef, createContext, useContext, type ReactNode } from 'react';
import { PulseTracker, type PulseConfig } from '@pulse-track/core';
import { AppStateTracker } from './trackers/app-state-tracker';
import { DeviceTracker } from './trackers/device-tracker';

const PulseRNContext = createContext<PulseTracker | null>(null);

export function usePulseRN(): PulseTracker | null {
  return useContext(PulseRNContext);
}

export function useTrack() {
  const tracker = usePulseRN();
  return useCallback(
    (type: string, data?: Record<string, unknown>) => {
      tracker?.track(type, 'custom', data ?? {});
    },
    [tracker],
  );
}

export function useTrackScreen(screenName: string) {
  const tracker = usePulseRN();

  useEffect(() => {
    tracker?.track('screen:view', 'navigation', {
      screen: screenName,
    });
  }, [screenName, tracker]);
}

export function useTrackDuration(eventName: string) {
  const tracker = usePulseRN();
  const startRef = useRef(Date.now());

  useEffect(() => {
    startRef.current = Date.now();
    return () => {
      const duration = Date.now() - startRef.current;
      tracker?.track(eventName, 'custom', { duration });
    };
  }, []);
}

export { PulseRNContext };
