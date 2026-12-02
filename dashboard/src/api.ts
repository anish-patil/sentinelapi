import * as demo from './demo';
import { ApiError, type Block, type HourBucket, type Incident, type LiveEvent, type LoginResult } from './types';

// Demo mode serves sample data so the console runs without the backend, e.g. as a hosted portfolio demo.
export const DEMO = import.meta.env.VITE_DEMO !== 'false';

// The access token lives only in memory: nothing in storage for an injected script to steal, at the cost of signing in again after a refresh.
export const apiAuth = { token: null as string | null, onUnauthorized: () => {} };

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(apiAuth.token ? { Authorization: `Bearer ${apiAuth.token}` } : {}) },
  });
  if (res.status === 401 && apiAuth.token) apiAuth.onUnauthorized();
  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    throw new ApiError(res.status, problem?.detail ?? `Request failed (${res.status})`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

// shortcut: /api/* is the contract the analyzer will serve; until it exists only demo mode has data behind it
export const api = {
  login: (username: string, password: string) =>
    DEMO ? demo.login(username, password)
      : call<LoginResult>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  incidents: () => (DEMO ? demo.incidents() : call<Incident[]>('/api/incidents')),
  incident: (id: number) => (DEMO ? demo.incident(id) : call<Incident>(`/api/incidents/${id}`)),
  resolve: (id: number) => (DEMO ? demo.resolve(id) : call<void>(`/api/incidents/${id}/resolve`, { method: 'POST' })),
  blocks: () => (DEMO ? demo.blocks() : call<Block[]>('/api/blocks')),
  unblock: (b: Block) =>
    DEMO ? demo.unblock(b) : call<void>(`/api/blocks/${b.kind}/${encodeURIComponent(b.value)}`, { method: 'DELETE' }),
  revoke: (jti: string) =>
    DEMO ? demo.revoke(jti) : call<void>('/api/blocks', { method: 'POST', body: JSON.stringify({ kind: 'jti', value: jti }) }),
  hourly: () => (DEMO ? demo.hourly() : call<HourBucket[]>('/api/stats/hourly')),
  // shortcut: the live feed is demo-only; the analyzer stream will need fetch-based SSE, since EventSource cannot send the bearer header
  subscribe: (onEvent: (e: LiveEvent) => void): (() => void) => (DEMO ? demo.subscribe(onEvent) : () => {}),
};
