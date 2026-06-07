import { fetchSessions } from '@/lib/api';

export default async function SessionsPage() {
  let sessions = null;
  try {
    sessions = await fetchSessions();
  } catch {
    // Server not running
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Sessions</h2>
      {sessions?.data?.length ? (
        <div className="space-y-3">
          {sessions.data.map((s: any) => (
            <div key={s.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              <div className="flex justify-between">
                <span className="font-mono text-sm">{s.id}</span>
                <span className="text-zinc-400 text-xs">{new Date(s.startedAt).toLocaleString()}</span>
              </div>
              {s.userAgent && <p className="text-xs text-zinc-500 mt-1 truncate">{s.userAgent}</p>}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-zinc-400">No sessions yet.</p>
      )}
    </div>
  );
}
