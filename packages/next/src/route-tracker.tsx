'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { usePulse } from '@pulse-track/react';

export function PulseRouteTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { track } = usePulse();

  useEffect(() => {
    track('route:change', {
      pathname,
      search: searchParams.toString(),
      url: `${pathname}${searchParams.toString() ? `?${searchParams}` : ''}`,
    });
  }, [pathname, searchParams, track]);

  return null;
}
