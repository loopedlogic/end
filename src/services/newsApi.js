import { http, withRetry } from './http';
import { NEWS_CATEGORIES, normalizeArticle } from '../utils/news';

const NEWS_URL = 'https://newsapi.org/v2/top-headlines';
const now = new Date();

const demoArticles = {
  science: [
    {
      title: 'Orbital Research Teams Track Microgravity Experiments',
      source: { name: 'Mission Science Brief' },
      author: 'Dashboard Demo Desk',
      publishedAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString(),
      description: 'Researchers are monitoring experiment timelines, sample conditions, and downlink windows from a consolidated mission dashboard.',
      urlToImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=80',
      url: 'https://www.nasa.gov/international-space-station/',
    },
    {
      title: 'Earth Observation Pass Highlights Cloud Systems',
      source: { name: 'Space Weather Studio' },
      author: 'Avery Collins',
      publishedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
      description: 'Low Earth orbit imagery is helping teams compare storm bands, ocean color, and regional atmospheric patterns.',
      urlToImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      url: 'https://earthobservatory.nasa.gov/',
    },
    {
      title: 'Biology Payloads Prepare For Automated Sampling',
      source: { name: 'Lab Orbit' },
      author: 'Mina Rao',
      publishedAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
      description: 'Crew procedures and automated payload systems are being coordinated for the next block of orbital biology research.',
      urlToImage: 'https://images.unsplash.com/photo-1581093458791-9d09ed7f79d2?auto=format&fit=crop&w=1200&q=80',
      url: 'https://www.nasa.gov/science-research/',
    },
    {
      title: 'Solar Activity Watchers Compare Radiation Readings',
      source: { name: 'Helio Monitor' },
      author: 'Jordan Lee',
      publishedAt: new Date(now.getTime() - 7 * 60 * 60 * 1000).toISOString(),
      description: 'Mission operators are reviewing solar activity and radiation measurements that can affect spacecraft operations.',
      urlToImage: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=80',
      url: 'https://www.swpc.noaa.gov/',
    },
    {
      title: 'Materials Study Reviews Thermal Cycling Results',
      source: { name: 'Orbit Lab Notes' },
      author: 'Sam Rivera',
      publishedAt: new Date(now.getTime() - 10 * 60 * 60 * 1000).toISOString(),
      description: 'Engineering teams are analyzing how materials behave through repeated sunlight and shadow transitions in orbit.',
      urlToImage: 'https://images.unsplash.com/photo-1534996858221-380b92700493?auto=format&fit=crop&w=1200&q=80',
      url: 'https://www.nasa.gov/directorates/stmd/',
    },
  ],
  technology: [
    {
      title: 'Satellite Networking Tools Improve Contact Planning',
      source: { name: 'Orbital Systems Review' },
      author: 'Taylor Morgan',
      publishedAt: new Date(now.getTime() - 45 * 60 * 1000).toISOString(),
      description: 'Ground teams are improving scheduling workflows for telemetry, command windows, and high-priority science downloads.',
      urlToImage: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?auto=format&fit=crop&w=1200&q=80',
      url: 'https://www.nasa.gov/communicating-with-missions/',
    },
    {
      title: 'Autonomous Monitoring Reduces Console Noise',
      source: { name: 'Flight Software Daily' },
      author: 'Noor Patel',
      publishedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
      description: 'New monitoring flows emphasize actionable alerts, cached state, and graceful fallback views during service degradation.',
      urlToImage: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=1200&q=80',
      url: 'https://www.nasa.gov/software/',
    },
    {
      title: 'Mission Dashboards Add Offline-First Telemetry Modes',
      source: { name: 'Space UX Journal' },
      author: 'Eli Brooks',
      publishedAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
      description: 'Operators are pairing live feeds with bounded estimates so critical views remain useful when upstream APIs degrade.',
      urlToImage: 'https://images.unsplash.com/photo-1517976547714-720226b864c1?auto=format&fit=crop&w=1200&q=80',
      url: 'https://www.nasa.gov/humans-in-space/',
    },
    {
      title: 'Map Interfaces Highlight Real-Time Asset Motion',
      source: { name: 'Geo Interface Lab' },
      author: 'Riley Chen',
      publishedAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
      description: 'Modern map products are emphasizing trajectory previews, state badges, and responsive controls for fast scanning.',
      urlToImage: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
      url: 'https://leafletjs.com/',
    },
    {
      title: 'Telemetry Pipelines Tune Retry And Backoff Rules',
      source: { name: 'Reliability Notes' },
      author: 'Casey Nguyen',
      publishedAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      description: 'Teams are reducing rate-limit pressure by combining request timeouts, bounded retries, and cached fallback states.',
      urlToImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=1200&q=80',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController',
    },
  ],
};

export const getFallbackNewsCategory = (category, reason = 'Live news is unavailable.') =>
  (demoArticles[category] || demoArticles.science).map((article, index) => ({
    ...normalizeArticle(article, category, index),
    id: `demo-${category}-${index}`,
    isFallback: true,
    fallbackReason: reason,
  }));

export const getFallbackNews = (reason = 'Live news is unavailable.') =>
  Object.fromEntries(NEWS_CATEGORIES.map((category) => [category, getFallbackNewsCategory(category, reason)]));

export const fetchNewsCategory = async (category) => {
  const apiKey = import.meta.env.VITE_NEWS_API_KEY;
  if (!apiKey) {
    return getFallbackNewsCategory(category, 'Missing VITE_NEWS_API_KEY. Showing curated demo articles.');
  }

  try {
    const { data } = await withRetry(() =>
      http.get(NEWS_URL, {
        params: {
          apiKey,
          category,
          language: 'en',
          pageSize: 5,
        },
      }),
    );

    if (!Array.isArray(data.articles)) {
      throw new Error(`Malformed news response for ${category}.`);
    }

    return data.articles.slice(0, 5).map((article, index) => normalizeArticle(article, category, index));
  } catch (error) {
    return getFallbackNewsCategory(category, `${error.message || 'News request failed.'} Showing curated demo articles.`);
  }
};

export const fetchAllNews = async () => {
  const entries = await Promise.all(
    NEWS_CATEGORIES.map(async (category) => [category, await fetchNewsCategory(category)]),
  );
  return Object.fromEntries(entries);
};
