import type { PulseConfig, PulseEvent, StorageAdapter, TransportAdapter } from './types';
import { EventBus } from './event-bus';
import { Batcher } from './batcher';
import { HttpTransport } from './transport';
import { MemoryStorage } from './memory-storage';
import { generateId, generateSessionId, maskSensitiveData } from './utils';

export class PulseTracker {
  private config: Required<Omit<PulseConfig, 'beforeSend' | 'apiKey'>> & Pick<PulseConfig, 'beforeSend' | 'apiKey'>;
  private eventBus: EventBus;
  private batcher: Batcher;
  private storage: StorageAdapter;
  private sessionId: string;
  private initialized = false;

  constructor(config: PulseConfig = {}) {
    this.config = {
      endpoint: config.endpoint ?? '/api/events',
      apiKey: config.apiKey,
      batchSize: config.batchSize ?? 20,
      flushInterval: config.flushInterval ?? 5000,
      maxRetries: config.maxRetries ?? 3,
      debug: config.debug ?? false,
      privacyMode: config.privacyMode ?? 'balanced',
      maskSelectors: config.maskSelectors ?? [],
      ignoreSelectors: config.ignoreSelectors ?? [],
      sessionTimeout: config.sessionTimeout ?? 30 * 60 * 1000,
      enabled: config.enabled ?? true,
      beforeSend: config.beforeSend,
    };

    this.eventBus = new EventBus();
    this.batcher = new Batcher(
      { batchSize: this.config.batchSize, flushInterval: this.config.flushInterval, maxRetries: this.config.maxRetries },
      this.eventBus,
    );
    this.storage = new MemoryStorage();
    this.sessionId = generateSessionId();

    if (this.config.debug) {
      this.eventBus.on('*', (payload) => console.log('[Pulse]', payload));
    }
  }

  init(): void {
    if (this.initialized) return;
    if (!this.config.enabled) return;

    const transport = new HttpTransport(this.config.endpoint, this.config.apiKey);
    this.batcher.setTransport(transport);
    this.batcher.start();
    this.initialized = true;
    this.eventBus.emit('init');
  }

  setTransport(transport: TransportAdapter): void {
    this.batcher.setTransport(transport);
  }

  setStorage(storage: StorageAdapter): void {
    this.storage = storage;
  }

  track(type: string, category: PulseEvent['category'], data: Record<string, unknown> = {}, meta: Partial<PulseEvent['meta']> = {}): void {
    if (!this.config.enabled) return;

    const sanitizedData = this.config.privacyMode === 'strict'
      ? maskSensitiveData(data)
      : data;

    let event: PulseEvent = {
      id: generateId(),
      type,
      category,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      data: sanitizedData,
      meta: { ...meta },
    };

    if (this.config.beforeSend) {
      const modified = this.config.beforeSend(event);
      if (!modified) return;
      event = modified;
    }

    this.batcher.add(event);
    this.storage.save([event]);
    this.eventBus.emit('track', event);
  }

  async flush(): Promise<void> {
    await this.batcher.flush();
  }

  getSessionId(): string {
    return this.sessionId;
  }

  getEventBus(): EventBus {
    return this.eventBus;
  }

  isEnabled(): boolean {
    return this.config.enabled;
  }

  enable(): void {
    this.config.enabled = true;
  }

  disable(): void {
    this.config.enabled = false;
  }

  destroy(): void {
    this.batcher.stop();
    this.eventBus.clear();
    this.initialized = false;
    this.eventBus.emit('destroy');
  }
}
