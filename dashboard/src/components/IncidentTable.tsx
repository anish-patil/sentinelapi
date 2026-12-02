import { Link } from 'react-router';
import type { Incident } from '../types';
import { SEVERITY_EDGE, SeverityLabel, StatusLamp, timeAgo, TYPE_LABEL, useNow } from '../ui';

const TH = 'engraved border-b border-rule px-4 pb-2 font-semibold text-dim';
const TD = 'border-b border-rule px-4 py-3';

export default function IncidentTable({ incidents }: { incidents: Incident[] }) {
  const now = useNow(30_000);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            <th className={TH}>Incident</th>
            <th className={TH}>Severity</th>
            <th className={TH}>Status</th>
            <th className={TH}>Source</th>
            <th className={`${TH} text-right`}>Events</th>
            <th className={TH}>Last seen</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((i) => {
            const open = i.status === 'open';
            return (
              <tr key={i.id} className="transition-colors duration-150 hover:bg-bezel">
                {/* the hazard edge only burns for live threats; resolved incidents go quiet */}
                <td className={TD} style={{ borderLeft: `3px solid ${open ? SEVERITY_EDGE[i.severity] : 'var(--color-rule-strong)'}` }}>
                  <Link to={`/incidents/${i.id}`} className={`font-semibold hover:underline ${open ? 'text-legend' : 'text-legend-2'}`}>
                    #{i.id} {TYPE_LABEL[i.type]}
                  </Link>
                  <p className="readout mt-0.5 text-xs text-dim">{i.username ?? 'several accounts'}</p>
                </td>
                <td className={TD}><SeverityLabel severity={i.severity} /></td>
                <td className={TD}><StatusLamp status={i.status} /></td>
                <td className={`${TD} readout text-xs text-legend-2`}>{i.sourceIp}</td>
                <td className={`${TD} readout text-right text-xs text-legend`}>{i.eventCount.toLocaleString()}</td>
                <td className={`${TD} text-[0.8125rem] text-dim`}>{timeAgo(i.lastSeen, now)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
