import { useQuery } from '@tanstack/react-query';

export function usePublicStats(time = '') {
  const backendUrl = import.meta.env.VITE_BACKEND_SERVER;
  const queryKey = ['publicStats', time || 'all'];

  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      if (!backendUrl) return null;
      const url = time
        ? `${backendUrl}/public/stats?time=${encodeURIComponent(time)}`
        : `${backendUrl}/public/stats`;
      const res = await fetch(url, { method: 'GET', signal });
      if (!res.ok) throw new Error(`Failed to fetch stats (${res.status})`);
      return await res.json();
    },
    enabled: !!backendUrl,
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: data || null,
    loading: isLoading,
    error: error ? error.message : null,
    refetch,
  };
}

export default usePublicStats;
