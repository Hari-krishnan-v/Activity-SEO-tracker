import { useCallback, useEffect, useRef } from 'react';
import { usePulseContext } from './context';

export function usePulse() {
  const pulse = usePulseContext();

  const track = useCallback(
    (type: string, data?: Record<string, unknown>) => {
      pulse?.track(type, data);
    },
    [pulse],
  );

  return { pulse, track };
}

export function useTrackPageView(pageName?: string) {
  const { track } = usePulse();

  useEffect(() => {
    track('pageview:react', {
      page: pageName ?? window.location.pathname,
      url: window.location.href,
    });
  }, [pageName, track]);
}

export function useTrackEvent() {
  const { track } = usePulse();
  return track;
}

export function useTrackClick(eventName: string, data?: Record<string, unknown>) {
  const { track } = usePulse();
  return useCallback(() => {
    track(eventName, data);
  }, [track, eventName, data]);
}

export function useTrackMount(eventName: string, data?: Record<string, unknown>) {
  const { track } = usePulse();

  useEffect(() => {
    track(eventName, data);
  }, []);
}

export function useTrackDuration(eventName: string, data?: Record<string, unknown>) {
  const { track } = usePulse();
  const startRef = useRef(Date.now());

  useEffect(() => {
    startRef.current = Date.now();

    return () => {
      const duration = Date.now() - startRef.current;
      track(eventName, { ...data, duration });
    };
  }, []);
}
