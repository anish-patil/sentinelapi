import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { BUTTON, timeLeft, useNow } from '../ui';

export default function Blocklist() {
  const qc = useQueryClient();
  const now = useNow();
  const { data, isPending, error } = useQuery({ queryKey: ['blocks'], queryFn: api.blocks });
  const unblock = useMutation({ mutationFn: api.unblock, onSuccess: () => qc.invalidateQueries({ queryKey: ['blocks'] }) });
  const active = (data ?? []).filter((b) => Date.parse(b.expiresAt) > now);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold">Blocklist</h1>
        <p className="mt-1 max-w-prose text-sm text-muted">
          Blocked IPs and revoked tokens live in Redis with a time-to-live, so each one lifts on its own. The gateway checks this list on every request.
        </p>
      </div>
      {isPending ? (
        <p className="text-sm text-muted">Loading blocklist…</p>
      ) : error ? (
        <p role="alert" className="text-sm text-crit">{error.message}</p>
      ) : active.length === 0 ? (
        <p className="text-sm text-muted">Nothing is blocked right now.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {active.map((b) => (
            <li key={b.kind + b.value} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
              <span className="rounded px-2 py-0.5 font-mono text-xs text-muted ring-1 ring-line">{b.kind === 'ip' ? 'IP' : 'Token'}</span>
              <span className="min-w-0 break-all font-mono text-sm">{b.value}</span>
              <span className="text-sm text-muted">{b.reason}</span>
              <span className="ml-auto font-mono text-xs tabular-nums text-muted" title={new Date(b.expiresAt).toLocaleString()}>
                expires in {timeLeft(b.expiresAt, now)}
              </span>
              <button type="button" aria-label={`Unblock ${b.value}`} disabled={unblock.isPending} onClick={() => unblock.mutate(b)} className={BUTTON}>
                Unblock
              </button>
            </li>
          ))}
        </ul>
      )}
      {unblock.error && <p role="alert" className="text-sm text-crit">{unblock.error.message}</p>}
    </div>
  );
}
