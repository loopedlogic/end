import { useMemo } from 'react';
import { useDashboardStore } from '../../store/dashboardStore';

const StatusTile = ({ label, value, detail, tone = 'teal' }) => {
  const tones = {
    teal: 'border-teal-400/20 bg-teal-400/10 text-teal-100 shadow-[0_0_60px_rgba(16,185,129,0.08)]',
    violet: 'border-violet-400/20 bg-violet-400/10 text-violet-100 shadow-[0_0_60px_rgba(139,92,246,0.08)]',
    amber: 'border-amber-400/25 bg-amber-400/10 text-amber-100 shadow-[0_0_60px_rgba(245,158,11,0.08)]',
    zinc: 'border-white/10 bg-white/[0.045] text-slate-100',
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl border p-5 backdrop-blur-xl transition hover:-translate-y-0.5 ${tones[tone]}`}>
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-current to-transparent opacity-50" />
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] opacity-70">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-[-0.03em]">{value}</p>
      <p className="mt-1 text-sm opacity-75">{detail}</p>
    </div>
  );
};

export const StatusStrip = () => {
  const iss = useDashboardStore((state) => state.iss);
  const people = useDashboardStore((state) => state.people);
  const articlesByCategory = useDashboardStore((state) => state.news.articlesByCategory);
  const latest = iss.positions.at(-1);

  const articleCount = useMemo(() => Object.values(articlesByCategory).flat().length, [articlesByCategory]);

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Dashboard status summary">
      <StatusTile
        label="Telemetry"
        value={iss.isFallback ? 'Estimate' : 'Live'}
        detail={iss.isFallback ? 'Orbital model active' : 'wheretheiss.at feed'}
        tone={iss.isFallback ? 'amber' : 'teal'}
      />
      <StatusTile
        label="ISS Speed"
        value={`${Math.round(latest?.speedKmh || latest?.velocity || 0).toLocaleString()} km/h`}
        detail={`${iss.positions.length} trajectory points`}
        tone="violet"
      />
      <StatusTile
        label="Crew"
        value={people.count ?? 0}
        detail={people.isFallback ? 'Fallback roster' : 'Open Notify live'}
        tone={people.isFallback ? 'amber' : 'teal'}
      />
      <StatusTile label="News" value={articleCount} detail="Science and technology" tone="zinc" />
    </section>
  );
};
