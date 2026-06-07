import type { PulseEvent, StorageAdapter } from '@pulse-track/core';

const STORAGE_KEY = '@pulse-track/events';

export class AsyncStorageAdapter implements StorageAdapter {
  private storage: any;

  constructor() {
    try {
      this.storage = require('@react-native-async-storage/async-storage').default;
    } catch {
      console.warn('[Pulse RN] AsyncStorage not available, using in-memory fallback');
      this.storage = null;
    }
  }

  async save(events: PulseEvent[]): Promise<void> {
    if (!this.storage) return;
    const existing = await this.load();
    const all = [...existing, ...events];
    await this.storage.setItem(STORAGE_KEY, JSON.stringify(all));
  }

  async load(): Promise<PulseEvent[]> {
    if (!this.storage) return [];
    const raw = await this.storage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  async clear(): Promise<void> {
    if (!this.storage) return;
    await this.storage.removeItem(STORAGE_KEY);
  }

  async count(): Promise<number> {
    const events = await this.load();
    return events.length;
  }
}
