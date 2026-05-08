import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useDashboardStore } from '../store/dashboardStore';

export const useDashboardBootstrap = () => {
  const refreshIss = useDashboardStore((state) => state.refreshIss);
  const refreshPeople = useDashboardStore((state) => state.refreshPeople);
  const refreshNews = useDashboardStore((state) => state.refreshNews);
  const newsCacheTimestamp = useDashboardStore((state) => state.news.cacheTimestamp);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    refreshIss({ signal: controller.signal });
    refreshPeople({ signal: controller.signal });
    if (!newsCacheTimestamp) {
      refreshNews();
    }

    const interval = window.setInterval(() => {
      refreshIss({ signal: controller.signal });
    }, 15000);

    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [refreshIss, refreshPeople, refreshNews, newsCacheTimestamp]);

  useEffect(() => {
    const unsubscribe = useDashboardStore.subscribe((state, previousState) => {
      const nextError = state.iss.error || state.people.error || state.news.error || state.chat.error;
      const previousError = previousState.iss.error || previousState.people.error || previousState.news.error || previousState.chat.error;
      if (nextError && nextError !== previousError) {
        toast.error(nextError);
      }
    });

    return unsubscribe;
  }, []);
};
