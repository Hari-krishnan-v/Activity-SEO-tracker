'use client';

import { useState, useEffect } from 'react';
import { EventsTable } from '@/components/events-table';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export default function LivePage() {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/events?limit=20`);
        const data = await res.json();
        if (data.data) setEvents(data.data);
      } catch {
        // Server not available
      }
    };

    poll();
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <h2 className="text-2xl font-bold">Live View</h2>
        <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
      </div>
      {events.length > 0 ? (
        <EventsTable events={events} />
      ) : (
        <p className="text-zinc-400">Waiting for events...</p>
      )}
    </div>
  );
}
