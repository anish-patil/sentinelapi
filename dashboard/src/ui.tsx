import { useEffect, useState } from 'react';
import type { Incident, IncidentType, LiveEvent, Severity } from './types';

export const TYPE_LABEL: Record<IncidentType, string> = {
  CREDENTIAL_STUFFING: 'Credential stuffing',
  JWT_REPLAY: 'Token replay',
  TOKEN_TAMPERING: 'Token tampering',
  RATE_ANOMALY: 'Rate anomaly',
};

export const EVENT_LABEL: Record<LiveEvent['type'], [string, string]> = {
  LOGIN_SUCCESS: ['Login ok', 'text-low'],
  LOGIN_FAILURE: ['Login failed', 'text-high'],
  REQUEST_BLOCKED: ['Blocked', 'text-crit'],
  TOKEN_REJECTED: ['Bad token', 'text-crit'],
};

export const FIELD = 'mt-1 block w-full rounded-md border border-line bg-bg px-3 py-2 text-sm text-fg';
export const BUTTON = 'rounded-md border border-line px-3 py-1.5 text-sm hover:bg-panel disabled:opacity-50';

const SEVERITY_TONE: Record<Severity, string> = {
  critical: 'text-crit bg-crit/10 ring-crit/40',
  high: 'text-high bg-high/10 ring-high/40',
  medium: 'text-med bg-med/10 ring-med/40',
  low: 'text-low bg-low/10 ring-low/40',
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${SEVERITY_TONE[severity]}`}>
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: Incident['status'] }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${status === 'open' ? 'text-fg' : 'text-muted'}`}>
      <span className={`size-1.5 rounded-full ${status === 'open' ? 'bg-high' : 'bg-muted'}`} aria-hidden />
      {status === 'open' ? 'Open' : 'Resolved'}
    </span>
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

export function timeLeft(iso: string, now: number) {
  const s = Math.max(0, Math.round((Date.parse(iso) - now) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m ${String(s % 60).padStart(2, '0')}s`;
}

export const clock = (iso: string) => new Date(iso).toLocaleTimeString([], { hour12: false });
