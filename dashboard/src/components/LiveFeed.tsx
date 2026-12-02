import { useEffect, useState } from 'react';
import { api, DEMO } from '../api';
import type { LiveEvent } from '../types';
import { clock, EVENT_STYLE } from '../ui';

export interface TapeRow extends LiveEvent {
  count: number;
  users: string[];
}

/** The same signal from the same source again becomes one line with a counter, not a wall of duplicates. */
export function pushEvent(rows: TapeRow[], e: LiveEvent, max = 40): TapeRow[] {
  const top = rows[0];
  if (top && top.type === e.type && top.clientIp === e.clientIp) {
    const users = e.username && !top.users.includes(e.username) ? [...top.users, e.username] : top.users;
    return [{ ...top, id: e.id, at: e.at, count: top.count + 1, users }, ...rows.slice(1)];
  }
  return [{ ...e, count: 1, users: e.username ? [e.username] : [] }, ...rows].slice(0, max);
}

export default function LiveFeed() {
  const [rows, setRows] = useState<TapeRow[]>([]);

  useEffect(() => api.subscribe((e) => setRows((r) => pushEvent(r, e))), []);

  return (
    <section aria-labelledby="tape-title" className="flex min-w-0 flex-col">
      <div className="flex items-baseline justify-between">
        <h2 id="tape-title" className="engraved text-dim">Live tape</h2>
        {DEMO ? (
          <span className="engraved flex items-center gap-1.5 text-nominal">
            <span className="size-1.5 rounded-full bg-nominal motion-safe:animate-pulse" aria-hidden />
            Receiving
          </span>
        ) : (
          <span className="engraved text-dim">Not connected</span>
        )}
      </div>
      <div className="mt-3 h-56 overflow-y-auto rounded-md border border-rule bg-well">
        {rows.length === 0 ? (
          <p className="p-3 text-[0.8125rem] text-dim">
            {DEMO ? 'Waiting for the first event…' : 'The live stream arrives with the analyzer service.'}
          </p>
        ) : (
          // subgrid keeps the columns aligned across rows while each column sizes to its widest entry
          <ol className="readout grid grid-cols-[auto_auto_minmax(0,1fr)_auto] gap-x-2.5 text-xs">
            {rows.map((r) => {
              const [label, tone] = EVENT_STYLE[r.type];
              return (
                <li key={r.id} className="col-span-4 grid grid-cols-subgrid border-b border-rule px-3 py-1.5 motion-safe:animate-flash">
                  <time className="text-dim" dateTime={r.at}>{clock(r.at)}</time>
                  <span className={`whitespace-nowrap ${tone}`}>{label}</span>
                  <span className="truncate text-legend-2">
                    {r.clientIp}
                    <span className="text-dim"> {r.users.length > 1 ? `${r.users.length} accounts` : r.users[0]}</span>
                  </span>
                  <span className="text-right text-legend">{r.count > 1 ? `×${r.count}` : ''}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
