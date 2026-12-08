import useSWR from "swr";
import { api, getCachedData } from "./api";
import {
  ALL_14_SERVICES_FALLBACK,
  ALL_8_SAAS_FALLBACK,
  BundledTier,
  CatalogModule,
  FALLBACK_BUNDLES,
  SolutionsCatalogData
} from "./solutionsCatalog";

export const SOLUTIONS_SWR_KEY = "/api/solutions";

async function fetchSolutionsCatalog(url: string): Promise<SolutionsCatalogData> {
  const res = await api<Partial<SolutionsCatalogData>>(url);
  return {
    saas: Array.isArray(res?.saas) && res.saas.length ? res.saas : ALL_8_SAAS_FALLBACK,
    custom: Array.isArray(res?.custom) && res.custom.length ? res.custom : ALL_14_SERVICES_FALLBACK,
    bundles: Array.isArray(res?.bundles) && res.bundles.length ? res.bundles : FALLBACK_BUNDLES
  };
}

export function useServiceData() {
  const cached = getCachedData<Partial<SolutionsCatalogData>>(SOLUTIONS_SWR_KEY);

  const initialFallback: SolutionsCatalogData = {
    saas: Array.isArray(cached?.saas) && cached.saas.length >= 8 ? cached.saas : ALL_8_SAAS_FALLBACK,
    custom: Array.isArray(cached?.custom) && cached.custom.length >= 14 ? cached.custom : ALL_14_SERVICES_FALLBACK,
    bundles: Array.isArray(cached?.bundles) && cached.bundles.length >= 4 ? cached.bundles : FALLBACK_BUNDLES
  };

  const { data, error, isLoading, isValidating, mutate } = useSWR<SolutionsCatalogData>(
    SOLUTIONS_SWR_KEY,
    fetchSolutionsCatalog,
    {
      fallbackData: initialFallback,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      revalidateIfStale: true,
      dedupingInterval: 30_000,
      refreshInterval: 300_000,
      keepPreviousData: true,
      shouldRetryOnError: true,
      errorRetryCount: 2
    }
  );

  const saasModules: CatalogModule[] = data?.saas?.length ? data.saas : ALL_8_SAAS_FALLBACK;
  const scopedServices: CatalogModule[] = data?.custom?.length ? data.custom : ALL_14_SERVICES_FALLBACK;
  const planTiers: BundledTier[] = data?.bundles?.length ? data.bundles : FALLBACK_BUNDLES;

  return {
    saasModules,
    scopedServices,
    planTiers,
    isLoading: Boolean(isLoading && !cached),
    isValidating,
    error: error as Error | undefined,
    mutate,
    refreshConfig: async () => {
      await mutate();
    }
  };
}
