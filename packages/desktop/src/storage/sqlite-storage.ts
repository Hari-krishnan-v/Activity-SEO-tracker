import type { PulseEvent, StorageAdapter } from '@pulse-track/core';
import Database from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';

export class SQLiteStorage implements StorageAdapter {
  private db: Database.Database;

  constructor(dbPath?: string) {
    const defaultPath = path.join(app.getPath('userData'), 'pulse-events.db');
    this.db = new Database(dbPath ?? defaultPath);
    this.init();
  }

  private init(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        category TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        sessionId TEXT NOT NULL,
        userId TEXT,
        organizationId TEXT,
        data TEXT NOT NULL,
        meta TEXT NOT NULL,
        synced INTEGER DEFAULT 0
      )
    `);
    this.db.exec('CREATE INDEX IF NOT EXISTS idx_events_synced ON events(synced)');
    this.db.exec('CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp)');
  }

  async save(events: PulseEvent[]): Promise<void> {
    const insert = this.db.prepare(`
      INSERT OR IGNORE INTO events (id, type, category, timestamp, sessionId, userId, organizationId, data, meta)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const tx = this.db.transaction((evts: PulseEvent[]) => {
      for (const e of evts) {
        insert.run(e.id, e.type, e.category, e.timestamp, e.sessionId, e.userId ?? null, e.organizationId ?? null, JSON.stringify(e.data), JSON.stringify(e.meta));
      }
    });

    tx(events);
  }

  async load(): Promise<PulseEvent[]> {
    const rows = this.db.prepare('SELECT * FROM events WHERE synced = 0 ORDER BY timestamp ASC LIMIT 500').all() as any[];
    return rows.map((r) => ({
      id: r.id,
      type: r.type,
      category: r.category,
      timestamp: r.timestamp,
      sessionId: r.sessionId,
      userId: r.userId,
      organizationId: r.organizationId,
      data: JSON.parse(r.data),
      meta: JSON.parse(r.meta),
    }));
  }

  async clear(): Promise<void> {
    this.db.prepare('DELETE FROM events WHERE synced = 1').run();
  }

  async count(): Promise<number> {
    const row = this.db.prepare('SELECT COUNT(*) as count FROM events WHERE synced = 0').get() as any;
    return row.count;
  }

  markSynced(ids: string[]): void {
    const update = this.db.prepare('UPDATE events SET synced = 1 WHERE id = ?');
    const tx = this.db.transaction((eventIds: string[]) => {
      for (const id of eventIds) {
        update.run(id);
      }
    });
    tx(ids);
  }
}
