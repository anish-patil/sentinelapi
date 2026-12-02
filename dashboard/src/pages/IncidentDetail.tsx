import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../api';
import { BUTTON, SeverityBadge, StatusBadge, timeLeft, TYPE_LABEL, useNow } from '../ui';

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

  if (incident.isPending) return <p className="text-sm text-muted">Loading incident…</p>;
  if (incident.error)
    return (
      <div role="alert" className="space-y-2 text-sm">
        <p className="text-crit">{incident.error.message}</p>
        <Link to="/incidents" className="text-accent">Back to incidents</Link>
      </div>
    );

  const i = incident.data;
  const ipBlock = blocks.data?.find((b) => b.kind === 'ip' && b.value === i.sourceIp);
  const tokenRevoked = blocks.data?.some((b) => b.kind === 'jti' && b.value === i.tokenId);
  const busy = resolve.isPending || unblock.isPending || revoke.isPending;
  const failed = resolve.error ?? unblock.error ?? revoke.error;

  const facts: [string, ReactNode][] = [
    ['Source IP', <span className="font-mono">{i.sourceIp}</span>],
    ['Account', i.username ?? 'Several accounts'],
    ['Token ID', i.tokenId ? <span className="break-all font-mono">{i.tokenId}</span> : 'None'],
    ['Events', i.eventCount.toLocaleString()],
    ['First seen', new Date(i.firstSeen).toLocaleString()],
    ['Last seen', new Date(i.lastSeen).toLocaleString()],
    ['Automatic action', i.action],
  ];

  return (
    <div className="space-y-6">
      <Link to="/incidents" className="text-sm text-muted hover:text-fg">← Incidents</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold">#{i.id} {TYPE_LABEL[i.type]}</h1>
        <SeverityBadge severity={i.severity} />
        <StatusBadge status={i.status} />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="rounded-xl border border-line bg-panel p-5 lg:col-span-3" aria-labelledby="summary-title">
          <h2 id="summary-title" className="text-sm font-medium">AI summary</h2>
          <p className="mt-2 leading-relaxed">{i.summary}</p>
          <p className="mt-4 text-xs text-muted">
            Written by a local LLM (Ollama, llama3.1:8b) through Spring AI. Detection rules made the decision; the summary only explains it.
          </p>
        </section>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-xl border border-line p-5 text-sm lg:col-span-2">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="space-y-3" aria-labelledby="actions-title">
        <h2 id="actions-title" className="text-sm font-medium">Response</h2>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {ipBlock && (
            <button type="button" disabled={busy} onClick={() => unblock.mutate(ipBlock)} className={BUTTON}>
              Unblock {i.sourceIp} <span className="text-muted">({timeLeft(ipBlock.expiresAt, now)} left)</span>
            </button>
          )}
          {i.tokenId && tokenRevoked && <span className="text-muted">Token is on the denylist</span>}
          {i.tokenId && !tokenRevoked && i.status === 'open' && (
            <button type="button" disabled={busy} onClick={() => revoke.mutate(i.tokenId!)} className={BUTTON}>Revoke token</button>
          )}
          {i.status === 'open' && (
            <button type="button" disabled={busy} onClick={() => resolve.mutate()} className={`${BUTTON} border-accent text-accent`}>
              Mark resolved
            </button>
          )}
          {!ipBlock && !i.tokenId && i.status === 'resolved' && <span className="text-muted">No action needed.</span>}
        </div>
        {failed && <p role="alert" className="text-sm text-crit">{failed.message}</p>}
      </section>
    </div>
  );
}
