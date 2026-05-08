import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useDashboardStore } from '../../store/dashboardStore';
import { Card, Skeleton } from '../ui';

const TelemetryTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-cyan-300/25 bg-slate-950/95 px-4 py-3 shadow-[0_0_40px_rgba(34,211,238,0.18)] backdrop-blur-xl">
      <p className="text-xs uppercase tracking-[0.2em] text-cyan-200/70">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{Number(payload[0].value).toLocaleString()} km/h</p>
    </div>
  );
};

export const SpeedChart = () => {
  const data = useDashboardStore((state) => state.iss.speedHistory);
  const loading = useDashboardStore((state) => state.iss.loading);

  return (
    <Card className="overflow-hidden p-5" aria-label="ISS speed line chart">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/80">Velocity telemetry</p>
          <h2 className="mt-1 text-xl font-semibold text-white">ISS Speed History</h2>
          <p className="mt-1 text-sm text-slate-400">Calculated with the Haversine formula between tracked points.</p>
        </div>
        <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200">Live curve</span>
      </div>
      <div className="mt-4 h-72">
        {data.length === 0 && loading ? (
          <Skeleton className="h-full" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="speedStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 9" stroke="rgba(148,163,184,0.14)" />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#94a3b8' }} minTickGap={24} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} width={70} domain={['auto', 'auto']} axisLine={false} tickLine={false} />
              <Tooltip content={<TelemetryTooltip />} />
              <Line
                type="monotone"
                dataKey="speed"
                stroke="url(#speedStroke)"
                strokeWidth={4}
                dot={{ r: 3, strokeWidth: 2, fill: '#060816', stroke: '#22d3ee' }}
                activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2, fill: '#22d3ee' }}
                animationDuration={900}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};
