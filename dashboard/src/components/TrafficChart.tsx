import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { HourBucket } from '../types';

// Recharts takes colours as props, so these mirror the @theme tokens in index.css
const C = { rule: 'rgba(255,255,255,0.08)', dim: '#8a867e', bezel: '#16171a', idle: '#4f4d48', warning: '#ff5a45', legend: '#e9e6df' };
// shortcut: mirrors the analyzer's credential-stuffing rule, read it from the API once the analyzer exists
const THRESHOLD = 30;
const tick = { fill: C.dim, fontSize: 10, fontFamily: 'Martian Mono, monospace' };

export default function TrafficChart({ data }: { data: HourBucket[] }) {
  return (
    <section aria-labelledby="traffic-title" className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="traffic-title" className="engraved text-dim">Failed logins · last 24 h</h2>
        <p className="readout flex items-center gap-2 text-xs text-dim">
          <span className="inline-block h-px w-4 border-t border-dashed border-warning" aria-hidden />
          alert threshold {THRESHOLD}/h
        </p>
      </div>
      <div className="mt-3 h-56" role="img" aria-label={`Failed logins per hour over the last 24 hours. Hours at or above ${THRESHOLD} are highlighted in red.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 0, left: -26, bottom: 0 }} barCategoryGap={3}>
            <CartesianGrid stroke={C.rule} vertical={false} />
            <XAxis dataKey="hour" interval={3} tick={tick} tickLine={false} axisLine={{ stroke: C.rule }} />
            <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
            <ReferenceLine y={THRESHOLD} stroke={C.warning} strokeDasharray="3 4" strokeOpacity={0.7} />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              contentStyle={{ background: C.bezel, border: `1px solid ${C.rule}`, borderRadius: 6, fontSize: 12, fontFamily: 'Martian Mono, monospace' }}
              labelStyle={{ color: C.dim }}
              itemStyle={{ color: C.legend }}
            />
            <Bar dataKey="failedLogins" name="Failed logins" radius={[2, 2, 0, 0]} isAnimationActive={false}>
              {data.map((d) => (
                <Cell key={d.hour} fill={d.failedLogins >= THRESHOLD ? C.warning : C.idle} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
