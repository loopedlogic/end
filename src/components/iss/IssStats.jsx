import { useDashboardStore } from '../../store/dashboardStore';
import { formatCoordinate } from '../../utils/geo';
import { Card, Skeleton } from '../ui';

export const IssStats = () => {
  const positions = useDashboardStore((state) => state.iss.positions);
  const loading = useDashboardStore((state) => state.iss.loading);
  const warning = useDashboardStore((state) => state.iss.warning);
  const latest = positions.at(-1);

  const stats = latest
    ? [
        ['Latitude', formatCoordinate(latest.latitude, 'lat')],
        ['Longitude', formatCoordinate(latest.longitude, 'lon')],
        ['Nearest place', latest.place?.label || 'Unavailable'],
        ['Speed', `${latest.speedKmh.toLocaleString()} km/h`],
        ['Source', latest.source || 'dashboard'],
        ['Tracked positions', positions.length],
        ['Timestamp', new Date(latest.timestamp * 1000).toLocaleString()],
      ]
    : [];

  return (
    <Card className="p-5" aria-label="ISS details">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300/80">Telemetry register</p>
      <h2 className="mt-1 text-xl font-semibold text-white">Orbital Snapshot</h2>
      {warning ? (
        <p className="mt-3 rounded-lg border border-amber-300/25 bg-amber-300/10 px-3 py-2 text-xs font-medium text-amber-100">
          {warning}
        </p>
      ) : null}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {!latest && loading
          ? Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-16" />)
          : stats.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-white/[0.045] p-4 transition hover:border-cyan-300/20 hover:bg-cyan-300/[0.055]">
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</dt>
                <dd className="mt-2 break-words text-sm font-semibold text-white">{value}</dd>
              </div>
            ))}
      </div>
    </Card>
  );
};
