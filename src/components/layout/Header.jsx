import { useDashboardStore } from '../../store/dashboardStore';

export const Header = () => {
  const lastUpdated = useDashboardStore((state) => state.iss.lastUpdated);
  const isFallback = useDashboardStore((state) => state.iss.isFallback);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060816]/82 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">ISS Intelligence</p>
          <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">Mission Operations Console</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-300">
            {lastUpdated ? `${isFallback ? 'Estimate' : 'Live'} updated ${new Date(lastUpdated).toLocaleTimeString()}` : 'Awaiting first ISS fix'}
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-semibold text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.9)]" />
            Systems nominal
          </div>
        </div>
      </div>
    </header>
  );
};
