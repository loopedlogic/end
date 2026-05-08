import { useMemo } from 'react';
import { NEWS_CATEGORIES } from '../../utils/news';
import { useDashboardStore } from '../../store/dashboardStore';
import { Button, Card, RetryState, Skeleton } from '../ui';

const articleMatches = (article, search) => {
  const term = search.trim().toLowerCase();
  if (!term) return true;
  return [article.title, article.description, article.source, article.author, article.category]
    .join(' ')
    .toLowerCase()
    .includes(term);
};

export const NewsDashboard = () => {
  const news = useDashboardStore((state) => state.news);
  const setSearch = useDashboardStore((state) => state.setNewsSearch);
  const setSort = useDashboardStore((state) => state.setNewsSort);
  const setCategoryFilter = useDashboardStore((state) => state.setNewsCategoryFilter);
  const refreshNews = useDashboardStore((state) => state.refreshNews);
  const refreshNewsCategory = useDashboardStore((state) => state.refreshNewsCategory);

  const articles = useMemo(() => {
    const flattened = Object.values(news.articlesByCategory).flat();
    return flattened
      .filter((article) => news.categoryFilter === 'all' || article.category === news.categoryFilter)
      .filter((article) => articleMatches(article, news.search))
      .sort((a, b) => {
        if (news.sort === 'oldest') return new Date(a.date) - new Date(b.date);
        if (news.sort === 'source') return a.source.localeCompare(b.source);
        return new Date(b.date) - new Date(a.date);
      });
  }, [news.articlesByCategory, news.categoryFilter, news.search, news.sort]);

  const [featuredArticle, ...secondaryArticles] = articles;

  return (
    <Card id="news" className="p-5 sm:p-6" aria-label="News dashboard">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/80">Editorial intelligence</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-white">Mission News Feed</h2>
          <p className="mt-1 text-sm text-slate-400">Two categories, five articles each, cached for 15 minutes.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:flex">
          <input
            aria-label="Search articles"
            className="min-h-10 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/30"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search news"
            value={news.search}
          />
          <select
            aria-label="Filter category"
            className="min-h-10 rounded-lg border border-white/10 bg-slate-950 px-3 text-sm text-white outline-none transition focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/30"
            onChange={(event) => setCategoryFilter(event.target.value)}
            value={news.categoryFilter}
          >
            <option value="all">All categories</option>
            {NEWS_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort articles"
            className="min-h-10 rounded-lg border border-white/10 bg-slate-950 px-3 text-sm text-white outline-none transition focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/30"
            onChange={(event) => setSort(event.target.value)}
            value={news.sort}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="source">Source</option>
          </select>
          <Button onClick={refreshNews} disabled={news.loading} aria-label="Refresh all news">
            Refresh all
          </Button>
        </div>
      </div>

      {news.warning ? (
        <p className="mt-4 rounded-lg border border-amber-300/25 bg-amber-300/10 px-3 py-2 text-sm text-amber-100">
          {news.warning}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {NEWS_CATEGORIES.map((category) => (
          <Button
            key={category}
            onClick={() => refreshNewsCategory(category)}
            disabled={Boolean(news.categoryLoading[category])}
            variant="secondary"
            aria-label={`Refresh ${category} news`}
          >
            Refresh {category}
          </Button>
        ))}
      </div>

      {news.error && Object.values(news.articlesByCategory).flat().length === 0 ? (
        <div className="mt-5">
          <RetryState title="News unavailable" message={news.error} onRetry={refreshNews} />
        </div>
      ) : null}

      <div className="mt-6">
        {news.loading && articles.length === 0
          ? Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-80" />)
          : null}
        {!news.loading && articles.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-300 p-5 text-sm text-zinc-600 dark:border-white/15 dark:text-zinc-400">
            No articles match the current filters.
          </p>
        ) : null}
        {featuredArticle ? (
          <article className="grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] shadow-[0_28px_90px_rgba(0,0,0,0.25)] transition hover:-translate-y-1 hover:border-cyan-300/25 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="relative min-h-[280px] overflow-hidden">
              <img
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.src = `https://placehold.co/960x540/111827/ffffff?text=${encodeURIComponent(featuredArticle.category)}`;
                }}
                src={featuredArticle.image}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
            </div>
            <div className="flex flex-col justify-center p-6 lg:p-8">
              <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                <span className="rounded-full bg-cyan-300/10 px-2 py-1 font-semibold capitalize text-cyan-200">{featuredArticle.category}</span>
                {featuredArticle.isFallback ? <span className="rounded-full bg-amber-300/10 px-2 py-1 font-semibold text-amber-200">Demo</span> : null}
                <span>{featuredArticle.source}</span>
                <span>{new Date(featuredArticle.date).toLocaleDateString()}</span>
              </div>
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-white lg:text-3xl">{featuredArticle.title}</h3>
              <p className="mt-3 text-sm text-slate-400">By {featuredArticle.author}</p>
              <p className="mt-5 text-base leading-7 text-slate-300">{featuredArticle.description}</p>
              <a
                className="mt-6 inline-flex w-fit min-h-10 items-center justify-center rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-4 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/20 focus:outline-none focus:ring-2 focus:ring-cyan-300"
                href={featuredArticle.url}
                rel="noreferrer"
                target="_blank"
              >
                Read Mission Brief
              </a>
            </div>
          </article>
        ) : null}

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {secondaryArticles.map((article) => (
            <article key={article.id} className="flex overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition duration-300 hover:-translate-y-1 hover:border-purple-300/25 hover:bg-white/[0.06]">
              <div className="flex w-full flex-col">
                <div className="relative h-44 overflow-hidden">
                  <img
                    alt=""
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.src = `https://placehold.co/960x540/111827/ffffff?text=${encodeURIComponent(article.category)}`;
                    }}
                    src={article.image}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                    <span className="rounded-full bg-cyan-300/10 px-2 py-1 font-semibold capitalize text-cyan-200">{article.category}</span>
                    {article.isFallback ? <span className="rounded-full bg-amber-300/10 px-2 py-1 font-semibold text-amber-200">Demo</span> : null}
                    <span>{article.source}</span>
                  </div>
                  <h3 className="mt-3 line-clamp-2 text-base font-semibold text-white">{article.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">By {article.author}</p>
                  <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-300">{article.description}</p>
                  <a
                    className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/10 focus:outline-none focus:ring-2 focus:ring-cyan-300"
                    href={article.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Read More
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Card>
  );
};
