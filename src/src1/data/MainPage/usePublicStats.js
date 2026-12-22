import { useQuery } from "@tanstack/react-query";

export const FALLBACK_PUBLIC_STATS = {
  chaptercount: 2,
  membershipcount: 138,
  verticalcount: 15,
  regioncount: 5,
  referralcount: 1500,
  bussinessamount: 300000000,
};

export function usePublicStats() {
  const baseUrl = import.meta.env.VITE_BACKEND_SERVER;
  return useQuery({
    queryKey: ["public", "stats"],
    enabled: Boolean(baseUrl),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    queryFn: async ({ signal }) => {
      const response = await fetch(`${baseUrl}/public/stats`, {
        method: "GET",
        signal,
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch public stats (${response.status})`);
      }
      const data = await response.json();
      return data && typeof data === "object" ? data : {};
    },
  });
}
