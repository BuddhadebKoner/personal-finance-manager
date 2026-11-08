import { useQuery } from "@tanstack/react-query";

import { healthApi } from "@/features/health/api/health.api";
import { queryKeys } from "@/lib/query-keys";

export function useHealthStatus() {
  return useQuery({
    queryKey: queryKeys.health.live(),
    queryFn: ({ signal }) => healthApi.live({ signal }),
    staleTime: 10_000,
  });
}

export function useReadinessStatus() {
  return useQuery({
    queryKey: queryKeys.health.ready(),
    queryFn: ({ signal }) => healthApi.ready({ signal }),
    staleTime: 10_000,
  });
}
