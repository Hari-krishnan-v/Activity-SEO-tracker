import { type ReactNode, type MouseEvent, createElement } from 'react';
import { usePulse } from './hooks';

export interface TrackClickProps {
  event: string;
  data?: Record<string, unknown>;
  children: ReactNode;
  as?: 'div' | 'span' | 'button' | 'a' | 'section';
}

export function TrackClick({ event, data, children, as: tag = 'div' }: TrackClickProps) {
  const { track } = usePulse();

  const handleClick = (e: MouseEvent) => {
    track(event, {
      ...data,
      x: e.clientX,
      y: e.clientY,
    });
  };

  return createElement(tag, { onClick: handleClick }, children);
}

export interface TrackViewProps {
  event: string;
  data?: Record<string, unknown>;
  children: ReactNode;
}

export function TrackView({ event, data, children }: TrackViewProps) {
  const { track } = usePulse();

  const ref = (node: HTMLDivElement | null) => {
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          track(event, data);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(node);
  };

  return <div ref={ref}>{children}</div>;
}
