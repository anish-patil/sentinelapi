import { NavLink, Outlet } from 'react-router';
import { DEMO } from '../api';
import { useAuth } from '../auth';
import { BUTTON } from '../ui';

const navLink = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm ${isActive ? 'bg-panel text-fg' : 'text-muted hover:text-fg'}`;

export function Brand() {
  return (
    <span className="font-mono text-sm font-medium tracking-widest">
      SENTINEL<span className="text-accent">API</span>
    </span>
  );
}

export default function Layout() {
  const { session, logout } = useAuth();
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Brand />
          <nav aria-label="Main" className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
            <NavLink to="/" end className={navLink}>Overview</NavLink>
            <NavLink to="/incidents" className={navLink}>Incidents</NavLink>
            <NavLink to="/blocklist" className={navLink}>Blocklist</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            {DEMO && <span className="rounded bg-med/10 px-2 py-0.5 font-mono text-xs text-med">demo data</span>}
            <span className="hidden text-muted sm:inline">{session?.username}</span>
            <button type="button" onClick={logout} className={BUTTON}>Sign out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
