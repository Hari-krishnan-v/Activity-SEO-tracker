import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pulse Dashboard',
  description: 'Activity tracking dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        <div className="flex min-h-screen">
          <aside className="w-64 border-r border-zinc-800 p-6">
            <h1 className="text-xl font-bold mb-8">Pulse</h1>
            <nav className="space-y-2">
              <a href="/" className="block px-3 py-2 rounded-md hover:bg-zinc-800 text-sm">
                Overview
              </a>
              <a href="/events" className="block px-3 py-2 rounded-md hover:bg-zinc-800 text-sm">
                Events
              </a>
              <a href="/sessions" className="block px-3 py-2 rounded-md hover:bg-zinc-800 text-sm">
                Sessions
              </a>
              <a href="/live" className="block px-3 py-2 rounded-md hover:bg-zinc-800 text-sm">
                Live View
              </a>
            </nav>
          </aside>
          <main className="flex-1 p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
