import { useQuery } from '@tanstack/react-query';

function useSession() {
  const { data, isLoading } = useQuery({
    queryKey: ['auth', 'session'],
    queryFn: async ({ signal }) => {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/auth/profile`, {
        credentials: 'include',
        signal,
      });
      if (res.status === 401 || res.status === 403) {
        return false;
      }
      if (!res.ok) {
        const err = new Error(`Session check failed (${res.status})`);
        err.status = res.status;
        throw err;
      }
      const json = await res.json().catch(() => null);
      return Boolean(json?.user);
    },
    staleTime: 2 * 60 * 1000,
    retry: (failureCount, err) => {
      if (err?.status === 401 || err?.status === 403) return false;
      return failureCount < 1;
    },
  });

  if (isLoading) return null;
  return Boolean(data);
}

export default useSession;
