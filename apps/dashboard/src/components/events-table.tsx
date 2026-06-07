interface Event {
  id: string;
  type: string;
  category: string;
  timestamp: number;
  sessionId: string;
  data: Record<string, unknown>;
}

export function EventsTable({ events }: { events: Event[] }) {
  return (
    <div className="rounded-xl border border-zinc-800 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-zinc-900">
          <tr>
            <th className="text-left p-3 text-zinc-400 font-medium">Type</th>
            <th className="text-left p-3 text-zinc-400 font-medium">Category</th>
            <th className="text-left p-3 text-zinc-400 font-medium">Session</th>
            <th className="text-left p-3 text-zinc-400 font-medium">Time</th>
            <th className="text-left p-3 text-zinc-400 font-medium">Data</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {events.map((event) => (
            <tr key={event.id} className="hover:bg-zinc-900/50">
              <td className="p-3 font-mono text-xs">{event.type}</td>
              <td className="p-3">
                <span className="px-2 py-0.5 rounded-full text-xs bg-zinc-800">{event.category}</span>
              </td>
              <td className="p-3 font-mono text-xs text-zinc-500">{event.sessionId.slice(0, 12)}...</td>
              <td className="p-3 text-zinc-400 text-xs">{new Date(event.timestamp).toLocaleString()}</td>
              <td className="p-3 font-mono text-xs text-zinc-500 max-w-xs truncate">
                {JSON.stringify(event.data).slice(0, 80)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
