import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { recurringApi } from "@/features/recurring/api/recurring.api";
import { queryKeys } from "@/lib/query-keys";
import type { QueryParams } from "@/types/api.types";

function invalidateRecurringDependents(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.recurring.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.accounts.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.budgets.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reports.all }),
  ]);
}

export function useRecurringRules(params?: QueryParams) {
  return useQuery({
    queryKey: queryKeys.recurring.list(params),
    queryFn: ({ signal }) => recurringApi.list({ params, signal }),
  });
}

export function useCreateRecurringRule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: recurringApi.create,
    meta: { successMessage: "Recurring rule created successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.recurring.all });
    },
  });
}

export function useUpdateRecurringRule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: recurringApi.update,
    meta: { successMessage: "Recurring rule updated successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.recurring.all });
    },
  });
}

export function useDeleteRecurringRule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: recurringApi.remove,
    meta: { successMessage: "Recurring rule archived successfully." },
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: queryKeys.recurring.all });
    },
  });
}

export function useExecuteRecurringRule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: recurringApi.execute,
    meta: { successMessage: "Recurring rule executed successfully." },
    onSuccess() {
      void invalidateRecurringDependents(queryClient);
    },
  });
}
