import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { PulseWeb, type WebSDKConfig } from '@pulse-track/web';

const PulseContext = createContext<PulseWeb | null>(null);

export interface PulseProviderProps {
  config?: WebSDKConfig;
  children: ReactNode;
}

export function PulseProvider({ config, children }: PulseProviderProps) {
  const pulseRef = useRef<PulseWeb | null>(null);

  if (!pulseRef.current) {
    pulseRef.current = new PulseWeb(config);
  }

  useEffect(() => {
    const pulse = pulseRef.current;
    if (!pulse) return;
    pulse.init();

    return () => {
      pulse.destroy();
      pulseRef.current = null;
    };
  }, []);

  return (
    <PulseContext.Provider value={pulseRef.current}>
      {children}
    </PulseContext.Provider>
  );
}

export function usePulseContext(): PulseWeb | null {
  return useContext(PulseContext);
}
