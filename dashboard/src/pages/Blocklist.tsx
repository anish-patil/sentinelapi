import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { BUTTON, Fuse, timeLeft, useNow } from '../ui';

export default function Blocklist() {
  const qc = useQueryClient();
  const now = useNow();
  const { data, isPending, error } = useQuery({ queryKey: ['blocks'], queryFn: api.blocks });
  const unblock = useMutation({ mutationFn: api.unblock, onSuccess: () => qc.invalidateQueries({ queryKey: ['blocks'] }) });
  const active = (data ?? []).filter((b) => Date.parse(b.expiresAt) > now);
  const ips = active.filter((b) => b.kind === 'ip').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.01em]">Blocklist</h1>
        <p className="mt-1.5 max-w-[65ch] text-legend-2">
          Blocked IPs and revoked tokens live in Redis with a time to live, so each block lifts on its own. The gateway checks this list on every request.
        </p>
        {data && <p className="readout mt-2 text-xs text-dim">{ips} IP · {active.length - ips} token</p>}
      </div>

      {isPending ? (
        <p className="text-[0.8125rem] text-dim">Loading blocklist…</p>
      ) : error ? (
        <p role="alert" className="text-[0.8125rem] text-warning-ink">{error.message}</p>
      ) : active.length === 0 ? (
        <p className="text-[0.8125rem] text-dim">Nothing is blocked. Blocks appear here when the analyzer acts on an incident.</p>
      ) : (
        <ul className="border-t border-rule">
          {active.map((b) => (
            <li
              key={b.kind + b.value}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 border-b border-rule py-4 sm:grid-cols-[3.5rem_minmax(0,1fr)_11rem_auto]"
            >
              <span className="engraved hidden text-dim sm:block">{b.kind === 'ip' ? 'IP' : 'Token'}</span>
              <div className="min-w-0">
                <p className="readout truncate text-[0.8125rem] text-legend" title={b.value}>{b.value}</p>
                <p className="mt-0.5 text-[0.8125rem] text-dim">{b.reason}</p>
              </div>
              <div className="col-span-2 row-start-2 space-y-1.5 sm:col-span-1 sm:row-start-auto">
                <p className="readout text-xs text-legend-2">{timeLeft(Date.parse(b.expiresAt) - now)} left</p>
                <Fuse expiresAt={b.expiresAt} ttlSeconds={b.ttlSeconds} now={now} />
              </div>
              <button
                type="button"
                aria-label={`Unblock ${b.value}`}
                disabled={unblock.isPending}
                onClick={() => unblock.mutate(b)}
                className={`${BUTTON} col-start-2 row-start-1 sm:col-start-auto sm:row-start-auto`}
              >
                Unblock
              </button>
            </li>
          ))}
        </ul>
      )}
      {unblock.error && <p role="alert" className="text-[0.8125rem] text-warning-ink">{unblock.error.message}</p>}
    </div>
  );
}
