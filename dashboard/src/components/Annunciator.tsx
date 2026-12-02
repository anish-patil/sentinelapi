import { Link } from 'react-router';
import type { Incident, IncidentType, Severity } from '../types';
import { SEVERITY_RANK, timeAgo, TYPE_SHORT } from '../ui';

const TYPES: IncidentType[] = ['CREDENTIAL_STUFFING', 'JWT_REPLAY', 'TOKEN_TAMPERING', 'RATE_ANOMALY'];

const LAMP: Record<Severity, [cell: string, ink: string]> = {
  critical: ['border-warning bg-warning/15', 'text-warning-ink'],
  high: ['border-caution bg-caution/12', 'text-caution-ink'],
  medium: ['border-caution/50 bg-caution/8', 'text-caution-ink'],
  low: ['border-advisory/60 bg-advisory/8', 'text-advisory'],
};

/** One lamp per attack class, like a cockpit caution panel: dark when clear, lit by the worst open incident. */
export default function Annunciator({ open, now }: { open: Incident[]; now: number }) {
  return (
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-4" aria-label="Attack classes">
      {TYPES.map((type) => {
        const lit = open
          .filter((i) => i.type === type)
          .sort((a, b) => SEVERITY_RANK.indexOf(a.severity) - SEVERITY_RANK.indexOf(b.severity) || Date.parse(b.lastSeen) - Date.parse(a.lastSeen));
        const worst = lit[0];

        if (!worst)
          return (
            <li key={type} className="rounded-md border border-rule bg-bezel px-3.5 py-3">
              <p className="engraved text-dim">{TYPE_SHORT[type]}</p>
              <p className="readout mt-2 text-xl text-off">0</p>
              <p className="engraved mt-1.5 text-dim">Clear</p>
            </li>
          );

        const [cell, ink] = LAMP[worst.severity];
        return (
          <li key={type}>
            <Link
              to={`/incidents/${worst.id}`}
              className={`block rounded-md border px-3.5 py-3 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] ${cell}`}
            >
              <p className={`engraved ${ink}`}>{TYPE_SHORT[type]}</p>
              <p className="readout mt-2 text-xl text-legend">
                {lit.length}
                <span className={`ml-2 text-xs ${ink}`}>open</span>
              </p>
              <p className="readout mt-1.5 truncate text-xs text-legend-2">
                {worst.sourceIp} · {timeAgo(worst.lastSeen, now)}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
