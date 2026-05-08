import { create } from 'zustand';
import {
  createFallbackIssPosition,
  createFallbackIssTrajectory,
  fetchIssPosition,
  fetchPeopleInSpace,
  getFallbackPeopleInSpace,
  reverseGeocode,
} from '../services/issApi';
import { fetchAllNews, fetchNewsCategory, getFallbackNews } from '../services/newsApi';
import { askRestrictedAi } from '../services/aiApi';
import { calculateSpeedKmh } from '../utils/geo';
import { NEWS_CACHE_KEY, NEWS_CACHE_TTL_MS } from '../utils/news';
import { safeReadJson, safeWriteJson } from '../utils/storage';

const THEME_KEY = 'dashboard-theme';
const CHAT_KEY = 'dashboard-chat-history';
const UNAVAILABLE = 'That information is not available in the current dashboard data.';

const cachedTheme = safeReadJson(THEME_KEY, 'dark');
const cachedChat = safeReadJson(CHAT_KEY, []);
const cachedNews = safeReadJson(NEWS_CACHE_KEY, null);
const cachedNewsArticles = Object.values(cachedNews?.articlesByCategory || {}).flat();
const hasFreshNewsCache =
  cachedNews?.timestamp &&
  Date.now() - cachedNews.timestamp < NEWS_CACHE_TTL_MS &&
  cachedNewsArticles.length > 0 &&
  !cachedNewsArticles.some((article) => article.isFallback);
const initialIssPositions = createFallbackIssTrajectory(10);
const initialPeople = getFallbackPeopleInSpace('Connecting to live astronaut data. Showing a safe fallback roster.');
const initialNews = getFallbackNews('Connecting to live news. Showing curated demo articles.');

const toSpeedPoint = (position) => ({
  time: new Date(position.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  speed: Math.round(position.speedKmh || position.velocity || 0),
});

const buildContext = (state) => {
  const latest = state.iss.positions.at(-1);
  const speedSummary = state.iss.speedHistory.map((point) => `${point.time}: ${point.speed} km/h`).join('; ') || 'No speed data';
  const articleSummary = Object.values(state.news.articlesByCategory)
    .flat()
    .map((article) => `${article.category}: ${article.title} from ${article.source} by ${article.author} on ${article.date}`)
    .join('\n');

  return [
    `ISS latest: ${latest ? `${latest.latitude}, ${latest.longitude}, speed ${latest.speedKmh} km/h, nearest ${latest.place?.label || 'unknown'}, timestamp ${new Date(latest.timestamp * 1000).toISOString()}` : 'Unavailable'}`,
    `Tracked ISS positions: ${state.iss.positions.length}`,
    `Astronaut count: ${state.people.count ?? 'Unavailable'}`,
    `Astronauts: ${state.people.people.map((person) => `${person.name} on ${person.craft}`).join(', ') || 'Unavailable'}`,
    `News article count: ${Object.values(state.news.articlesByCategory).flat().length}`,
    `News articles:\n${articleSummary || 'Unavailable'}`,
    `Chart summaries: ISS speed chart points ${state.iss.speedHistory.length}; speed history ${speedSummary}; news categories science and technology.`,
  ].join('\n');
};

export const useDashboardStore = create((set, get) => ({
  theme: cachedTheme,
  iss: {
    positions: initialIssPositions,
    speedHistory: initialIssPositions.map(toSpeedPoint),
    loading: false,
    error: null,
    warning: 'Connecting to live ISS telemetry. Showing an orbital estimate until the feed responds.',
    isFallback: true,
    source: 'orbital-estimate',
    lastUpdated: Date.now(),
  },
  people: {
    ...initialPeople,
    loading: false,
    error: null,
  },
  news: {
    articlesByCategory: hasFreshNewsCache ? cachedNews.articlesByCategory : initialNews,
    loading: false,
    categoryLoading: {},
    error: null,
    warning: hasFreshNewsCache ? null : 'Showing curated demo articles until live news is configured.',
    search: '',
    sort: 'newest',
    categoryFilter: 'all',
    cacheTimestamp: hasFreshNewsCache ? cachedNews.timestamp : null,
  },
  chat: {
    messages: Array.isArray(cachedChat) ? cachedChat.slice(-30) : [],
    open: false,
    typing: false,
    error: null,
  },

  setTheme: (theme) => {
    safeWriteJson(THEME_KEY, theme);
    set({ theme });
  },
  toggleTheme: () => {
    const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(nextTheme);
  },

  refreshIss: async ({ signal } = {}) => {
    if (get().iss.loading) return;

    set((state) => ({ iss: { ...state.iss, loading: true, error: null } }));
    try {
      const basePosition = await fetchIssPosition({ signal });
      let place = null;
      try {
        place = await reverseGeocode(basePosition, { signal });
      } catch (error) {
        if (error.message === 'Request was cancelled.') {
          throw error;
        }
        place = {
          city: 'Unavailable',
          country: 'Unavailable',
          ocean: null,
          region: 'Unavailable',
          label: 'Nearest place unavailable',
        };
      }

      set((state) => {
        const previous = state.iss.positions.at(-1);
        const speedKmh = calculateSpeedKmh(previous, basePosition) || Math.round(basePosition.velocity || 0);
        const position = { ...basePosition, place, speedKmh, isFallback: false, warning: null };
        const positions = [...state.iss.positions, position].slice(-15);
        const speedHistory = [...state.iss.speedHistory, toSpeedPoint(position)].slice(-15);

        return {
          iss: {
            ...state.iss,
            positions,
            speedHistory,
            loading: false,
            error: null,
            warning: null,
            isFallback: false,
            source: basePosition.source,
            lastUpdated: Date.now(),
          },
        };
      });
    } catch (error) {
      if (error.message === 'Request was cancelled.') {
        set((state) => ({ iss: { ...state.iss, loading: false } }));
        return;
      }

      set((state) => {
        const fallbackPosition = createFallbackIssPosition(
          Math.floor(Date.now() / 1000),
          `Live ISS telemetry unavailable. Showing orbital estimate. ${error.message || ''}`.trim(),
        );
        const previous = state.iss.positions.at(-1);
        const speedKmh = calculateSpeedKmh(previous, fallbackPosition) || fallbackPosition.speedKmh;
        const position = { ...fallbackPosition, speedKmh };

        return {
          iss: {
            ...state.iss,
            positions: [...state.iss.positions, position].slice(-15),
            speedHistory: [...state.iss.speedHistory, toSpeedPoint(position)].slice(-15),
            loading: false,
            error: null,
            warning: position.warning,
            isFallback: true,
            source: position.source,
            lastUpdated: Date.now(),
          },
        };
      });
    }
  },

  refreshPeople: async ({ signal } = {}) => {
    set((state) => ({ people: { ...state.people, loading: true, error: null } }));
    try {
      const data = await fetchPeopleInSpace({ signal });
      set({ people: { ...data, loading: false, error: null } });
    } catch (error) {
      if (error.message === 'Request was cancelled.') {
        set((state) => ({ people: { ...state.people, loading: false } }));
        return;
      }

      set((state) => ({
        people: {
          ...state.people,
          loading: false,
          error: error.message || 'Unable to load astronauts.',
        },
      }));
    }
  },

  refreshNews: async () => {
    set((state) => ({ news: { ...state.news, loading: true, error: null } }));
    try {
      const articlesByCategory = await fetchAllNews();
      const timestamp = Date.now();
      const hasFallbackArticles = Object.values(articlesByCategory).flat().some((article) => article.isFallback);
      if (!hasFallbackArticles) {
        safeWriteJson(NEWS_CACHE_KEY, { articlesByCategory, timestamp });
      }
      set((state) => ({
        news: {
          ...state.news,
          articlesByCategory,
          loading: false,
          error: null,
          warning: hasFallbackArticles ? 'Showing curated demo articles until live news is configured.' : null,
          cacheTimestamp: hasFallbackArticles ? null : timestamp,
        },
      }));
    } catch (error) {
      set((state) => ({
        news: {
          ...state.news,
          loading: false,
          error: error.message || 'Unable to load news.',
        },
      }));
    }
  },

  refreshNewsCategory: async (category) => {
    set((state) => ({
      news: {
        ...state.news,
        categoryLoading: { ...state.news.categoryLoading, [category]: true },
        error: null,
      },
    }));
    try {
      const articles = await fetchNewsCategory(category);
      const nextArticles = { ...get().news.articlesByCategory, [category]: articles };
      const timestamp = Date.now();
      const hasFallbackArticles = Object.values(nextArticles).flat().some((article) => article.isFallback);
      if (!hasFallbackArticles) {
        safeWriteJson(NEWS_CACHE_KEY, { articlesByCategory: nextArticles, timestamp });
      }
      set((state) => ({
        news: {
          ...state.news,
          articlesByCategory: nextArticles,
          categoryLoading: { ...state.news.categoryLoading, [category]: false },
          warning: hasFallbackArticles ? 'Showing curated demo articles until live news is configured.' : null,
          cacheTimestamp: hasFallbackArticles ? null : timestamp,
        },
      }));
    } catch (error) {
      set((state) => ({
        news: {
          ...state.news,
          categoryLoading: { ...state.news.categoryLoading, [category]: false },
          error: error.message || `Unable to refresh ${category} news.`,
        },
      }));
    }
  },

  setNewsSearch: (search) => set((state) => ({ news: { ...state.news, search } })),
  setNewsSort: (sort) => set((state) => ({ news: { ...state.news, sort } })),
  setNewsCategoryFilter: (categoryFilter) => set((state) => ({ news: { ...state.news, categoryFilter } })),

  setChatOpen: (open) => set((state) => ({ chat: { ...state.chat, open } })),
  clearChat: () => {
    safeWriteJson(CHAT_KEY, []);
    set((state) => ({ chat: { ...state.chat, messages: [], error: null } }));
  },
  sendChatMessage: async (content) => {
    const question = content.trim();
    if (!question) return;

    const userMessage = { id: crypto.randomUUID(), role: 'user', content: question, createdAt: Date.now() };
    set((state) => {
      const messages = [...state.chat.messages, userMessage].slice(-30);
      safeWriteJson(CHAT_KEY, messages);
      return { chat: { ...state.chat, messages, typing: true, error: null } };
    });

    try {
      const answer = await askRestrictedAi({ context: buildContext(get()), question });
      const assistantMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: answer || UNAVAILABLE,
        createdAt: Date.now(),
      };
      set((state) => {
        const messages = [...state.chat.messages, assistantMessage].slice(-30);
        safeWriteJson(CHAT_KEY, messages);
        return { chat: { ...state.chat, messages, typing: false, error: null } };
      });
    } catch (error) {
      const assistantMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: UNAVAILABLE,
        createdAt: Date.now(),
      };
      set((state) => {
        const messages = [...state.chat.messages, assistantMessage].slice(-30);
        safeWriteJson(CHAT_KEY, messages);
        return {
          chat: {
            ...state.chat,
            messages,
            typing: false,
            error: error.message || 'Chatbot request failed.',
          },
        };
      });
    }
  },
}));
