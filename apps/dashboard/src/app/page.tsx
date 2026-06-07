import { StatCard } from '@/components/stat-card';
import { EventsTable } from '@/components/events-table';
import { CategoryChart } from '@/components/category-chart';
import { fetchStats, fetchEvents } from '@/lib/api';

export default async function DashboardPage() {
  let stats = null;
  let recentEvents = null;

  try {
    [stats, recentEvents] = await Promise.all([
      fetchStats(),
      fetchEvents({ limit: '10' }),
    ]);
  } catch {
    // Server might not be running
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Overview</h2>

      {!stats ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-12 text-center">
          <p className="text-zinc-400">Connect to the Pulse server to see activity data.</p>
          <p className="text-sm text-zinc-500 mt-2">
            Start the server: <code className="bg-zinc-800 px-2 py-1 rounded">cd packages/server && pnpm dev</code>
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <StatCard title="Total Events" value={stats.data?.totalEvents?.toLocaleString() ?? 0} />
            <StatCard title="Active Sessions" value={stats.data?.uniqueSessions ?? 0} />
            <StatCard title="Event Types" value={stats.data?.topEventTypes?.length ?? 0} />
            <StatCard
              title="Top Event"
              value={stats.data?.topEventTypes?.[0]?.type ?? 'N/A'}
              subtitle={`${stats.data?.topEventTypes?.[0]?.count ?? 0} occurrences`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <CategoryChart data={stats.data?.eventsByCategory ?? []} />
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h3 className="text-sm font-medium text-zinc-400 mb-4">Top Event Types</h3>
              <div className="space-y-2">
                {stats.data?.topEventTypes?.map((t: any) => (
                  <div key={t.type} className="flex justify-between items-center">
                    <span className="font-mono text-sm">{t.type}</span>
                    <span className="text-zinc-400 text-sm">{t.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <h3 className="text-lg font-semibold mb-4">Recent Events</h3>
          <EventsTable events={recentEvents?.data ?? []} />
        </>
      )}
    </div>
  );
}
