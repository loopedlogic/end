export const NEWS_CATEGORIES = ['science', 'technology'];
export const NEWS_CACHE_KEY = 'iss-news-cache-v1';
export const NEWS_CACHE_TTL_MS = 15 * 60 * 1000;

export const normalizeArticle = (article, category, index) => ({
  id: `${category}-${article.url || article.title || index}`,
  category,
  title: article.title || 'Untitled article',
  source: article.source?.name || 'Unknown source',
  author: article.author || 'Unknown author',
  date: article.publishedAt || new Date().toISOString(),
  description: article.description || 'No description available.',
  image: article.urlToImage || `https://placehold.co/960x540/111827/ffffff?text=${encodeURIComponent(category)}`,
  url: article.url || '#',
});
