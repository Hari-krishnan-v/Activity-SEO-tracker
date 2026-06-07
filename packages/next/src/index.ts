export { PulseNextProvider } from './provider';
export { PulseRouteTracker } from './route-tracker';
export { PulseScript } from './script';
export type { PulseScriptProps } from './script';

// Re-export React hooks for convenience
export {
  usePulse,
  useTrackPageView,
  useTrackEvent,
  useTrackClick,
  useTrackMount,
  useTrackDuration,
} from '@pulse-track/react';
