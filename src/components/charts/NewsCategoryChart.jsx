import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useDashboardStore } from '../../store/dashboardStore';
import { Card } from '../ui';

const COLORS = {
  science: '#22d3ee',
  technology: '#8b5cf6',
};

const FeedTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-purple-300/25 bg-slate-950/95 px-4 py-3 shadow-[0_0_40px_rgba(139,92,246,0.18)] backdrop-blur-xl">
      <p className="text-sm font-semibold capitalize text-white">{payload[0].name}</p>
      <p className="text-xs text-slate-400">{payload[0].value} articles indexed</p>
    </div>
  );
};

export const NewsCategoryChart = () => {
  const articlesByCategory = useDashboardStore((state) => state.news.articlesByCategory);
  const setFilter = useDashboardStore((state) => state.setNewsCategoryFilter);
  const data = Object.entries(articlesByCategory).map(([name, articles]) => ({ name, value: articles.length }));

  return (
    <Card className="p-5" aria-label="News category doughnut chart">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-300/80">Intel distribution</p>
      <h2 className="mt-1 text-xl font-semibold text-white">News Mix</h2>
      <p className="mt-1 text-sm text-slate-400">Select a slice to filter the article feed.</p>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="58%"
              outerRadius="82%"
              paddingAngle={5}
              animationDuration={800}
              onClick={(entry) => setFilter(entry.name)}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name] || '#0ea5e9'} className="cursor-pointer outline-none" />
              ))}
            </Pie>
            <Tooltip content={<FeedTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/10" onClick={() => setFilter('all')} type="button">
          All
        </button>
        {data.map((entry) => (
          <button
            className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-semibold capitalize text-slate-200 transition hover:border-purple-300/30 hover:bg-purple-300/10"
            key={entry.name}
            onClick={() => setFilter(entry.name)}
            type="button"
          >
            {entry.name}
          </button>
        ))}
      </div>
    </Card>
  );
};
