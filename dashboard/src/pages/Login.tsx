import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import { DEMO } from '../api';
import { useAuth } from '../auth';
import { Brand } from '../components/Layout';
import { DEMO_USER } from '../demo';
import { ApiError } from '../types';
import { FIELD } from '../ui';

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
      setError(err instanceof ApiError ? err.message : 'Could not reach the server. Check that auth-service is running.');
      setPending(false);
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <form onSubmit={submit} noValidate className="w-full max-w-sm space-y-5 rounded-xl border border-line bg-panel p-6">
        <div>
          <Brand />
          <h1 className="mt-3 text-xl font-semibold">Sign in to the console</h1>
          <p className="mt-1 text-sm text-muted">You get a 15-minute RS256 token from auth-service, held in memory only.</p>
        </div>
        <label className="block text-sm">
          <span className="text-muted">Username</span>
          <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className={FIELD} />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Password</span>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={FIELD} />
        </label>
        {error && <p role="alert" className="text-sm text-crit">{error}</p>}
        <button type="submit" disabled={pending} className="w-full rounded-md bg-accent px-4 py-2 font-medium text-bg disabled:opacity-60">
          {pending ? 'Signing in…' : 'Sign in'}
        </button>
        {DEMO && (
          <p className="text-xs text-muted">
            Demo mode runs on sample data. The demo account (<span className="font-mono">analyst</span> /{' '}
            <span className="font-mono">sentinel-demo</span>) is filled in for you.
          </p>
        )}
      </form>
    </div>
  );
}
