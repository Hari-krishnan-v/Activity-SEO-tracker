import type { PulseEvent, StorageAdapter } from './types';

export class MemoryStorage implements StorageAdapter {
  private events: PulseEvent[] = [];

  async save(events: PulseEvent[]): Promise<void> {
    this.events.push(...events);
  }

  async load(): Promise<PulseEvent[]> {
    return [...this.events];
  }

  async clear(): Promise<void> {
    this.events = [];
  }

  async count(): Promise<number> {
    return this.events.length;
  }
}
