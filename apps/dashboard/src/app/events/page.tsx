import { EventsTable } from '@/components/events-table';
import { fetchEvents } from '@/lib/api';

export default async function EventsPage() {
  let events = null;
  try {
    events = await fetchEvents({ limit: '50' });
  } catch {
    // Server not running
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Events</h2>
      {events?.data ? (
        <EventsTable events={events.data} />
      ) : (
        <p className="text-zinc-400">No events available. Start the server and SDK to begin tracking.</p>
      )}
    </div>
  );
}
