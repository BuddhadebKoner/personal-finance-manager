import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { systemApi } from "@/features/system/api/system.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

export function useSystemStatus() {
  return useQuery({
    queryKey: queryKeys.system.status(),
    queryFn: ({ signal }) => systemApi.status({ signal }),
  });
}

export function useSystemCache() {
  return useQuery({
    queryKey: queryKeys.system.cache(),
    queryFn: ({ signal }) => systemApi.cache({ signal }),
  });
}

export function useAuditLogs(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.system.auditLogs(params),
    queryFn: ({ signal }) => systemApi.auditLogs({ params, signal }),
  });
}

export function useClearSystemCache() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: systemApi.clearCache,
    meta: { successMessage: "System cache cleared successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.system.all });
    },
  });
}
