import { useEffect, useState } from 'react';
import { api } from '../api';
import type { LiveEvent } from '../types';
import { clock, EVENT_LABEL } from '../ui';

export default function LiveFeed() {
  const [events, setEvents] = useState<LiveEvent[]>([]);

  useEffect(() => api.subscribe((e) => setEvents((prev) => [e, ...prev].slice(0, 30))), []);

  return (
    <section className="flex flex-col rounded-xl border border-line bg-panel p-4" aria-labelledby="feed-title">
      <h2 id="feed-title" className="flex items-center gap-2 text-sm font-medium">
        <span className="size-2 animate-pulse rounded-full bg-low motion-reduce:animate-none" aria-hidden />
        Live events
      </h2>
      {events.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Waiting for events…</p>
      ) : (
        <ol className="mt-3 h-60 space-y-1.5 overflow-y-auto font-mono text-xs">
          {events.map((e) => {
            const [label, tone] = EVENT_LABEL[e.type];
            return (
              <li key={e.id} className="flex gap-3">
                <time className="text-muted" dateTime={e.at}>{clock(e.at)}</time>
                <span className={`w-24 shrink-0 ${tone}`}>{label}</span>
                <span className="min-w-0 truncate">
                  {e.clientIp}
                  {e.username && <span className="text-muted"> · {e.username}</span>}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
