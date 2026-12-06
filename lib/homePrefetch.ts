import { dehydrate, QueryClient } from "@tanstack/react-query";
import { DEFAULT_LOCATION } from "@/constants/aiSearch";
import { fetchPublicJson, getApiBaseUrl } from "@/lib/seo/upstream";
import { toSlug } from "@/services/location/locationClient";
import type { DehydratedState } from "@tanstack/react-query";

/** Same as the home page's own revalidation (1 h): the data is as fresh as the page around it. */
const REVALIDATE_SECONDS = 3600;

interface Envelope<T> {
  data?: T;
}

/**
 * The data the home page's first screen needs, fetched on the server so the popular-category cards (and
 * their photo, the desktop LCP image) are in the HTML instead of appearing after the browser has hydrated
 * and fetched them. Cached under exactly the query keys and shapes the client hooks use (`useCategories`,
 * `useCategoryAvailability` for the default city), so the client reuses it instead of refetching.
 *
 * Best effort: if the API is unreachable the page renders as before and the client fetches.
 */
export async function prefetchHomeData(): Promise<DehydratedState | null> {
  const queryClient = new QueryClient();
  const base = getApiBaseUrl();
  const city = toSlug(DEFAULT_LOCATION.city);

  const results = await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: ["categories"],
      queryFn: async () => {
        const res = await fetchPublicJson<Envelope<unknown[]>>(`${base}/categories`, {
          revalidate: REVALIDATE_SECONDS,
        });
        if (res.status !== "ok" || !Array.isArray(res.body.data)) throw new Error("categories");
        return res.body.data;
      },
    }),
    queryClient.prefetchQuery({
      // The availability hook's key for the city with no locality: what the client starts with.
      queryKey: ["category-availability", city, null],
      queryFn: async () => {
        const res = await fetchPublicJson<Envelope<{ categories?: unknown[] }>>(
          `${base}/locations/${encodeURIComponent(city)}/categories?view=availability`,
          { revalidate: REVALIDATE_SECONDS },
        );
        if (res.status !== "ok") throw new Error("availability");
        return res.body.data?.categories ?? [];
      },
    }),
  ]);
  if (results.every((r) => r.status === "rejected")) return null;
  // Only successful queries are dehydrated by default, so a failed one is simply fetched by the client.
  return dehydrate(queryClient);
}
