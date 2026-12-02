import { useEffect, useState } from 'react';
import type { Incident, IncidentType, LiveEvent, Severity } from './types';

export const TYPE_LABEL: Record<IncidentType, string> = {
  CREDENTIAL_STUFFING: 'Credential stuffing',
  JWT_REPLAY: 'Token replay',
  TOKEN_TAMPERING: 'Token tampering',
  RATE_ANOMALY: 'Rate anomaly',
};

export const TYPE_SHORT: Record<IncidentType, string> = {
  CREDENTIAL_STUFFING: 'Cred stuffing',
  JWT_REPLAY: 'Token replay',
  TOKEN_TAMPERING: 'Tampering',
  RATE_ANOMALY: 'Rate',
};

export const SEVERITY_RANK: Severity[] = ['critical', 'high', 'medium', 'low'];

// cockpit convention: warning = act now, caution = watch, advisory = information
export const SEVERITY_INK: Record<Severity, string> = {
  critical: 'text-warning-ink',
  high: 'text-caution-ink',
  medium: 'text-legend-2',
  low: 'text-advisory',
};

export const SEVERITY_EDGE: Record<Severity, string> = {
  critical: 'var(--color-warning)',
  high: 'var(--color-caution)',
  medium: 'color-mix(in srgb, var(--color-caution) 45%, transparent)',
  low: 'var(--color-advisory)',
};

export const EVENT_STYLE: Record<LiveEvent['type'], [string, string]> = {
  LOGIN_SUCCESS: ['Login ok', 'text-nominal'],
  LOGIN_FAILURE: ['Login failed', 'text-caution-ink'],
  REQUEST_BLOCKED: ['Blocked', 'text-warning-ink'],
  TOKEN_REJECTED: ['Bad token', 'text-warning-ink'],
};

const PRESS =
  'transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100';
export const BUTTON = `inline-flex h-9 items-center justify-center gap-2 rounded-md border border-rule-strong px-3 text-[0.8125rem] font-medium text-legend hover:bg-bezel-hi ${PRESS}`;
export const BUTTON_PRIMARY = `inline-flex h-9 items-center justify-center gap-2 rounded-md bg-legend px-4 text-[0.8125rem] font-semibold text-panel hover:bg-white ${PRESS}`;
// 16px on phones so iOS doesn't zoom into the field
export const FIELD = 'mt-1.5 block h-10 w-full rounded-md border border-rule bg-well px-3 text-base text-legend placeholder:text-off sm:text-sm';

export function SeverityLabel({ severity }: { severity: Severity }) {
  return <span className={`engraved ${SEVERITY_INK[severity]}`}>{severity}</span>;
}

export function StatusLamp({ status }: { status: Incident['status'] }) {
  const open = status === 'open';
  return (
    <span className={`engraved inline-flex items-center gap-1.5 ${open ? 'text-legend' : 'text-dim'}`}>
      <span className={`size-1.5 rounded-full ${open ? 'bg-caution' : 'bg-off'}`} aria-hidden />
      {open ? 'Open' : 'Resolved'}
    </span>
  );
}

/** A TTL drawn as a fuse burning down: full when the block starts, empty when Redis drops the key. */
export function Fuse({ expiresAt, ttlSeconds, now }: { expiresAt: string; ttlSeconds: number; now: number }) {
  const left = Math.max(0, Date.parse(expiresAt) - now) / (ttlSeconds * 1000);
  return (
    <div className="h-[3px] overflow-hidden rounded-full bg-rule" aria-hidden>
      <div
        className="h-full origin-left rounded-full bg-legend-2 transition-transform duration-1000 ease-linear"
        style={{ transform: `scaleX(${Math.min(1, left)})` }}
      />
    </div>
  );
}

/** Token IDs are bearer-adjacent secrets, so they stay masked until the analyst asks. */
export function Redacted({ value }: { value: string }) {
  const [shown, setShown] = useState(false);
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className="readout break-all">{shown ? value : `${value.slice(0, 8)}••••••••`}</span>
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        className="engraved text-advisory hover:underline"
        aria-label={shown ? 'Hide token ID' : 'Show full token ID'}
      >
        {shown ? 'Hide' : 'Show'}
      </button>
    </span>
  );
}

export function Segmented<T extends string>(props: {
  legend: string;
  name: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="engraved text-dim">{props.legend}</legend>
      <div className="mt-1.5 flex w-fit max-w-full overflow-x-auto rounded-md border border-rule bg-well p-0.5">
        {props.options.map(([value, label]) => (
          <label key={value}>
            <input
              type="radio"
              name={props.name}
              value={value}
              checked={props.value === value}
              onChange={() => props.onChange(value)}
              className="peer sr-only"
            />
            <span className="block whitespace-nowrap rounded-[4px] px-3 py-2 text-[0.8125rem] text-dim transition-colors duration-150 hover:text-legend-2 peer-checked:bg-bezel-hi peer-checked:text-legend peer-focus-visible:outline-2 peer-focus-visible:outline-advisory">
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

export function timeAgo(iso: string, now: number) {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export function timeLeft(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const mmss = `${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  return h ? `${h}:${mmss}` : mmss;
}

export const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour12: false });
export const utcClock = (ms: number) => new Date(ms).toISOString().slice(11, 19);
