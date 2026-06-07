export type EventCategory = 'interaction' | 'navigation' | 'performance' | 'system' | 'error' | 'custom';

export interface PulseEvent {
  id: string;
  type: string;
  category: EventCategory;
  timestamp: number;
  sessionId: string;
  userId?: string;
  organizationId?: string;
  data: Record<string, unknown>;
  meta: EventMeta;
}

export interface EventMeta {
  url?: string;
  userAgent?: string;
  screenWidth?: number;
  screenHeight?: number;
  platform?: string;
  appVersion?: string;
  [key: string]: unknown;
}

export interface PulseConfig {
  endpoint?: string;
  apiKey?: string;
  batchSize?: number;
  flushInterval?: number;
  maxRetries?: number;
  debug?: boolean;
  privacyMode?: 'strict' | 'balanced' | 'permissive';
  maskSelectors?: string[];
  ignoreSelectors?: string[];
  sessionTimeout?: number;
  enabled?: boolean;
  beforeSend?: (event: PulseEvent) => PulseEvent | null;
}

export interface StorageAdapter {
  save(events: PulseEvent[]): Promise<void>;
  load(): Promise<PulseEvent[]>;
  clear(): Promise<void>;
  count(): Promise<number>;
}

export interface TransportAdapter {
  send(events: PulseEvent[]): Promise<boolean>;
}
