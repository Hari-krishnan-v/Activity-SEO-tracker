'use client';

import { PulseProvider, type PulseProviderProps } from '@pulse-track/react';

export function PulseNextProvider({ children, config }: PulseProviderProps) {
  return <PulseProvider config={config}>{children}</PulseProvider>;
}
