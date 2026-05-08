import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GlobeScene } from './GlobeScene';
import { useDashboardStore } from '../../store/dashboardStore';
import { formatCoordinate } from '../../utils/geo';
import { Button } from '../ui';

const MotionHeading = motion.h1;

const Count = ({ label, value, detail }) => (
  <div className="rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-[0_20px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl">
    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-cyan-200/70">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    <p className="mt-1 text-sm text-slate-400">{detail}</p>
  </div>
);

export const MissionHero = () => {
  const [utc, setUtc] = useState(() => new Date());
  const iss = useDashboardStore((state) => state.iss);
  const people = useDashboardStore((state) => state.people);
  const news = useDashboardStore((state) => state.news);
  const refreshIss = useDashboardStore((state) => state.refreshIss);
  const latest = iss.positions.at(-1);

  const articleCount = useMemo(() => Object.values(news.articlesByCategory).flat().length, [news.articlesByCategory]);

  useEffect(() => {
    const interval = window.setInterval(() => setUtc(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#070b1b] shadow-[0_40px_140px_rgba(0,0,0,0.55)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.20),transparent_32%),radial-gradient(circle_at_72%_28%,rgba(139,92,246,0.22),transparent_34%),linear-gradient(135deg,rgba(15,23,42,0.95),rgba(6,8,22,0.92))]" />
      <div className="mission-grid absolute inset-0 opacity-35" />
      <div className="starscape absolute inset-0 opacity-70" />

      <div className="relative grid min-h-[580px] gap-8 p-5 sm:p-7 lg:grid-cols-[0.86fr_1.14fr] lg:p-8">
        <div className="z-10 flex flex-col justify-between gap-8">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.95)]" />
                {iss.isFallback ? 'Telemetry Estimate' : 'Live Signal'}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                UTC {utc.toLocaleTimeString('en-GB', { timeZone: 'UTC' })}
              </span>
            </div>

            <MotionHeading
              className="mt-8 max-w-3xl text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl xl:text-7xl"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              Mission Control Intelligence Platform
            </MotionHeading>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              Real-time orbital telemetry, crew status, global trajectory intelligence, and mission news fused into one operational command surface.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Count
              label="Latitude"
              value={latest ? formatCoordinate(latest.latitude, 'lat') : 'Acquiring'}
              detail={latest?.place?.region || 'Low Earth orbit'}
            />
            <Count
              label="Velocity"
              value={`${Math.round(latest?.speedKmh || latest?.velocity || 0).toLocaleString()}`}
              detail="km/h orbital speed"
            />
            <Count label="Intel Feed" value={articleCount} detail={`${people.count ?? 0} crew tracked`} />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button className="shadow-[0_0_36px_rgba(34,211,238,0.25)]" onClick={() => refreshIss()} disabled={iss.loading}>
              {iss.loading ? 'Syncing Telemetry' : 'Sync Telemetry'}
            </Button>
            <a
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/40 hover:bg-cyan-300/10 focus:outline-none focus:ring-2 focus:ring-cyan-300"
              href="#news"
            >
              Review Intelligence Feed
            </a>
          </div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden rounded-[24px] border border-white/10 bg-black/20">
          <div className="absolute left-5 top-5 z-10 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 backdrop-blur-xl">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-cyan-100/80">Orbital region</p>
            <p className="mt-1 text-sm font-semibold text-white">{latest?.place?.label || 'Acquiring orbital region'}</p>
          </div>
          <div className="absolute bottom-5 right-5 z-10 rounded-lg border border-purple-300/20 bg-purple-300/10 px-4 py-3 text-right backdrop-blur-xl">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-purple-100/80">Signal pulse</p>
            <p className="mt-1 text-sm font-semibold text-white">{iss.isFallback ? 'Model-assisted' : 'Live telemetry'}</p>
          </div>
          <GlobeScene positions={iss.positions} />
        </div>
      </div>
    </section>
  );
};
