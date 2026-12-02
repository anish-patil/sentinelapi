import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import AttackChart from '../components/AttackChart';
import IncidentTable from '../components/IncidentTable';
import LiveFeed from '../components/LiveFeed';

export default function Overview() {
  const incidents = useQuery({ queryKey: ['incidents'], queryFn: api.incidents });
  const blocks = useQuery({ queryKey: ['blocks'], queryFn: api.blocks });
  const hourly = useQuery({ queryKey: ['hourly'], queryFn: api.hourly });
  const open = incidents.data?.filter((i) => i.status === 'open');

  const stats = [
    { label: 'Open incidents', value: open?.length },
    { label: 'Critical and open', value: open?.filter((i) => i.severity === 'critical').length, tone: 'text-crit' },
    { label: 'Active blocks', value: blocks.data?.length },
    { label: 'Failed logins this hour', value: hourly.data?.at(-1)?.failedLogins },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Overview</h1>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-panel p-4">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className={`mt-1 font-mono text-2xl tabular-nums ${s.value ? (s.tone ?? '') : ''}`}>{s.value ?? '–'}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 lg:grid-cols-3">
        <AttackChart data={hourly.data ?? []} />
        <LiveFeed />
      </div>
      <section className="space-y-3">
        <h2 className="text-sm font-medium">Open incidents</h2>
        {incidents.error ? (
          <p role="alert" className="text-sm text-crit">{incidents.error.message}</p>
        ) : open?.length === 0 ? (
          <p className="text-sm text-muted">Nothing open. New incidents appear here as the analyzer raises them.</p>
        ) : (
          <IncidentTable incidents={open ?? []} />
        )}
      </section>
    </div>
  );
}
