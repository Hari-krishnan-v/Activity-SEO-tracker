import type { PulseTracker } from '@pulse-track/core';

export function createNavigationTracker(tracker: PulseTracker) {
  let currentRoute: string | undefined;

  return {
    onStateChange: (state: any) => {
      const getActiveRoute = (s: any): string | undefined => {
        if (!s?.routes) return undefined;
        const route = s.routes[s.index];
        if (route.state) return getActiveRoute(route.state);
        return route.name;
      };

      const newRoute = getActiveRoute(state);
      if (newRoute && newRoute !== currentRoute) {
        tracker.track('navigation:screen', 'navigation', {
          from: currentRoute,
          to: newRoute,
        });
        currentRoute = newRoute;
      }
    },
    getCurrentRoute: () => currentRoute,
  };
}
