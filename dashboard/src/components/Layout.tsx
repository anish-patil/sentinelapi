import { NavLink, Outlet } from 'react-router';
import { DEMO } from '../api';
import { useAuth } from '../auth';
import { BUTTON, timeLeft, useNow, utcClock } from '../ui';

const LINKS: [string, string][] = [
  ['/', 'Overview'],
  ['/incidents', 'Incidents'],
  ['/blocklist', 'Blocklist'],
];

const navLink = ({ isActive }: { isActive: boolean }) =>
  `engraved block px-3 py-4 transition-colors duration-150 ${
    isActive ? 'text-legend shadow-[inset_0_-2px_0_var(--color-legend)]' : 'text-dim hover:text-legend-2'
  }`;

export function Brand() {
  return (
    <span className="engraved text-xs tracking-[0.18em] text-legend">
      Sentinel<span className="text-dim">api</span>
    </span>
  );
}

export default function Layout() {
  const { session, logout } = useAuth();
  const now = useNow();
  const left = session ? session.expiresAt - now : 0;

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-rule bg-panel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4">
          <Brand />
          <nav aria-label="Main" className="order-last -mx-3 flex w-full sm:order-none sm:mx-0 sm:w-auto">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className={navLink}>{label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4 py-2.5 sm:py-0">
            {DEMO && <span className="engraved hidden text-advisory sm:inline">Demo data</span>}
            <span className="readout hidden text-xs text-dim lg:inline">UTC {utcClock(now)}</span>
            <span
              className={`readout text-xs ${left < 120_000 ? 'text-caution-ink' : 'text-legend-2'}`}
              title={`Signed in as ${session?.username}. Your access token expires when this reaches zero.`}
            >
              <span className="engraved mr-2 text-dim">Session</span>
              {timeLeft(left)}
            </span>
            <button type="button" onClick={logout} className={BUTTON}>Sign out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
