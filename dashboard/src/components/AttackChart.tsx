import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { HourBucket } from '../types';

// Recharts takes colours as props, so these mirror the @theme tokens in index.css
const C = { grid: '#223040', muted: '#8a99a8', panel: '#121922', crit: '#f0605a', accent: '#6ea8fe' };

export default function AttackChart({ data }: { data: HourBucket[] }) {
  return (
    <section className="rounded-xl border border-line bg-panel p-4 lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium">Last 24 hours</h2>
        <p className="flex gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-crit" aria-hidden />Failed logins</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-accent" aria-hidden />Blocked requests</span>
        </p>
      </div>
      <div className="mt-3 h-60" role="img" aria-label="Failed logins and blocked requests per hour over the last 24 hours">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke={C.grid} vertical={false} />
            <XAxis dataKey="hour" interval={3} tick={{ fill: C.muted, fontSize: 11 }} tickLine={false} axisLine={{ stroke: C.grid }} />
            <YAxis allowDecimals={false} tick={{ fill: C.muted, fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ background: C.panel, border: `1px solid ${C.grid}`, borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: C.muted }}
            />
            <Area type="monotone" dataKey="failedLogins" name="Failed logins" stroke={C.crit} fill={C.crit} fillOpacity={0.15} strokeWidth={2} />
            <Area type="monotone" dataKey="blocked" name="Blocked requests" stroke={C.accent} fill={C.accent} fillOpacity={0.15} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
