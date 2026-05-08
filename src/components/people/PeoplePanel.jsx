import { useDashboardStore } from '../../store/dashboardStore';
import { Button, Card, RetryState, Skeleton } from '../ui';

export const PeoplePanel = () => {
  const { count, people, loading, error, isFallback, source, warning } = useDashboardStore((state) => state.people);
  const refreshPeople = useDashboardStore((state) => state.refreshPeople);

  return (
    <Card className="p-5" aria-label="People in space">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300/80">Crew manifest</p>
          <h2 className="mt-1 text-xl font-semibold text-white">People In Space</h2>
          <p className="text-sm text-slate-400">
            {count ?? '...'} astronauts currently reported{source ? ` from ${source}` : ''}.
          </p>
        </div>
        <Button onClick={() => refreshPeople()} disabled={loading} variant="secondary" aria-label="Refresh people in space">
          {loading ? 'Loading' : 'Refresh'}
        </Button>
      </div>

      {isFallback && warning ? (
        <p className="mt-4 rounded-lg border border-amber-300/25 bg-amber-300/10 px-3 py-2 text-xs text-amber-100">
          {warning}
        </p>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {loading && people.length === 0
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-16" />)
          : null}
        {error && people.length === 0 ? <RetryState title="Astronaut data unavailable" message={error} onRetry={() => refreshPeople()} /> : null}
        {people.map((person) => (
          <article key={person.id} className="rounded-xl border border-white/10 bg-white/[0.045] p-4 transition hover:border-emerald-300/25 hover:bg-emerald-300/[0.055]">
            <h3 className="font-semibold text-white">{person.name}</h3>
            <p className="text-sm text-slate-400">{person.craft}</p>
          </article>
        ))}
      </div>
    </Card>
  );
};
