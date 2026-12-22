import { useQuery } from '@tanstack/react-query';

function useFetch(url, options = {}) {
  const method = (options?.method || 'GET').toUpperCase();
  const credentials = options?.credentials || 'same-origin';
  const bodyKey =
    typeof options?.body === 'string'
      ? options.body
      : options?.body
        ? JSON.stringify(options.body)
        : '';

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['fetch', url, method, credentials, bodyKey],
    queryFn: async ({ signal }) => {
      if (!url) return null;
      const res = await fetch(url, { ...options, signal });
      if (!res.ok) {
        const err = new Error(`Error ${res.status}`);
        err.status = res.status;
        throw err;
      }
      if (res.status === 204) return null;
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    },
    enabled: Boolean(url),
    retry: (failureCount, err) => {
      if (err?.status === 401 || err?.status === 403 || err?.status === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });

  return {
    data: data ?? null,
    loading: isLoading,
    error: error ? error.message : null,
    status: error?.status ?? null,
    refetch,
  };
}

export default useFetch;
