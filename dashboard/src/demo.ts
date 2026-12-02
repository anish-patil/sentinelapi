import { ApiError, type Block, type HourBucket, type Incident, type LiveEvent, type LoginResult } from './types';

// Sample data shaped like the analyzer's API. IPs come from the documentation ranges (RFC 5737), never real hosts.
const wait = (ms = 250) => new Promise<void>((r) => setTimeout(r, ms));
const t0 = Date.now();
const at = (minutes: number) => new Date(t0 + minutes * 60_000).toISOString();

export const DEMO_USER = { username: 'analyst', password: 'sentinel-demo' };

let incidentRows: Incident[] = [
  {
    id: 17, type: 'CREDENTIAL_STUFFING', severity: 'critical', status: 'open', sourceIp: '203.0.113.7',
    username: null, tokenId: null, eventCount: 38, firstSeen: at(-14), lastSeen: at(-13), action: 'IP blocked for 1 hour',
    summary: 'In one minute a single IP (203.0.113.7) made 38 failed logins across 12 accounts using a scripted client (python-requests). The pattern matches credential stuffing with a leaked password list. The IP was blocked for an hour and no login succeeded. Consider asking the targeted users to change any reused passwords.',
  },
  {
    id: 16, type: 'JWT_REPLAY', severity: 'high', status: 'open', sourceIp: '198.51.100.23',
    username: 'priya.s', tokenId: '5f1c9e2a-7b4d-4c1e-9a0f-3d2b8e6c1a47', eventCount: 4, firstSeen: at(-9), lastSeen: at(-8),
    action: 'Token revoked',
    summary: "The same access token was used from two IPs on different networks within 40 seconds, which one person can't do. This points to a stolen token being replayed. The token was revoked, so the attacker's copy stops working while priya.s's other sessions are unaffected. Ask the user to sign in again and check the device the token came from.",
  },
  {
    id: 15, type: 'TOKEN_TAMPERING', severity: 'high', status: 'resolved', sourceIp: '192.0.2.44',
    username: 'admin', tokenId: null, eventCount: 6, firstSeen: at(-95), lastSeen: at(-93), action: 'Requests rejected: invalid signature',
    summary: 'Six requests from 192.0.2.44 carried tokens whose payload had been edited to claim the admin user. The signatures did not match the content, so the gateway rejected every one before it reached a service. No data was exposed and the IP shows no other activity today.',
  },
  {
    id: 14, type: 'RATE_ANOMALY', severity: 'medium', status: 'resolved', sourceIp: '203.0.113.90',
    username: null, tokenId: null, eventCount: 1240, firstSeen: at(-180), lastSeen: at(-170), action: 'IP rate-limited for 10 min',
    summary: '203.0.113.90 sent 1,240 requests to /api/accounts in ten minutes, about 40 times its usual rate, mostly paging through results. It looks like scraping or a runaway script. The IP was rate-limited for 10 minutes and traffic returned to normal afterwards.',
  },
  {
    id: 13, type: 'CREDENTIAL_STUFFING', severity: 'high', status: 'resolved', sourceIp: '198.51.100.77',
    username: 'rahul.k', tokenId: 'a83d0b6e-12c9-4f5a-8e7d-6b1f0c2e9d34', eventCount: 52, firstSeen: at(-320), lastSeen: at(-318),
    action: 'IP blocked for 24 hours, token revoked',
    summary: "198.51.100.77 tried 52 logins against 30 accounts in two minutes, a password-spray pattern. One login, for rahul.k, succeeded, so that session's token was revoked and the IP blocked for a day. The user should reset their password, since it is likely reused from a breached site.",
  },
  {
    id: 12, type: 'RATE_ANOMALY', severity: 'low', status: 'resolved', sourceIp: '192.0.2.10',
    username: null, tokenId: null, eventCount: 310, firstSeen: at(-600), lastSeen: at(-590), action: 'Logged only',
    summary: 'An internal monitoring host (192.0.2.10) polled the health endpoint 310 times in ten minutes after a configuration change. Nothing needed blocking. Raising the rule threshold for this host would stop the alert repeating.',
  },
];

let blockRows: Block[] = [
  { kind: 'ip', value: '203.0.113.7', reason: 'Credential stuffing (incident #17)', expiresAt: at(46), ttlSeconds: 3600 },
  { kind: 'jti', value: '5f1c9e2a-7b4d-4c1e-9a0f-3d2b8e6c1a47', reason: 'Token replay (incident #16)', expiresAt: at(6), ttlSeconds: 900 },
  { kind: 'ip', value: '198.51.100.77', reason: 'Credential stuffing (incident #13)', expiresAt: at(1120), ttlSeconds: 86_400 },
];

export async function login(username: string, password: string): Promise<LoginResult> {
  await wait(400);
  if (username !== DEMO_USER.username || password !== DEMO_USER.password) throw new ApiError(401, 'Invalid username or password');
  return { accessToken: 'demo-token', expiresIn: 900 };
}

export async function incidents(): Promise<Incident[]> {
  await wait();
  return incidentRows.map((i) => ({ ...i }));
}

export async function incident(id: number): Promise<Incident> {
  await wait();
  const found = incidentRows.find((i) => i.id === id);
  if (!found) throw new ApiError(404, `Incident ${id} not found`);
  return { ...found };
}

export async function resolve(id: number): Promise<void> {
  await wait();
  incidentRows = incidentRows.map((i) => (i.id === id ? { ...i, status: 'resolved' } : i));
}

export async function blocks(): Promise<Block[]> {
  await wait();
  return blockRows.filter((b) => Date.parse(b.expiresAt) > Date.now());
}

export async function unblock(target: Block): Promise<void> {
  await wait();
  blockRows = blockRows.filter((b) => !(b.kind === target.kind && b.value === target.value));
}

export async function revoke(jti: string): Promise<void> {
  await wait();
  if (!blockRows.some((b) => b.kind === 'jti' && b.value === jti))
    blockRows = [...blockRows, { kind: 'jti', value: jti, reason: 'Revoked by analyst', expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(), ttlSeconds: 900 }];
}

export async function hourly(): Promise<HourBucket[]> {
  await wait();
  const hour = new Date(t0).getHours();
  return Array.from({ length: 24 }, (_, i) => {
    const ago = 23 - i;
    const noise = (i * 7919) % 13; // fixed pattern instead of Math.random, so the chart is stable between reloads
    return {
      hour: `${String((hour - ago + 24) % 24).padStart(2, '0')}:00`,
      failedLogins: 6 + noise + (ago === 0 ? 38 : ago === 5 ? 52 : 0),
      blocked: (noise % 3) + (ago === 0 ? 12 : ago === 3 ? 24 : ago === 5 ? 18 : 0),
    };
  });
}

const users = ['priya.s', 'rahul.k', 'meera.j', 'arjun.m', 'sana.q', 'dev.t', 'kabir.n', 'isha.r'];
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];
let seq = 0;

// Attacks arrive in bursts from one source, so the tape shows what grouping is for.
export function subscribe(onEvent: (e: LiveEvent) => void): () => void {
  let burst = { left: 0, ip: '', type: 'LOGIN_FAILURE' as LiveEvent['type'] };
  const timer = setInterval(() => {
    if (burst.left === 0 && Math.random() < 0.18)
      burst = { left: 3 + Math.floor(Math.random() * 6), ip: pick(['203.0.113.7', '198.51.100.23', '192.0.2.44']), type: pick(['LOGIN_FAILURE', 'LOGIN_FAILURE', 'REQUEST_BLOCKED', 'TOKEN_REJECTED'] as const) };
    const attacking = burst.left > 0;
    if (attacking) burst.left--;
    seq++;
    onEvent({
      id: `ev-${seq}`,
      type: attacking ? burst.type : pick(['LOGIN_SUCCESS', 'LOGIN_SUCCESS', 'LOGIN_SUCCESS', 'LOGIN_FAILURE'] as const),
      username: pick(users),
      clientIp: attacking ? burst.ip : `10.0.${seq % 4}.${10 + ((seq * 37) % 200)}`,
      at: new Date().toISOString(),
    });
  }, 1400);
  return () => clearInterval(timer);
}
