import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api';
import IncidentTable from '../components/IncidentTable';
import type { Incident, Severity } from '../types';
import { FIELD, Segmented } from '../ui';

export default function Incidents() {
  const { data, isPending, error } = useQuery({ queryKey: ['incidents'], queryFn: api.incidents });
  const [severity, setSeverity] = useState<Severity | 'all'>('all');
  const [status, setStatus] = useState<Incident['status'] | 'all'>('all');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const shown = (data ?? []).filter(
    (i) =>
      (severity === 'all' || i.severity === severity) &&
      (status === 'all' || i.status === status) &&
      (!q || i.sourceIp.includes(q) || (i.username ?? '').toLowerCase().includes(q)),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.01em]">Incidents</h1>
        <p className="readout mt-1.5 text-xs text-dim">
          {data ? `${shown.length} of ${data.length} shown` : '–'}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <Segmented
          legend="Severity"
          name="severity"
          value={severity}
          onChange={setSeverity}
          options={[['all', 'All'], ['critical', 'Critical'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']]}
        />
        <Segmented
          legend="Status"
          name="status"
          value={status}
          onChange={setStatus}
          options={[['all', 'All'], ['open', 'Open'], ['resolved', 'Resolved']]}
        />
        <label className="w-full sm:w-64">
          <span className="engraved text-dim">IP or username</span>
          <input id="search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="203.0.113.7" className={FIELD} />
        </label>
      </div>
      {isPending ? (
        <p className="text-[0.8125rem] text-dim">Loading incidents…</p>
      ) : error ? (
        <p role="alert" className="text-[0.8125rem] text-warning-ink">{error.message}</p>
      ) : shown.length === 0 ? (
        <p className="text-[0.8125rem] text-dim">No incidents match these filters.</p>
      ) : (
        <IncidentTable incidents={shown} />
      )}
    </div>
  );
}
