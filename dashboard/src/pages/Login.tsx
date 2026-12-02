import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import { DEMO } from '../api';
import { useAuth } from '../auth';
import { Brand } from '../components/Layout';
import { DEMO_USER } from '../demo';
import { ApiError } from '../types';
import { BUTTON_PRIMARY, FIELD } from '../ui';

const TOKEN_SPEC: [string, string][] = [
  ['Token', 'RS256 JWT'],
  ['Lifetime', '15 minutes'],
  ['Stored', 'In memory only'],
  ['Issuer', 'sentinelapi-auth'],
];

export default function Login() {
  const { session, login } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';
  const [username, setUsername] = useState(DEMO ? DEMO_USER.username : '');
  const [password, setPassword] = useState(DEMO ? DEMO_USER.password : '');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  if (session) return <Navigate to={from} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    // same rules as auth-service, so obvious mistakes never leave the browser
    if (!/^[A-Za-z0-9_.-]{3,50}$/.test(username)) return setError('Username must be 3 to 50 letters, digits, dots, dashes or underscores.');
    if (password.length < 8 || password.length > 128) return setError('Password must be 8 to 128 characters.');
    setError('');
    setPending(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Couldn’t reach auth-service. Check that it’s running.');
      setPending(false);
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Brand />
        <h1 className="mt-8 text-2xl font-semibold tracking-[-0.01em]">Sign in</h1>
        <p className="mt-1 text-legend-2">Analyst console for SentinelAPI.</p>

        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          <label className="block">
            <span className="engraved text-dim">Username</span>
            <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className={FIELD} />
          </label>
          <label className="block">
            <span className="engraved text-dim">Password</span>
            <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={FIELD} />
          </label>
          {error && <p role="alert" className="text-[0.8125rem] text-warning-ink">{error}</p>}
          <button type="submit" disabled={pending} className={`${BUTTON_PRIMARY} h-10 w-full`}>
            {pending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <dl className="mt-8 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-1.5 border-t border-rule pt-4">
          {TOKEN_SPEC.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="engraved pt-px text-dim">{k}</dt>
              <dd className="readout text-xs text-legend-2">{v}</dd>
            </div>
          ))}
        </dl>

        {DEMO && (
          <p className="mt-6 text-[0.8125rem] text-dim">
            Demo mode runs on sample data. The demo account, <span className="readout text-legend-2">analyst</span>, is filled in for you.
          </p>
        )}
      </div>
    </div>
  );
}
