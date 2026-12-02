import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api';
import IncidentTable from '../components/IncidentTable';
import type { Incident, Severity } from '../types';
import { FIELD } from '../ui';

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
    <div className="space-y-5">
      <h1 className="text-xl font-semibold">Incidents</h1>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">
          <span className="text-muted">Severity</span>
          <select id="severity" value={severity} onChange={(e) => setSeverity(e.target.value as Severity | 'all')} className={FIELD}>
            <option value="all">All</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="text-muted">Status</span>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value as Incident['status'] | 'all')} className={FIELD}>
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>
        <label className="min-w-0 flex-1 text-sm sm:max-w-xs">
          <span className="text-muted">IP or username</span>
          <input id="search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="203.0.113.7" className={FIELD} />
        </label>
      </div>
      {isPending ? (
        <p className="text-sm text-muted">Loading incidents…</p>
      ) : error ? (
        <p role="alert" className="text-sm text-crit">{error.message}</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted">No incidents match these filters.</p>
      ) : (
        <IncidentTable incidents={shown} />
      )}
    </div>
  );
}
