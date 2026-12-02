import { Link } from 'react-router';
import type { Incident } from '../types';
import { SeverityBadge, StatusBadge, timeAgo, TYPE_LABEL, useNow } from '../ui';

export default function IncidentTable({ incidents }: { incidents: Incident[] }) {
  const now = useNow(30_000);
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[640px] text-left text-sm [&_td]:px-4 [&_td]:py-2.5 [&_th]:px-4 [&_th]:py-2">
        <thead className="bg-panel text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="font-medium">Incident</th>
            <th className="font-medium">Severity</th>
            <th className="font-medium">Status</th>
            <th className="font-medium">Source IP</th>
            <th className="text-right font-medium">Events</th>
            <th className="font-medium">Last seen</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {incidents.map((i) => (
            <tr key={i.id} className="hover:bg-panel/60">
              <td>
                <Link to={`/incidents/${i.id}`} className="font-medium hover:text-accent">
                  #{i.id} {TYPE_LABEL[i.type]}
                </Link>
              </td>
              <td><SeverityBadge severity={i.severity} /></td>
              <td><StatusBadge status={i.status} /></td>
              <td className="font-mono text-xs">{i.sourceIp}</td>
              <td className="text-right font-mono tabular-nums">{i.eventCount.toLocaleString()}</td>
              <td className="text-muted">{timeAgo(i.lastSeen, now)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
