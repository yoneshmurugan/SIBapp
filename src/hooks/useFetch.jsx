import { useQuery } from '@tanstack/react-query';

function useFetch(url, options = {}) {
  const method = (options?.method || 'GET').toUpperCase();
  const credentials = options?.credentials || 'same-origin';
  const bodyKey = typeof options?.body === 'string' ? options.body : null;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [url, method, credentials, bodyKey],
    queryFn: async ({ signal }) => {
      if (!url) return null;
      const res = await fetch(url, { ...options, signal: options?.signal || signal });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      return await res.json();
    },
    enabled: !!url,
  });

  return { data, loading: isLoading, error: error ? error.message : null, refetch };
}

export default useFetch;
