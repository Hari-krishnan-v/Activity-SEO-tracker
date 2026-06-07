import type { PulseEvent, TransportAdapter } from './types';
import { EventBus } from './event-bus';

export interface BatcherConfig {
  batchSize: number;
  flushInterval: number;
  maxRetries: number;
}

export class Batcher {
  private queue: PulseEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private config: BatcherConfig;
  private transport: TransportAdapter | null = null;
  private eventBus: EventBus;

  constructor(config: Partial<BatcherConfig> = {}, eventBus: EventBus) {
    this.config = {
      batchSize: config.batchSize ?? 20,
      flushInterval: config.flushInterval ?? 5000,
      maxRetries: config.maxRetries ?? 3,
    };
    this.eventBus = eventBus;
  }

  setTransport(transport: TransportAdapter): void {
    this.transport = transport;
  }

  add(event: PulseEvent): void {
    this.queue.push(event);
    if (this.queue.length >= this.config.batchSize) {
      this.flush();
    }
  }

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.flush(), this.config.flushInterval);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return;
    const batch = this.queue.splice(0, this.config.batchSize);

    if (!this.transport) {
      this.eventBus.emit('flush:failed', { reason: 'no transport', events: batch });
      this.queue.unshift(...batch);
      return;
    }

    let retries = 0;
    while (retries < this.config.maxRetries) {
      try {
        const success = await this.transport.send(batch);
        if (success) {
          this.eventBus.emit('flush:success', { count: batch.length });
          return;
        }
      } catch {
        // retry
      }
      retries++;
      await new Promise(r => setTimeout(r, Math.min(1000 * 2 ** retries, 10000)));
    }

    this.eventBus.emit('flush:failed', { reason: 'max retries', events: batch });
    this.queue.unshift(...batch);
  }

  getQueueSize(): number {
    return this.queue.length;
  }
}
