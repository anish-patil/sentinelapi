import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../api';
import {
  BUTTON,
  BUTTON_PRIMARY,
  Fuse,
  Redacted,
  SEVERITY_EDGE,
  SeverityLabel,
  StatusLamp,
  timeLeft,
  TYPE_LABEL,
  useNow,
} from '../ui';

const when = (iso: string) => new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'medium', hour12: false });

export default function IncidentDetail() {
  const id = Number(useParams().id);
  const qc = useQueryClient();
  const now = useNow();
  const incident = useQuery({ queryKey: ['incidents', id], queryFn: () => api.incident(id) });
  const blocks = useQuery({ queryKey: ['blocks'], queryFn: api.blocks });
  // any action can change the incident, the list and the blocklist, so refetch everything
  const onSuccess = () => qc.invalidateQueries();
  const resolve = useMutation({ mutationFn: () => api.resolve(id), onSuccess });
  const unblock = useMutation({ mutationFn: api.unblock, onSuccess });
  const revoke = useMutation({ mutationFn: api.revoke, onSuccess });

  if (incident.isPending) return <p className="text-[0.8125rem] text-dim">Loading incident…</p>;
  if (incident.error)
    return (
      <div role="alert" className="space-y-2">
        <p className="text-warning-ink">{incident.error.message}</p>
        <Link to="/incidents" className="engraved text-advisory hover:underline">Back to incidents</Link>
      </div>
    );

  const i = incident.data;
  const open = i.status === 'open';
  const ipBlock = blocks.data?.find((b) => b.kind === 'ip' && b.value === i.sourceIp);
  const tokenRevoked = blocks.data?.some((b) => b.kind === 'jti' && b.value === i.tokenId);
  const busy = resolve.isPending || unblock.isPending || revoke.isPending;
  const failed = resolve.error ?? unblock.error ?? revoke.error;

  const facts: [string, ReactNode][] = [
    ['Source IP', (
      <div className="space-y-2">
        <span className="readout">{i.sourceIp}</span>
        {ipBlock && (
          <>
            <Fuse expiresAt={ipBlock.expiresAt} ttlSeconds={ipBlock.ttlSeconds} now={now} />
            <p className="readout text-xs text-dim">Blocked · {timeLeft(Date.parse(ipBlock.expiresAt) - now)} left</p>
          </>
        )}
      </div>
    )],
    ['Account', i.username ? <span className="readout">{i.username}</span> : 'Several accounts'],
    ['Token', i.tokenId ? <Redacted value={i.tokenId} /> : <span className="text-dim">None</span>],
    ['Events', <span className="readout">{i.eventCount.toLocaleString()}</span>],
    ['First seen', <span className="readout text-xs">{when(i.firstSeen)}</span>],
    ['Last seen', <span className="readout text-xs">{when(i.lastSeen)}</span>],
    ['Auto response', i.action],
  ];

  return (
    <div className="space-y-8">
      <Link to="/incidents" className="engraved text-dim transition-colors hover:text-legend-2">← Incidents</Link>

      <header className="pl-4" style={{ borderLeft: `3px solid ${open ? SEVERITY_EDGE[i.severity] : 'var(--color-rule-strong)'}` }}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <SeverityLabel severity={i.severity} />
          <StatusLamp status={i.status} />
        </div>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.01em]">#{i.id} {TYPE_LABEL[i.type]}</h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-10">
          <section aria-labelledby="brief-title">
            <h2 id="brief-title" className="engraved text-dim">AI brief</h2>
            <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-legend">{i.summary}</p>
            <p className="readout mt-4 text-xs text-dim">llama3.1:8b via Spring AI · rules decided, the model only explains</p>
          </section>

          <section aria-labelledby="response-title">
            <h2 id="response-title" className="engraved text-dim">Response</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {open && (
                <button type="button" disabled={busy} onClick={() => resolve.mutate()} className={BUTTON_PRIMARY}>
                  Mark resolved
                </button>
              )}
              {i.tokenId && !tokenRevoked && open && (
                <button type="button" disabled={busy} onClick={() => revoke.mutate(i.tokenId!)} className={BUTTON}>
                  Revoke token
                </button>
              )}
              {ipBlock && (
                <button type="button" disabled={busy} onClick={() => unblock.mutate(ipBlock)} className={BUTTON}>
                  Unblock {i.sourceIp}
                </button>
              )}
              {i.tokenId && tokenRevoked && <span className="engraved text-dim">Token on denylist</span>}
              {!open && !ipBlock && <span className="text-[0.8125rem] text-dim">Resolved. Nothing left to do.</span>}
            </div>
            {failed && <p role="alert" className="mt-3 text-[0.8125rem] text-warning-ink">{failed.message}</p>}
          </section>
        </div>

        <dl className="grid h-fit grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 gap-y-3.5 rounded-md border border-rule bg-bezel p-4 text-[0.8125rem]">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="engraved pt-0.5 text-dim">{label}</dt>
              <dd className="min-w-0 text-legend">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
