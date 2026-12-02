import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import Annunciator from '../components/Annunciator';
import IncidentTable from '../components/IncidentTable';
import LiveFeed from '../components/LiveFeed';
import TrafficChart from '../components/TrafficChart';
import { useNow } from '../ui';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function Overview() {
  const incidents = useQuery({ queryKey: ['incidents'], queryFn: api.incidents });
  const blocks = useQuery({ queryKey: ['blocks'], queryFn: api.blocks });
  const hourly = useQuery({ queryKey: ['hourly'], queryFn: api.hourly });
  const now = useNow(15_000);

  const open = incidents.data?.filter((i) => i.status === 'open') ?? [];
  const critical = open.filter((i) => i.severity === 'critical').length;
  const headline = incidents.isPending
    ? 'Reading incidents…'
    : critical
      ? `${plural(critical, 'critical incident')} open`
      : open.length
        ? `${plural(open.length, 'incident')} open`
        : 'All clear';

  return (
    <div className="space-y-10">
      <section aria-labelledby="posture" className="space-y-5">
        <div>
          <p className="engraved text-dim">Threat posture</p>
          <h1 id="posture" className={`mt-1.5 text-2xl font-semibold tracking-[-0.01em] ${critical ? 'text-warning-ink' : 'text-legend'}`}>
            {headline}
          </h1>
          <p className="readout mt-1.5 text-xs text-dim">
            {blocks.data ? plural(blocks.data.length, 'active block') : '–'} · {hourly.data?.at(-1)?.failedLogins ?? '–'} failed logins this hour
          </p>
          {incidents.error && <p role="alert" className="mt-2 text-[0.8125rem] text-warning-ink">{incidents.error.message}</p>}
        </div>
        <Annunciator open={open} now={now} />
      </section>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <TrafficChart data={hourly.data ?? []} />
        <LiveFeed />
      </div>

      <section aria-labelledby="open-title" className="space-y-3">
        <h2 id="open-title" className="engraved text-dim">Open incidents</h2>
        {incidents.isPending ? null : open.length === 0 ? (
          <p className="text-[0.8125rem] text-dim">Nothing needs you right now. New incidents appear here as the analyzer raises them.</p>
        ) : (
          <IncidentTable incidents={open} />
        )}
      </section>
    </div>
  );
}
